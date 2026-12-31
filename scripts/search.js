document.addEventListener('DOMContentLoaded', () => {
    const asyncToolsPromise = Promise.all([
        import('./async/service-factory.js'),
        import('./async/latest-request.js'),
        import('./async/debounce.js'),
        import('./async/details-loader.js')
    ]).then(([factory, latest, debounceModule, detailsModule]) => ({
        service: factory.createDiseaseServiceFromSearch(window.location.search),
        createLatestRequest: latest.createLatestRequest,
        withTimeout: latest.withTimeout,
        debounce: debounceModule.debounce,
        loadDetails: detailsModule.loadDetails,
        searchRequests: latest.createLatestRequest()
    }));
    const crawlController = new AbortController();
    window.addEventListener('pagehide', () => crawlController.abort(), { once: true });
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    const catalogGrid = document.getElementById('catalogGrid');
    const noResults = document.getElementById('noResults');
    const cards = catalogGrid ? Array.from(catalogGrid.querySelectorAll('.card')) : [];

    const sectionRelatedUrls = new Map();
    const pageIndex = new Map();
    const subItemIndex = new Map();

    let isIndexing = false;
    let indexingDone = false;

    const resultsContainer = document.createElement('div');
    resultsContainer.id = 'searchResultsDropdown';
    resultsContainer.style.cssText = `
        position: absolute;
        top: 100%;
        right: 0;
        width: 400px;
        max-width: 92vw;
        max-height: 410px;
        overflow-y: auto;
        background: #ffffff;
        border-radius: 10px;
        border: 1px solid #cbd5e1;
        box-shadow: 0 14px 32px rgba(15, 23, 42, 0.2);
        z-index: 1000;
        display: none;
        margin-top: 6px;
        padding: 6px 0;
        color: #1e293b;
        font-size: 14px;
        text-align: left;
    `;

    const searchWrapper = searchInput.parentElement;
    searchWrapper.style.position = 'relative';
    searchWrapper.appendChild(resultsContainer);

    let activeDiseasePanel = null;
    const ensureDiseasePanel = () => {
        if (activeDiseasePanel) return activeDiseasePanel;
        const mainEl = document.querySelector('main');
        if (!mainEl) return null;

        activeDiseasePanel = document.createElement('section');
        activeDiseasePanel.id = 'matchedDiseasesPanel';
        activeDiseasePanel.setAttribute('aria-label', 'Вкладка знайденого захворювання');
        activeDiseasePanel.style.cssText = `
            display: none;
            margin-bottom: 1.5rem;
            padding: 1.1rem 1.25rem;
            background: #eff6ff;
            border: 2px solid #2563eb;
            border-radius: 12px;
            box-shadow: 0 10px 24px -6px rgba(29, 78, 216, 0.22);
        `;
        mainEl.prepend(activeDiseasePanel);
        return activeDiseasePanel;
    };

    const escapeHtml = (str) => {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    };

    const normalizeSearchText = (str) => {
        return (str || '')
            .toLowerCase()
            .replace(/[–—−-]/g, '-')
            .replace(/\s+/g, ' ')
            .trim();
    };

    const normalizeUrl = (rawHref, baseUrl = window.location.href, keepHash = false) => {
        if (!rawHref) return null;
        const trimmed = rawHref.trim();
        if (
            !trimmed ||
            trimmed.startsWith('mailto:') ||
            trimmed.startsWith('tel:') ||
            trimmed.startsWith('javascript:')
        ) {
            return null;
        }
        if (!keepHash && trimmed.startsWith('#')) {
            return null;
        }

        try {
            const urlObj = new URL(trimmed, baseUrl);
            if (urlObj.origin !== window.location.origin && window.location.protocol !== 'file:') {
                return null;
            }
            if (!keepHash) {
                urlObj.hash = '';
            }
            return urlObj.href;
        } catch {
            return null;
        }
    };

    const extractCodes = (text) => {
        const matches = text.match(/\b[0-9][A-Z0-9]{1,3}(?:[–—-][0-9A-Z]{2,4})?\b|\b[A-Z]{1,2}[0-9]{2,3}(?:[–—-][A-Z0-9]{2,4})?\b/g) || [];
        return Array.from(new Set(matches)).slice(0, 4).join(', ');
    };

    const findParentSectionUrl = (targetUrl, cardUrls) => {
        const cleanTarget = targetUrl.split('#')[0];

        for (const rootUrl of cardUrls) {
            const cleanRoot = rootUrl.split('#')[0];
            if (cleanRoot === cleanTarget) return cleanRoot;

            const related = sectionRelatedUrls.get(cleanRoot);
            if (related && related.has(cleanTarget)) {
                return cleanRoot;
            }

            const rootFileName = cleanRoot.split('/').pop()?.replace(/\.html?$/i, '');
            if (rootFileName && cleanTarget.split('/').includes(rootFileName)) {
                return cleanRoot;
            }
        }

        return cleanTarget;
    };

    // Витягуємо окремі захворювання зі списків <li> всередині карток поточної сторінки (щоб працювало навіть без fetch)
    const extractListDiseasesFromCurrentCards = () => {
        cards.forEach((card) => {
            const rawCardHref = card.getAttribute('href') || card.getAttribute('data-href');
            const normCardUrl = normalizeUrl(rawCardHref);
            const sectionUrl = normCardUrl ? normCardUrl.split('#')[0] : window.location.href.split('#')[0];
            const sectionTitle = card.querySelector('h3')?.textContent?.trim() || 'Розділ';
            const cardCode = extractCodes(card.textContent || '');

            card.querySelectorAll('li').forEach((li) => {
                const liText = (li.textContent || '').replace(/\s+/g, ' ').trim();
                if (!liText) return;

                const liLinkHref = li.querySelector('a[href]')?.getAttribute('href');
                const targetUrl = liLinkHref
                    ? (normalizeUrl(liLinkHref, sectionUrl, true) || sectionUrl)
                    : sectionUrl;

                const key = `li::${sectionUrl}::${normalizeSearchText(liText)}`;
                subItemIndex.set(key, {
                    url: targetUrl,
                    title: liText,
                    code: extractCodes(liText) || cardCode,
                    category: sectionTitle,
                    sectionUrl,
                    text: normalizeSearchText(`${liText} ${sectionTitle} ${cardCode}`),
                    rawText: `${sectionTitle}: ${liText}`
                });
            });
        });
    };

    const resolveSubItemUrl = (el, pageUrl) => {
        const directHref =
            el.getAttribute('href') ||
            el.getAttribute('data-href') ||
            el.querySelector('a[href]')?.getAttribute('href') ||
            el.querySelector('[data-href]')?.getAttribute('data-href');

        if (directHref) {
            const resolved = normalizeUrl(directHref, pageUrl, true);
            if (resolved) return resolved;
        }

        const anchorId = el.id || el.closest('[id]')?.id;
        if (anchorId) {
            return `${pageUrl.split('#')[0]}#${anchorId}`;
        }

        return pageUrl.split('#')[0];
    };

    const extractSubItemsFromDoc = (doc, pageUrl, pageTitle, sectionUrl) => {
        const mainEl = doc.querySelector('main') || doc.body;
        if (!mainEl) return [];

        const isMainCatalog = mainEl.id === 'catalog' || Boolean(mainEl.querySelector('#catalogGrid'));
        if (isMainCatalog) return [];

        const candidates = Array.from(
            mainEl.querySelectorAll('article, .disease-card, .nosology-card, .sub-card, .card-item, .item-card')
        );

        const leafCards = candidates.filter((el) => {
            return !candidates.some((other) => other !== el && el.contains(other));
        });

        const extracted = [];

        leafCards.forEach((cardEl) => {
            const heading = cardEl.querySelector('h3, h4, h2, h1, .card-title, a[href]')?.textContent?.trim();
            const rawText = (cardEl.textContent || '').replace(/\s+/g, ' ').trim();
            if (!heading && !rawText) return;

            const title = heading || rawText.slice(0, 75);
            const code = extractCodes(rawText);
            const targetUrl = resolveSubItemUrl(cardEl, pageUrl);

            extracted.push({
                url: targetUrl,
                title,
                code,
                category: pageTitle,
                sectionUrl: sectionUrl || pageUrl.split('#')[0],
                text: normalizeSearchText(`${title} ${code} ${pageTitle} ${rawText}`),
                rawText
            });
        });

        return extracted;
    };

    const extractPageData = (doc, url, sectionUrl) => {
        const mainEl = doc.querySelector('main') || doc.body;
        if (!mainEl) return null;

        const clone = mainEl.cloneNode(true);
        clone.querySelectorAll('#searchResultsDropdown, #matchedDiseasesPanel, script, style').forEach((el) => el.remove());

        const h1Text = clone.querySelector('h1')?.textContent?.trim() || '';
        const docTitle = (doc.querySelector('title')?.textContent || '')
            .replace(/\s*—\s*НейроДовідник.*$/i, '')
            .trim();
        const title = h1Text || docTitle || decodeURIComponent(url.split('/').pop() || 'Сторінка');

        const breadcrumbItems = Array.from(doc.querySelectorAll('.breadcrumbs li'));
        const category = breadcrumbItems.length > 1
            ? breadcrumbItems[breadcrumbItems.length - 2].textContent.trim()
            : '';

        const rawText = (clone.textContent || '').replace(/\s+/g, ' ').trim();
        if (!rawText) return null;

        const codes = extractCodes(rawText);
        const cleanUrl = url.split('#')[0];

        const subItems = extractSubItemsFromDoc(doc, url, title, sectionUrl);
        subItems.forEach((sub) => {
            const key = `${sub.url}::${normalizeSearchText(sub.title)}`;
            subItemIndex.set(key, sub);
        });

        const fileName = (cleanUrl.split('/').pop() || '').toLowerCase();
        const isUtilityPage = ['index.html', 'classifications.html', 'about.html', 'contacts.html', ''].includes(fileName);
        const isSectionPage = cards.some((c) => {
            const cHref = normalizeUrl(c.getAttribute('href') || c.getAttribute('data-href'));
            return cHref && cHref.split('#')[0] === cleanUrl;
        });

        if (!isUtilityPage && !isSectionPage) {
            subItemIndex.set(`disease::${cleanUrl}`, {
                url: cleanUrl,
                title,
                code: codes,
                category: category || (sectionUrl ? pageIndex.get(sectionUrl)?.title || '' : ''),
                sectionUrl: (sectionUrl || cleanUrl).split('#')[0],
                text: normalizeSearchText(`${title} ${codes} ${category} ${rawText}`),
                rawText
            });
        }

        return {
            url: cleanUrl,
            title,
            category,
            codes,
            isUtilityPage,
            isSectionPage,
            sectionUrl: (sectionUrl || cleanUrl).split('#')[0],
            text: normalizeSearchText(`${title} ${codes} ${category} ${rawText}`),
            rawText
        };
    };

    const indexCurrentDocument = () => {
        const currentUrl = normalizeUrl(window.location.href) || window.location.href;
        const data = extractPageData(document, currentUrl, currentUrl);
        if (data) {
            pageIndex.set(currentUrl.split('#')[0], data);
        }

        cards.forEach((card) => {
            const cardUrl = normalizeUrl(card.getAttribute('href') || card.getAttribute('data-href'));
            if (cardUrl) {
                sectionRelatedUrls.set(cardUrl.split('#')[0], new Set([cardUrl.split('#')[0]]));
            }
        });

        extractListDiseasesFromCurrentCards();
    };

    const crawlSitePages = async () => {
        if (isIndexing || indexingDone) return;
        isIndexing = true;
        if (catalogGrid) catalogGrid.setAttribute('aria-busy', 'true');

        const currentUrl = (normalizeUrl(window.location.href) || window.location.href).split('#')[0];
        const visited = new Set([currentUrl]);
        const queue = [];

        const cardUrls = [];
        cards.forEach((card) => {
            const cardUrl = normalizeUrl(card.getAttribute('href') || card.getAttribute('data-href'));
            if (cardUrl) {
                const cleanCardUrl = cardUrl.split('#')[0];
                cardUrls.push(cleanCardUrl);
                if (!visited.has(cleanCardUrl) && !queue.includes(cleanCardUrl)) {
                    queue.push(cleanCardUrl);
                }
            }
        });

        const isInSubdir = /\/(cerebrovascular|neurodegenerative|demyelinating|headache-epilepsy|infectious|traumatic)\//i.test(window.location.pathname);
        const prefix = isInSubdir ? '../' : '';

        if (isInSubdir) {
            const mainEl = document.querySelector('main');
            if (mainEl) {
                mainEl.setAttribute('aria-busy', 'true');
                if (!document.getElementById('relatedDiseaseLoading')) {
                    const loading = document.createElement('p');
                    loading.id = 'relatedDiseaseLoading';
                    loading.setAttribute('role', 'status');
                    loading.textContent = 'Завантаження пов’язаних матеріалів…';
                    mainEl.append(loading);
                }
            }
        }

        const extraSeeds = [
            `${prefix}about.html`,
            `${prefix}admin.html`,
            `${prefix}cerebrovascular.html`,
            `${prefix}cerebrovascular/arterial-dissection.html`,
            `${prefix}cerebrovascular/arterial-stenosis.html`,
            `${prefix}cerebrovascular/cns-vasculitis.html`,
            `${prefix}cerebrovascular/intracerebral-hemorrhage.html`,
            `${prefix}cerebrovascular/ischemic-stroke.html`,
            `${prefix}cerebrovascular/moyamoya.html`,
            `${prefix}cerebrovascular/pres.html`,
            `${prefix}cerebrovascular/rcvs.html`,
            `${prefix}cerebrovascular/small-vessel-disease.html`,
            `${prefix}cerebrovascular/stroke-sequelae.html`,
            `${prefix}cerebrovascular/subarachnoid-hemorrhage.html`,
            `${prefix}cerebrovascular/tia.html`,
            `${prefix}cerebrovascular/ubarachnoid-hemorrhage.html`,
            `${prefix}cerebrovascular/unruptured-aneurysms.html`,
            `${prefix}cerebrovascular/vascular-dementia.html`,
            `${prefix}cerebrovascular/venous-sinus-thrombosis.html`,
            `${prefix}classifications.html`,
            `${prefix}contacts.html`,
            `${prefix}demyelinating.html`,
            `${prefix}demyelinating/adem.html`,
            `${prefix}demyelinating/mogad.html`,
            `${prefix}demyelinating/multiple-sclerosis.html`,
            `${prefix}demyelinating/nmosd.html`,
            `${prefix}demyelinating/optic-neuritis.html`,
            `${prefix}demyelinating/osmotic-demyelination-syndrome.html`,
            `${prefix}demyelinating/transverse-myelitis.html`,
            `${prefix}details.html`,
            `${prefix}edit-item.html`,
            `${prefix}headache-epilepsy.html`,
            `${prefix}headache-epilepsy/cluster-headache.html`,
            `${prefix}headache-epilepsy/focal-epilepsy.html`,
            `${prefix}headache-epilepsy/generalized-epilepsy.html`,
            `${prefix}headache-epilepsy/medication-overuse-headache.html`,
            `${prefix}headache-epilepsy/migraine.html`,
            `${prefix}headache-epilepsy/status-epilepticus.html`,
            `${prefix}headache-epilepsy/tension-type-headache.html`,
            `${prefix}icd11-table.html`,
            `${prefix}index.html`,
            `${prefix}infectious.html`,
            `${prefix}infectious/arboviral-viral-encephalitis.html`,
            `${prefix}infectious/bacterial-meningitis.html`,
            `${prefix}infectious/brain-abscess.html`,
            `${prefix}infectious/cns-toxoplasmosis.html`,
            `${prefix}infectious/fungal-meningitis.html`,
            `${prefix}infectious/herpes-simplex-encephalitis.html`,
            `${prefix}infectious/infectious-myelitis.html`,
            `${prefix}infectious/neuroborreliosis.html`,
            `${prefix}infectious/neurocysticercosis.html`,
            `${prefix}infectious/neurosyphilis.html`,
            `${prefix}infectious/post-infectious-encephalomyelitis.html`,
            `${prefix}infectious/progressive-multifocal-leukoencephalopathy.html`,
            `${prefix}infectious/subdural-epidural-empyema.html`,
            `${prefix}infectious/tetanus-botulism-rabies.html`,
            `${prefix}infectious/tuberculous-meningitis.html`,
            `${prefix}infectious/viral-meningitis.html`,
            `${prefix}literature.html`,
            `${prefix}neurodegenerative.html`,
            `${prefix}neurodegenerative/alzheimers-disease.html`,
            `${prefix}neurodegenerative/amyotrophic-lateral-sclerosis.html`,
            `${prefix}neurodegenerative/corticobasal-syndrome.html`,
            `${prefix}neurodegenerative/dementia-with-lewy-bodies.html`,
            `${prefix}neurodegenerative/friedreich-ataxia.html`,
            `${prefix}neurodegenerative/frontotemporal-dementia.html`,
            `${prefix}neurodegenerative/huntingtons-disease.html`,
            `${prefix}neurodegenerative/leukodystrophies.html`,
            `${prefix}neurodegenerative/multiple-system-atrophy.html`,
            `${prefix}neurodegenerative/nbia.html`,
            `${prefix}neurodegenerative/neuronal-ceroid-lipofuscinosis.html`,
            `${prefix}neurodegenerative/parkinsons-disease-dementia.html`,
            `${prefix}neurodegenerative/parkinsons-disease.html`,
            `${prefix}neurodegenerative/prion-diseases.html`,
            `${prefix}neurodegenerative/progressive-supranuclear-palsy.html`,
            `${prefix}neurodegenerative/spinobulbar-muscular-atrophy.html`,
            `${prefix}neurodegenerative/spinocerebellar-ataxias.html`,
            `${prefix}traumatic.html`,
            `${prefix}traumatic/brain-contusion-dai.html`,
            `${prefix}traumatic/concussion-mild-tbi.html`,
            `${prefix}traumatic/epidural-subdural-hematoma.html`,
            `${prefix}traumatic/post-traumatic-syndrome.html`,
            `${prefix}traumatic/spinal-cord-injury.html`,
            `${prefix}traumatic/traumatic-ich-sah.html`
        ];

        document.querySelectorAll('a[href], [data-href]').forEach((el) => {
            const rawHref = el.getAttribute('href') || el.getAttribute('data-href');
            const normalized = normalizeUrl(rawHref, window.location.href, false);
            if (normalized) {
                const clean = normalized.split('#')[0];
                if (!visited.has(clean) && !queue.includes(clean)) {
                    queue.push(clean);
                }
            }
        });

        extraSeeds.forEach((relPath) => {
            const normalized = normalizeUrl(relPath, window.location.href, false);
            if (normalized) {
                const clean = normalized.split('#')[0];
                if (!visited.has(clean) && !queue.includes(clean)) {
                    queue.push(clean);
                }
            }
        });

        let processedCount = 0;
        const maxPages = 220;

        while (queue.length > 0 && processedCount < maxPages) {
            const targetUrl = queue.shift();
            if (!targetUrl || visited.has(targetUrl)) continue;
            visited.add(targetUrl);

            try {
                const asyncTools = await asyncToolsPromise;
                const page = await asyncTools.withTimeout(
                    signal => asyncTools.service.getPage(targetUrl, signal),
                    5000,
                    crawlController.signal
                );
                const htmlText = page.html;
                const parser = new DOMParser();
                const parsedDoc = parser.parseFromString(htmlText, 'text/html');

                const parentSectionUrl = findParentSectionUrl(targetUrl, cardUrls);

                const pageData = extractPageData(parsedDoc, targetUrl, parentSectionUrl);
                if (pageData) {
                    pageIndex.set(targetUrl, pageData);
                }

                parsedDoc.querySelectorAll('a[href], [data-href]').forEach((subEl) => {
                    const rawSubHref = subEl.getAttribute('href') || subEl.getAttribute('data-href');
                    const subUrl = normalizeUrl(rawSubHref, targetUrl, false);
                    if (!subUrl) return;
                    const cleanSubUrl = subUrl.split('#')[0];

                    if (cardUrls.includes(parentSectionUrl)) {
                        const relatedSet = sectionRelatedUrls.get(parentSectionUrl) || new Set([parentSectionUrl]);
                        relatedSet.add(cleanSubUrl);
                        sectionRelatedUrls.set(parentSectionUrl, relatedSet);
                    }

                    if (!visited.has(cleanSubUrl) && !queue.includes(cleanSubUrl) && queue.length + processedCount < maxPages) {
                        queue.push(cleanSubUrl);
                    }
                });

                processedCount += 1;
            } catch {
                // Ігноруємо помилки доступу до окремих файлів
            }
        }

        isIndexing = false;
        indexingDone = true;
        if (catalogGrid) catalogGrid.setAttribute('aria-busy', 'false');

        const asyncTools = await asyncToolsPromise;
        asyncTools.service.setIndex([...subItemIndex.values()]);
        const isDiseasePage = ['/cerebrovascular/', '/neurodegenerative/', '/demyelinating/', '/headache-epilepsy/', '/infectious/', '/traumatic/']
            .some(segment => window.location.pathname.includes(segment));
        if (isDiseasePage) {
            const startedAt = performance.now();
            try {
                const details = await asyncTools.withTimeout(
                    signal => asyncTools.loadDetails(asyncTools.service, currentUrl, signal),
                    5000,
                    crawlController.signal
                );
                document.getElementById('relatedDiseaseLoading')?.remove();
                renderRelatedDiseaseTabs(details.related);
                document.querySelector('main')?.setAttribute('aria-busy', 'false');
                document.querySelector('main')?.setAttribute('data-async-details-loaded', 'true');
                console.info('Час асинхронного завантаження матеріалу:', Math.round(performance.now() - startedAt), 'мс');
            } catch (error) {
                document.getElementById('relatedDiseaseLoading')?.remove();
                document.querySelector('main')?.setAttribute('aria-busy', 'false');
                if (error?.name !== 'AbortError') console.error('Не вдалося асинхронно завантажити пов’язані матеріали:', error);
            }
        }

        if (searchInput.value.trim().length > 0) {
            void renderSearchResults().catch(reportAsyncError);
        }
    };

    const buildSnippet = (rawText, words) => {
        const lower = normalizeSearchText(rawText);
        let bestIndex = -1;

        for (const w of words) {
            const idx = lower.indexOf(w);
            if (idx !== -1) {
                bestIndex = idx;
                break;
            }
        }

        if (bestIndex === -1) {
            return rawText.slice(0, 115) + (rawText.length > 115 ? '…' : '');
        }

        const start = Math.max(0, bestIndex - 40);
        const end = Math.min(rawText.length, bestIndex + 90);
        const prefix = start > 0 ? '…' : '';
        const suffix = end < rawText.length ? '…' : '';
        return `${prefix}${rawText.slice(start, end).trim()}${suffix}`;
    };

    const renderHighlightedDiseaseTabs = (diseaseMatches, words) => {
        const panel = ensureDiseasePanel();
        if (!panel) return;

        if (words.length === 0 || diseaseMatches.length === 0) {
            panel.style.display = 'none';
            panel.innerHTML = '';
            return;
        }

        const tabsHtml = diseaseMatches.slice(0, 8).map((item, idx) => {
            const isPrimary = idx === 0;
            const snippet = buildSnippet(item.rawText, words);
            return `
                <a href="${escapeHtml(item.url)}"
                   style="
                       display: flex;
                       flex-direction: column;
                       justify-content: space-between;
                       gap: 0.35rem;
                       padding: 0.85rem 1rem;
                       border-radius: 10px;
                       text-decoration: none;
                       color: #0f172a;
                       background: ${isPrimary ? '#ffffff' : 'rgba(255,255,255,0.88)'};
                       border: ${isPrimary ? '2px solid #1d4ed8' : '1px solid #bfdbfe'};
                       box-shadow: ${isPrimary ? '0 8px 18px -4px rgba(29, 78, 216, 0.28)' : 'none'};
                       transition: transform 0.15s ease, border-color 0.15s ease;
                   "
                   onmouseover="this.style.transform='translateY(-2px)'; this.style.borderColor='#1d4ed8';"
                   onmouseout="this.style.transform='none'; this.style.borderColor='${isPrimary ? '#1d4ed8' : '#bfdbfe'}';">
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap;">
                        <span style="font-weight: 700; font-size: 0.98rem; color: #1e3a8a;">
                            ${isPrimary ? '★ ' : '▶ '}${escapeHtml(item.title)}
                        </span>
                        ${item.codes ? `<span style="font-size: 0.78rem; font-weight: 700; color: #0369a1; background: #e0f2fe; padding: 0.14rem 0.5rem; border-radius: 5px;">${escapeHtml(item.codes)}</span>` : ''}
                    </div>
                    <div style="font-size: 0.84rem; color: #475569; line-height: 1.4;">${escapeHtml(snippet)}</div>
                    <div style="font-size: 0.8rem; font-weight: 700; color: #1d4ed8;">
                        ${item.category ? `Розділ: ${escapeHtml(item.category)} · ` : ''}Відкрити →
                    </div>
                </a>
            `;
        }).join('');

        panel.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.8rem; flex-wrap: wrap;">
                <div style="font-weight: 700; font-size: 1rem; color: #1e3a8a;">
                    Вкладка знайденого захворювання (${diseaseMatches.length})
                </div>
                <span style="font-size: 0.8rem; color: #334155;">Натисніть на вкладку для переходу</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.75rem;">
                ${tabsHtml}
            </div>
        `;
        panel.style.display = 'block';
    };

    const filterCurrentPageCards = (words) => {
        if (!cards.length) return;

        if (words.length === 0) {
            cards.forEach((card) => {
                card.style.display = '';
                card.style.outline = '';
            });
            if (noResults) noResults.style.display = 'none';
            return;
        }

        let visibleCount = 0;

        cards.forEach((card) => {
            const directText = normalizeSearchText(card.textContent);
            const directMatch = words.every((w) => directText.includes(w));
            card.style.display = directMatch ? '' : 'none';
            card.style.outline = directMatch ? '2px solid #3b82f6' : '';
            if (directMatch) visibleCount += 1;
        });

        if (noResults) {
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    };

    const renderSearchResults = async () => {
        const words = normalizeSearchText(searchInput.value)
            .split(' ')
            .filter(Boolean);

        filterCurrentPageCards(words);

        if (words.length > 0 && isIndexing) {
            resultsContainer.setAttribute('aria-busy', 'true');
            resultsContainer.innerHTML = '<div role="status" style="padding:12px 15px;color:#475569;">Завантаження…</div>';
            resultsContainer.style.display = 'block';
            return;
        }
        resultsContainer.setAttribute('aria-busy', 'false');

        if (words.length === 0) {
            const asyncTools = await asyncToolsPromise;
            asyncTools.searchRequests.cancel();
            renderHighlightedDiseaseTabs([], []);
            resultsContainer.style.display = 'none';
            resultsContainer.innerHTML = '';
            return;
        }

        const asyncTools = await asyncToolsPromise;
        let indexedDiseases;
        try {
            indexedDiseases = await asyncTools.searchRequests.run(signal =>
                asyncTools.withTimeout(
                    innerSignal => asyncTools.service.searchDiseases(words.join(' '), innerSignal),
                    5000,
                    signal
                )
            );
        } catch (error) {
            if (error?.name === 'AbortError') return;
            console.error('Помилка пошуку в довіднику:', error);
            resultsContainer.innerHTML = '<div style="padding:12px 15px;color:#991b1b;">Не вдалося виконати пошук. Спробуйте ще раз.</div>';
            resultsContainer.style.display = 'block';
            return;
        }

        const diseaseMatches = [];
        const pageMatches = [];
        const addedKeys = new Set();

        indexedDiseases.forEach((sub) => {
            const uniqueKey = `disease::${normalizeSearchText(sub.title)}::${sub.url}`;
            if (words.every((word) => sub.text.includes(word)) && !addedKeys.has(uniqueKey)) {
                let score = 25;
                const normTitle = normalizeSearchText(sub.title);
                const normCode = normalizeSearchText(sub.code);
                words.forEach((word) => {
                    if (normTitle.includes(word)) score += 10;
                    if (normCode.includes(word)) score += 8;
                    if (normTitle.startsWith(word)) score += 5;
                });
                addedKeys.add(uniqueKey);
                diseaseMatches.push({
                    url: sub.url,
                    title: sub.title,
                    codes: sub.code,
                    category: sub.category,
                    rawText: sub.rawText,
                    score
                });
            }
        });

        pageIndex.forEach((item) => {
            const uniqueKey = `page::${item.url}`;
            if (words.every((word) => item.text.includes(word)) && !addedKeys.has(uniqueKey)) {
                const score = (item.isUtilityPage || item.isSectionPage) ? 1 : 8;
                addedKeys.add(uniqueKey);
                if (!item.isUtilityPage && !item.isSectionPage) {
                    diseaseMatches.push({ ...item, score });
                } else {
                    pageMatches.push({ ...item, score });
                }
            }
        });

        diseaseMatches.sort((a, b) => b.score - a.score);
        renderHighlightedDiseaseTabs(diseaseMatches, words);

        const combinedList = [...diseaseMatches, ...pageMatches];

        if (combinedList.length > 0) {
            resultsContainer.innerHTML = combinedList.slice(0, 15).map((item, idx) => {
                const snippet = buildSnippet(item.rawText, words);
                const isDisease = idx < diseaseMatches.length;
                return `
                    <a href="${escapeHtml(item.url)}" style="display: block; padding: 10px 14px; text-decoration: none; color: inherit; border-bottom: 1px solid #f1f5f9; background: ${isDisease ? '#eff6ff' : 'transparent'}; border-left: ${isDisease ? '4px solid #1d4ed8' : '4px solid transparent'}; transition: background 0.15s;" onmouseover="this.style.background='#dbeafe'" onmouseout="this.style.background='${isDisease ? '#eff6ff' : 'transparent'}'">
                        <div style="font-weight: 700; color: #1e3a8a; margin-bottom: 3px;">${isDisease ? '▶ ' : ''}${escapeHtml(item.title)}</div>
                        <div style="font-size: 12.5px; color: #475569; margin-bottom: 4px; line-height: 1.4;">${escapeHtml(snippet)}</div>
                        <div style="display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; color: #64748b;">
                            <span>${item.codes ? `Код: ${escapeHtml(item.codes)}` : ''}</span>
                            <span style="color: #0369a1; text-align: right;">${escapeHtml(item.category || '')}</span>
                        </div>
                    </a>
                `;
            }).join('');
            resultsContainer.style.display = 'block';
        } else {
            resultsContainer.innerHTML = `
                <div style="padding: 12px 15px; color: #64748b; text-align: center;">
                    <div style="font-weight: 600; color: #334155; margin-bottom: 3px;">Нічого не знайдено</div>
                    <div style="font-size: 12px;">Перевірте написання або спробуйте інші слова.</div>
                </div>
            `;
            resultsContainer.style.display = 'block';
        }
    };

    const renderRelatedDiseaseTabs = (items) => {
        if (!Array.isArray(items) || items.length === 0) return;
        if (document.getElementById('relatedDiseaseTabs')) return;
        const mainEl = document.querySelector('main');
        if (!mainEl) return;

        const section = document.createElement('section');
        section.id = 'relatedDiseaseTabs';
        section.setAttribute('aria-labelledby', 'relatedDiseaseTabsTitle');
        section.style.cssText = 'margin:2rem auto;padding:1.25rem;max-width:1100px;border-top:1px solid #e2e8f0;';
        const heading = document.createElement('h2');
        heading.id = 'relatedDiseaseTabsTitle';
        heading.textContent = 'Інші захворювання цього розділу';
        heading.style.cssText = 'color:#1e3a8a;margin:0 0 1rem;';
        const tabs = document.createElement('div');
        tabs.style.cssText = 'display:flex;flex-wrap:wrap;gap:.65rem;';
        items.forEach(item => {
            const link = document.createElement('a');
            link.href = item.url;
            link.textContent = item.code ? item.title + ' · ' + item.code : item.title;
            link.style.cssText = 'display:inline-flex;padding:.65rem .9rem;border:1px solid #bfdbfe;border-radius:9px;background:#eff6ff;color:#1e3a8a;text-decoration:none;font-weight:600;';
            tabs.append(link);
        });
        section.append(heading, tabs);
        mainEl.append(section);
    };

    const reportAsyncError = error => {
        if (error?.name !== 'AbortError') console.error('Помилка асинхронної роботи пошуку:', error);
    };
    const startIndexing = () => {
        void crawlSitePages().catch(error => {
            isIndexing = false;
            if (catalogGrid) catalogGrid.setAttribute('aria-busy', 'false');
            document.getElementById('relatedDiseaseLoading')?.remove();
            document.querySelector('main')?.setAttribute('aria-busy', 'false');
            reportAsyncError(error);
        });
    };
    indexCurrentDocument();
    startIndexing();

    const scheduleSearch = asyncToolsPromise.then(asyncTools =>
        asyncTools.debounce(() => { void renderSearchResults().catch(reportAsyncError); }, 180)
    );

    searchInput.addEventListener('input', () => {
        if (!isIndexing && !indexingDone) {
            startIndexing();
        }
        void scheduleSearch.then(schedule => schedule());
    });

    searchInput.addEventListener('focus', () => {
        if (!isIndexing && !indexingDone) {
            startIndexing();
        }
        if (searchInput.value.trim().length > 0) {
            void renderSearchResults().catch(reportAsyncError);
        }
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (searchInput.value) {
                searchInput.value = '';
                void renderSearchResults().catch(reportAsyncError);
            } else {
                resultsContainer.style.display = 'none';
                searchInput.blur();
            }
        }
    });

    document.addEventListener('click', (e) => {
        if (!searchWrapper.contains(e.target)) {
            resultsContainer.style.display = 'none';
        }
    });
});