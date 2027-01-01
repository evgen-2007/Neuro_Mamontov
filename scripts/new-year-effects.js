(() => {
  'use strict';

  const VERSION = '20270102-new-year-6';
  const root = document.documentElement;
  const month = new Date().getMonth();
  if (month !== 11 && month !== 0) return;

  const currentScript = document.currentScript;
  const scriptUrl = currentScript && currentScript.src
    ? currentScript.src
    : new URL('../scripts/new-year-effects.js', document.baseURI).href;
  const cssUrl = new URL('../styles/new-year-effects.css', scriptUrl).href;

  if (!document.querySelector('link[data-neuro-holiday-css], link[data-neuro-holiday-css-file]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssUrl + '?v=' + VERSION;
    link.dataset.neuroHolidayCss = 'true';
    document.head.appendChild(link);
  }

  function mount() {
    const header = document.querySelector('.site-header');
    if (header && !header.querySelector('.neuro-holiday-garland')) {
      const garland = document.createElement('div');
      garland.className = 'neuro-holiday-garland';
      garland.setAttribute('aria-hidden', 'true');
      garland.innerHTML = [
        '<span class="nh-branch"></span>',
        '<span class="nh-light nh-light-1"></span><span class="nh-light nh-light-2"></span>',
        '<span class="nh-light nh-light-3"></span><span class="nh-light nh-light-4"></span>',
        '<span class="nh-ball nh-ball-1"></span><span class="nh-ball nh-ball-2"></span>',
        '<span class="nh-ball nh-ball-3"></span><span class="nh-ball nh-ball-4"></span>',
        '<span class="nh-ball nh-ball-5"></span>',
        '<span class="nh-star">✦</span><span class="nh-spark">❄</span>'
      ].join('');
      header.appendChild(garland);
      header.classList.add('neuro-holiday-header');
    }

    if (!document.querySelector('.neuro-holiday-snow')) {
      const layer = document.createElement('div');
      layer.className = 'neuro-holiday-snow';
      layer.setAttribute('aria-hidden', 'true');
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < 90; i += 1) {
        const flake = document.createElement('span');
        flake.className = 'neuro-holiday-flake';
        flake.style.setProperty('--x', ((i * 47) % 100) + '%');
        flake.style.setProperty('--y', ((i * 31) % 96) + 'vh');
        flake.style.setProperty('--size', (2 + (i % 5)) + 'px');
        flake.style.setProperty('--opacity', (0.38 + (i % 6) * 0.1).toFixed(2));
        flake.style.setProperty('--duration', (9 + (i % 12)) + 's');
        flake.style.setProperty('--delay', (-((i * 3) % 20)) + 's');
        flake.style.setProperty('--drift', (((i % 11) - 5) * 15) + 'px');
        fragment.appendChild(flake);
      }
      layer.appendChild(fragment);
      document.body.appendChild(layer);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
  window.addEventListener('load', mount, { once: true });
})();
