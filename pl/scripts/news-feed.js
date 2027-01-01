/* Автоматичне оновлення новин неврології з Europe PMC */
(() => {
    "use strict";

    const container = document.getElementById("newsTicker");
    if (!container) return;

    const dotsContainer = document.getElementById("newsDots");
    const status = document.getElementById("newsFeedStatus");
    const prevButton = document.getElementById("newsPrev");
    const nextButton = document.getElementById("newsNext");
    const AUTO_ADVANCE_MS = 6500;
    const REFRESH_MS = 6 * 60 * 60 * 1000;
    const MAX_LIVE_NEWS = 8;
    const CACHE_KEY = "neuroDirectoryLiveNews_v1";
    let activeIndex = 0;
    let timer = null;

    const getSlides = () => Array.from(container.querySelectorAll("[data-news-slide]"));

    function renderDots() {
        const slides = getSlides();
        if (!dotsContainer) return;
        dotsContainer.replaceChildren();

        slides.forEach((slide, index) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "news-dot";
            dot.setAttribute("role", "tab");
            dot.setAttribute("aria-label", `Wino${index + 1}`);
            dot.setAttribute("aria-selected", index === activeIndex ? "true" : "false");
            dot.dataset.newsDot = String(index);
            dot.addEventListener("click", () => {
                showSlide(index);
                startAutoplay();
            });
            dotsContainer.appendChild(dot);
        });
    }

    function showSlide(index) {
        const slides = getSlides();
        if (!slides.length) return;
        activeIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            slide.classList.toggle("is-active", i === activeIndex);
        });

        if (dotsContainer) {
            Array.from(dotsContainer.children).forEach((dot, i) => {
                dot.setAttribute("aria-selected", i === activeIndex ? "true" : "false");
            });
        }
    }

    function stopAutoplay() {
        if (timer !== null) {
            window.clearInterval(timer);
            timer = null;
        }
    }

    function startAutoplay() {
        stopAutoplay();
        timer = window.setInterval(() => showSlide(activeIndex + 1), AUTO_ADVANCE_MS);
    }

    prevButton?.addEventListener("click", () => {
        showSlide(activeIndex - 1);
        startAutoplay();
    });

    nextButton?.addEventListener("click", () => {
        showSlide(activeIndex + 1);
        startAutoplay();
    });

    container.addEventListener("mouseenter", stopAutoplay);
    container.addEventListener("mouseleave", startAutoplay);
    container.addEventListener("focusin", stopAutoplay);
    container.addEventListener("focusout", (event) => {
        if (!container.contains(event.relatedTarget)) startAutoplay();
    });

    function formatDate(value) {
        if (!value) return "Nie podano daty";
        const date = new Date(value + "T00:00:00");
        if (Number.isNaN(date.getTime())) return value;
        return new Intl.DateTimeFormat("uk-UA", {
            day: "numeric", month: "long", year: "numeric"
        }).format(date);
    }

    function createNewsSlide(article) {
        const slide = document.createElement("article");
        slide.className = "news-slide";
        slide.dataset.newsSlide = "";

        const meta = document.createElement("span");
        meta.className = "news-meta";
        const journal = article.journalTitle || "Publikacja naukowa";
        meta.textContent = `${journal} • ${formatDate(article.firstPublicationDate)} • Europe PMC`;

        const heading = document.createElement("h3");
        heading.textContent = article.title || "Nowa publikacja z neurologii";

        const summary = document.createElement("p");
        const abstract = (article.abstractText || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
        summary.textContent = abstract
            ? (abstract.length > 520 ? abstract.slice(0, 517).trimEnd() + "…" : abstract)
            : "Otwórz oryginalny rekord bibliograficzny, aby zobaczyć streszczenie i informacje o badaniu.";

        const sourceUrl = article.doi
            ? `https://doi.org/${article.doi.replace(/^https?:\\/\\/doi.org\\//i, "")}`
            : article.pmid
                ? `https://europepmc.org/article/MED/${encodeURIComponent(article.pmid)}`
                : "https://europepmc.org/";
        const articleKey = article.doi
            ? article.doi.replace(/^https?:\\/\\/doi.org\\//i, "")
            : article.pmid || article.title || "publication";
        const localId = `live-${String(articleKey).replace(/[^a-zA-Z0-9_-]/g, "-")}`;

        slide.dataset.sourceUrl = sourceUrl.toLowerCase();

        const link = document.createElement("a");
        link.className = "news-link";
        link.href = `news.html#${localId}`;
        link.textContent = "Czytaj wiadomość w serwisie →";

        const source = document.createElement("span");
        source.className = "news-meta";
        source.textContent = `Źródło:${journal} • Europe PMC`;

        slide.append(meta, heading, summary, link, source);
        return slide;
    }

    function addLiveArticles(articles) {
        const existing = new Set(
            getSlides().map(slide => {
                const sourceUrl = slide.dataset.sourceUrl;
                if (sourceUrl) return sourceUrl.toLowerCase();
                const link = slide.querySelector("a.news-link");
                return link?.href ? link.href.toLowerCase() : slide.querySelector("h3")?.textContent.toLowerCase();
            }).filter(Boolean)
        );

        const fresh = articles.filter(article => {
            const key = article.doi
                ? `https://doi.org/${article.doi.replace(/^https?:\/\/doi.org\//i, "").toLowerCase()}`
                : article.pmid
                    ? `https://europepmc.org/article/med/${article.pmid}`
                    : (article.title || "").toLowerCase();
            return key && !existing.has(key);
        }).slice(0, MAX_LIVE_NEWS);

        if (!fresh.length) return 0;

        const fragment = document.createDocumentFragment();
        fresh.forEach(article => fragment.appendChild(createNewsSlide(article)));
        const firstSlide = getSlides()[0];
        container.insertBefore(fragment, firstSlide || dotsContainer);

        activeIndex = 0;
        showSlide(0);
        renderDots();
        return fresh.length;
    }

    function loadCachedNews() {
        try {
            const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY) || "[]");
            if (Array.isArray(cached) && cached.length) addLiveArticles(cached);
        } catch (_) {
            // Локальний кеш необов'язковий: статичні новини все одно доступні.
        }
    }

    async function refreshNews() {
        const today = new Date();
        const from = new Date(today);
        from.setDate(from.getDate() - 120);
        const iso = date => date.toISOString().slice(0, 10);
        const terms = [
            "neurology", "neurological", "stroke", "migraine", "epilepsy",
            "Parkinson", "Alzheimer", "multiple sclerosis", "neuromuscular",
            "dementia", "neuroimmunology"
        ];
        const topicQuery = terms.map(term => `TITLE_ABS:"${term}"`).join(" OR ");
        const query = `SRC:MED AND (${topicQuery}) AND FIRST_PDATE:[${iso(from)} TO ${iso(today)}]`;
        const endpoint = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query="
            + encodeURIComponent(query)
            + "&format=json&pageSize=100&resultType=core";

        try {
            const response = await fetch(endpoint, {
                headers: { "Accept": "application/json" },
                signal: AbortSignal.timeout(12000)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const payload = await response.json();
            const results = payload?.resultList?.result || [];
            const relevant = results
                .filter(item => item.title && (item.doi || item.pmid))
                .sort((a, b) => (b.firstPublicationDate || "").localeCompare(a.firstPublicationDate || ""))
                .slice(0, MAX_LIVE_NEWS);

            if (relevant.length) {
                try {
                    window.localStorage.setItem(CACHE_KEY, JSON.stringify(relevant));
                } catch (_) {
                    // Відсутність доступу до localStorage не блокує оновлення.
                }
                const added = addLiveArticles(relevant);
                if (status) {
                    status.textContent = added
                        ? `Dodano${added}nowa publikacja • źródło: Europejski PC`
                        : `Nowa publikacja nie została przetestowana przez •${new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })}`;
                }
            } else if (status) {
                status.textContent = "Wyświetlono zapisane wiadomości • nie znaleziono nowych publikacji z tego okresu";
            }
        } catch (error) {
            if (status) status.textContent = "Nie udało się zaktualizować kanału; zapisane wiadomości są dostępne.";
        }
    }

    loadCachedNews();
    renderDots();
    showSlide(0);
    startAutoplay();

    refreshNews();
    window.setInterval(refreshNews, REFRESH_MS);
})();
