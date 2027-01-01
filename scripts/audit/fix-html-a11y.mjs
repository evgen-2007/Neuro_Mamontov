import fs from "node:fs";
import path from "node:path";

// Idempotent normalizer for every published language and disease page.\nconst ignored = new Set([".git", "node_modules", "build", "dist", "coverage"]);
const changed = [];

function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) visit(path.join(directory, entry.name));
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const file = path.join(directory, entry.name);
    const original = fs.readFileSync(file, "utf8");
    let updated = original.replace(
      /<div\b([^>]*\bclass="[^"]*\blanguage-options\b[^"]*"[^>]*?)>/g,
      (tag, attributes) => /\brole=/.test(attributes) ? tag : `<div${attributes} role="group">`
    );
    updated = updated.replaceAll('srcset="Asset/1_img.jpg"', 'srcset="Asset/1_img.jpg 960w"');
    if (updated !== original) {
      fs.writeFileSync(file, updated);
      changed.push(file.replaceAll(path.sep, "/"));
    }
  }
}

visit(".");
console.log("HTML accessibility normalization changed " + changed.length + " files.");
for (const file of changed) console.log(" - " + file);
