import json
import re
import tempfile
import urllib.request
from pathlib import Path

import torch

# Argos/Stanza language models use trusted legacy PyTorch checkpoints.
_original_torch_load = torch.load
def _load_trusted_argos_checkpoint(*args, **kwargs):
    kwargs['weights_only'] = False
    return _original_torch_load(*args, **kwargs)
torch.load = _load_trusted_argos_checkpoint

import argostranslate.package
import argostranslate.translate

ROOT = Path.cwd()
CYRILLIC = re.compile(r"[\u0400-\u04FF]")
CACHE = {"en": {}, "pl": {}}
TRANSLATABLE_KEYS = {
    "title", "text", "category", "description", "summary", "body",
    "content", "details", "subtitle", "keywords", "label", "name"
}
SKIP_KEYS = {
    "id", "code", "url", "sectionUrl", "image", "icon", "slug",
    "date", "updatedAt", "createdAt", "version", "type"
}

MODELS = [
    "https://argos-net.com/v1/translate-uk_en-1_9.argosmodel",
    "https://argos-net.com/v1/translate-en_pl-1_9.argosmodel",
]

def install_models():
    installed = {language.code for language in argostranslate.translate.get_installed_languages()}
    if "uk" in installed and "en" in installed and "pl" in installed:
        # Still verify that the required translation packages are installed.
        pass
    for url in MODELS:
        with tempfile.NamedTemporaryFile(suffix=".argosmodel", delete=False) as temp:
            path = Path(temp.name)
        request = urllib.request.Request(url, headers={"User-Agent": "NeuroGuide-static-localisation/1.0"})
        with urllib.request.urlopen(request, timeout=180) as response, path.open("wb") as output:
            output.write(response.read())
        argostranslate.package.install_from_path(str(path))
        path.unlink(missing_ok=True)

    test_en = argostranslate.translate.translate("Ішемічний інсульт", "uk", "en")
    test_pl = argostranslate.translate.translate("Ішемічний інсульт", "uk", "pl")
    if CYRILLIC.search(test_en) or CYRILLIC.search(test_pl):
        raise RuntimeError("Argos translation models did not produce complete test translations.")
    print("Argos models installed and Ukrainian → English/Polish test passed.")

def translate_text(value, target):
    if not CYRILLIC.search(value):
        return value
    cached = CACHE[target].get(value)
    if cached is not None:
        return cached
    translated = argostranslate.translate.translate(value, "uk", target)
    if translated:
        CACHE[target][value] = translated
        return translated
    CACHE[target][value] = value
    return value

def whitespace_parts(value):
    leading = re.match(r"\s*", value).group(0)
    trailing = re.search(r"\s*$", value).group(0)
    end = len(value) - len(trailing) if trailing else len(value)
    return leading, value[len(leading):end], trailing


def translate_inline_scripts(html, target):
    script_pattern = re.compile(r"(<script\b[^>]*>)([\s\S]*?)(</script\s*>)", re.I)

    def translate_script(match):
        opening, content, closing = match.group(1), match.group(2), match.group(3)
        if not CYRILLIC.search(content):
            return match.group(0)

        if "application/ld+json" in opening.lower():
            try:
                data = json.loads(content)
                def visit(node, key=""):
                    if isinstance(node, str):
                        if key not in SKIP_KEYS and CYRILLIC.search(node):
                            return translate_text(node, target)
                        return node
                    if isinstance(node, list):
                        return [visit(item, key) for item in node]
                    if isinstance(node, dict):
                        return {child_key: (value if child_key in SKIP_KEYS else visit(value, child_key))
                                for child_key, value in node.items()}
                    return node
                content = json.dumps(visit(data), ensure_ascii=False)
                return opening + content + closing
            except Exception:
                pass

        string_pattern = re.compile(r"""(?P<quote>["'])(?P<value>(?:\\.|[^\\])*?)(?P=quote)""", re.S)
        def replace_string(string_match):
            quote = string_match.group("quote")
            value = string_match.group("value")
            if not CYRILLIC.search(value) or "<" in value or ">" in value:
                return string_match.group(0)
            translated = translate_text(value, target)
            translated = translated.replace("\\", "\\\\").replace(quote, "\\" + quote)
            return quote + translated + quote
        return opening + string_pattern.sub(replace_string, content) + closing

    return script_pattern.sub(translate_script, html)


def translate_js_file(path, target):
    source = path.read_text(encoding="utf-8")
    template_pattern = re.compile(chr(96) + r"([^" + chr(96) + r"]*)" + chr(96), re.S)

    def replace_template(match):
        value = match.group(1)
        if not CYRILLIC.search(value) or "<" in value or ">" in value:
            return match.group(0)
        pieces = re.split(r"(\$" + r"\{[^}]+\})", value)
        translated = "".join(
            piece if piece.startswith("$" + "{") else translate_text(piece, target)
            for piece in pieces
        )
        return chr(96) + translated + chr(96)

    source = template_pattern.sub(replace_template, source)
    string_pattern = re.compile(r"""(?P<quote>["'])(?P<value>(?:\\.|[^\\])*?)(?P=quote)""", re.S)

    def replace_string(match):
        quote = match.group("quote")
        value = match.group("value")
        if not CYRILLIC.search(value) or "<" in value or ">" in value:
            return match.group(0)
        translated = translate_text(value, target)
        translated = translated.replace("\\", "\\\\").replace(quote, "\\" + quote)
        return quote + translated + quote

    translated = string_pattern.sub(replace_string, source)
    path.write_text(translated, encoding="utf-8")
    return len(CYRILLIC.findall(source)) - len(CYRILLIC.findall(translated))

def translate_html(path, target):
    html = path.read_text(encoding="utf-8")
    html = translate_inline_scripts(html, target)
    protected = []

    def protect(match):
        token = "__NEURO_PROTECTED_" + str(len(protected)) + "__"
        protected.append(match.group(0))
        return token

    html = re.sub(r"<(script|style|pre|code)\b[^>]*>[\s\S]*?</\1\s*>", protect, html, flags=re.I)

    text_values = set()
    for match in re.finditer(r">([^<>]+)<", html):
        _, core, _ = whitespace_parts(match.group(1))
        if CYRILLIC.search(core):
            text_values.add(core)

    attr_pattern = re.compile(
        r"\b(aria-label|title|placeholder|alt|content|data-label|data-title|data-description)\s*=\s*([\"'])(.*?)\2",
        re.I | re.S
    )
    attr_values = {match.group(3) for match in attr_pattern.finditer(html) if CYRILLIC.search(match.group(3))}
    for value in text_values | attr_values:
        translate_text(value, target)

    def replace_text(match):
        original = match.group(1)
        leading, core, trailing = whitespace_parts(original)
        if core not in CACHE[target]:
            return match.group(0)
        return ">" + leading + CACHE[target][core] + trailing + "<"

    html = re.sub(r">([^<>]+)<", replace_text, html)

    def replace_attribute(match):
        name, quote, value = match.group(1), match.group(2), match.group(3)
        translated = CACHE[target].get(value)
        if translated is None:
            return match.group(0)
        translated = translated.replace(quote, "&quot;" if quote == '"' else "&#39;")
        return name + "=" + quote + translated + quote

    html = attr_pattern.sub(replace_attribute, html)
    html = re.sub(r"\blang=(['\"])uk(?:-UA)?\1", 'lang="' + target + '"', html, count=1, flags=re.I)
    html = re.sub(
        r"__NEURO_PROTECTED_(\d+)__",
        lambda match: protected[int(match.group(1))],
        html
    )
    path.write_text(html, encoding="utf-8")
    return len(text_values | attr_values)

def translate_json(path, target):
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return 0
    values = set()

    def collect(node, key=""):
        if isinstance(node, str):
            if key not in SKIP_KEYS and (key in TRANSLATABLE_KEYS or CYRILLIC.search(node)):
                if CYRILLIC.search(node):
                    values.add(node)
        elif isinstance(node, list):
            for item in node:
                collect(item, key)
        elif isinstance(node, dict):
            for child_key, value in node.items():
                collect(value, child_key)

    collect(data)
    for value in values:
        translate_text(value, target)

    def apply(node, key=""):
        if isinstance(node, str):
            if key == "code" and node == "Потребує уточнення в MMS":
                return "Requires verification in MMS" if target == "en" else "Wymaga weryfikacji w MMS"
            if key == "code" and node == "8A60–8A6Z (група)":
                return "8A60–8A6Z (group)" if target == "en" else "8A60–8A6Z (grupa)"
            return CACHE[target].get(node, node)
        if isinstance(node, list):
            return [apply(item, key) for item in node]
        if isinstance(node, dict):
            return {
                child_key: (value if child_key in SKIP_KEYS else apply(value, child_key))
                for child_key, value in node.items()
            }
        return node

    path.write_text(json.dumps(apply(data), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return len(values)

def apply_quality_fixes(path, target):
    """Correct recurring terminology and proper-name errors in generated locales."""
    source = path.read_text(encoding="utf-8")
    replacements = {
        "MXA-11": "ICD-11",
        "MXK-11": "ICD-11",
        "MXK- 11": "ICD-11",
        "MXA- 11": "ICD-11",
        "MK-11": "ICD-11",
        "MK- 11": "ICD-11",
        "NeurecerHandbook": "NeuroGuide" if target == "en" else "NeuroPoradnik",
        "NeurerHandbook": "NeuroGuide" if target == "en" else "NeuroPoradnik",
    }
    if target == "en":
        replacements.update({
            "Classic neurologic disease (ICD-11)": "Neurological disease classifications (ICD-11)",
            "Ichemic stroke (heart heart infarction)": "Ischaemic stroke (cerebral infarction)",
            "Ichemic stroke (heart heart infarction)": "Ischaemic stroke (cerebral infarction)",
        })
    else:
        replacements.update({
            "Choroby neurologiczne Klasyfauje (ICD-11)": "Klasyfikacje chorób neurologicznych (ICD-11)",
            "Choroby neurologiczne Klasyfauje (MXK- 11)": "Klasyfikacje chorób neurologicznych (ICD-11)",
            "Lauri O projkcie i statystyki": "O projekcie i statystyki",
            "Klasyfacaja": "Klasyfikacje",
            "Udar niedokrwienny (zawał serca)": "Udar niedokrwienny (zawał mózgu)",
        })
    for old, new in replacements.items():
        source = source.replace(old, new)
    path.write_text(source, encoding="utf-8")


def main():
    install_models()
    for locale in ("en", "pl"):
        locale_root = ROOT / locale
        html_files = sorted(locale_root.rglob("*.html"))
        seed_file = locale_root / "api" / "db.seed.json"
        count = 0
        for file_path in html_files:
            count += translate_html(file_path, locale)\n            apply_quality_fixes(file_path, locale)
        json_count = translate_json(seed_file, locale) if seed_file.exists() else 0
        js_count = 0
        scripts_root = locale_root / "scripts"
        skipped_scripts = {"language-switcher.js", "api-server.js", "reset-api-db.js", "api-smoke-test.js", "validate-catalog.js", "forms-inspector.js"}
        if scripts_root.exists():
            for js_file in sorted(scripts_root.rglob("*.js")):
                if js_file.name not in skipped_scripts:
                    js_count += translate_js_file(js_file, locale)
        remaining = 0
        for file_path in html_files:
            remaining += len(CYRILLIC.findall(file_path.read_text(encoding="utf-8")))
        print(
            locale + ": processed " + str(len(html_files)) +
            " HTML pages; translated " + str(count) +
            " unique HTML values and " + str(json_count) +
            " database values; translated " + str(js_count) +
            " remaining Cyrillic characters in client scripts; remaining Cyrillic characters in HTML: " + str(remaining)
        )

if __name__ == "__main__":
    main()
