(() => {
  'use strict';

  const VERSION = '20270102-new-year-9';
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

  function createFirBough(x, y, angle, scale, tone, flip) {
    const leaves = [];
    const length = 104;
    for (let i = 0; i < 24; i += 1) {
      const t = 0.075 + i * 0.037;
      const px = length * t;
      const spread = (8 + Math.sin(t * Math.PI) * 18) * (0.78 + (i % 5) * 0.075);
      const side = flip ? -1 : 1;
      const leafLen = 13 + (i % 6) * 1.8;
      const bend = (i % 2 ? 1 : -1) * 3.5;
      for (const sign of [-1, 1]) {
        const dy = sign * spread;
        const tipX = px - leafLen * 0.62;
        const tipY = dy + sign * leafLen + bend;
        const d = 'M' + (px - 2) + ' ' + dy +
          ' Q' + (px - leafLen * 0.22) + ' ' + (dy + sign * leafLen * 0.42) +
          ' ' + tipX + ' ' + tipY +
          ' Q' + (px - leafLen * 0.18) + ' ' + (dy + sign * leafLen * 0.25) +
          ' ' + (px + 1) + ' ' + (dy + 1) + ' Z';
        leaves.push('<path class="nh-needle nh-needle-' + tone + '" d="' + d + '"/>',
          '<path class="nh-needle-highlight" d="M' + (px - 2) + ' ' + dy + ' Q' + (px - leafLen * 0.22) + ' ' + (dy + sign * leafLen * 0.42) + ' ' + tipX + ' ' + tipY + '"/>');
      }
    }
    return '<g class="nh-fir-bough" transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')">' +
      '<path class="nh-bough-stem" d="M-5 0 Q38 ' + (flip ? -8 : 8) + ' 105 0"/>' +
      leaves.join('') + '</g>';
  }

  function createGarlandArtwork() {
    const boughs = [];
    const greens = ['deep', 'forest', 'blue', 'bright'];
    for (let i = 0; i < 27; i += 1) {
      const x = 8 + i * 45;
      const t = i / 26;
      const y = 62 + Math.sin(t * Math.PI * 2.1) * 13;
      const scale = 0.72 + (i % 5) * 0.075;
      const tone = greens[i % greens.length];
      boughs.push(createFirBough(x, y, -28 + (i % 5) * 7, scale, tone, false));
      boughs.push(createFirBough(x + 12, y + 5, 152 - (i % 4) * 8, scale * 0.88, tone, true));
    }

    const bulbs = [];
    for (let i = 0; i < 19; i += 1) {
      const x = 28 + i * 63;
      const y = 72 + Math.sin((i / 18) * Math.PI * 2.2) * 15;
      bulbs.push('<g class="nh-bulb" style="--bulb-delay:' + ((i % 7) * -0.19) + 's" transform="translate(' + x + ' ' + y + ')">' +
        '<path class="nh-bulb-wire" d="M0 -10 q-5 7 0 12"/><circle r="5.2" cy="5" class="nh-bulb-glow"/>' +
        '<circle r="2.5" cy="5" class="nh-bulb-core"/></g>');
    }

    const ornaments = [
      { x: 145, y: 93, r: 12, c: 'red' },
      { x: 365, y: 111, r: 10, c: 'gold' },
      { x: 600, y: 118, r: 13, c: 'blue' },
      { x: 835, y: 108, r: 11, c: 'red' },
      { x: 1060, y: 88, r: 12, c: 'gold' }
    ].map(o => '<g class="nh-ornament nh-ornament-' + o.c + '" transform="translate(' + o.x + ' ' + o.y + ')">' +
      '<path class="nh-hanger" d="M0 -' + (o.r + 20) + ' Q-4 -' + (o.r + 11) + ' 0 -' + (o.r + 5) + '"/>' +
      '<rect class="nh-cap" x="-4" y="-' + (o.r + 3) + '" width="8" height="5" rx="1.5"/>' +
      '<circle class="nh-ball" r="' + o.r + '"/>' +
      '<ellipse class="nh-ball-shine" cx="-' + (o.r * .34) + '" cy="-' + (o.r * .38) + '" rx="' + (o.r * .22) + '" ry="' + (o.r * .34) + '"/>' +
      '<path class="nh-ball-glint" d="M-' + (o.r * .58) + ' ' + (o.r * .12) + ' Q-' + (o.r * .32) + ' ' + (o.r * .55) + ' 0 ' + (o.r * .62) + '"/>' +
      '</g>').join('');

    return '<svg class="nh-pine-art" viewBox="0 0 1200 150" role="presentation" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="nh-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1e8"/><stop offset=".22" stop-color="#ff7777"/><stop offset=".58" stop-color="#c5162e"/><stop offset="1" stop-color="#650b20"/></linearGradient>' +
      '<linearGradient id="nh-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8c7"/><stop offset=".25" stop-color="#ffe27a"/><stop offset=".62" stop-color="#d99a16"/><stop offset="1" stop-color="#80500a"/></linearGradient>' +
      '<linearGradient id="nh-blue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e4f5ff"/><stop offset=".25" stop-color="#70c9ff"/><stop offset=".62" stop-color="#1765ba"/><stop offset="1" stop-color="#092c68"/></linearGradient>' +
      '<linearGradient id="nh-needle" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5da86a"/><stop offset=".38" stop-color="#246d3e"/><stop offset="1" stop-color="#0b3824"/></linearGradient>' +
      '</defs>' +
      '<path class="nh-main-branch" d="M8 67 C210 31 370 98 600 82 S990 33 1192 65"/>' +
      '<g class="nh-fir-layer">' + boughs.join('') + '</g>' +
      '<path class="nh-wire" d="M12 54 C75 101 112 17 177 58 S279 111 341 58 S443 17 505 59 S607 111 669 58 S771 17 833 59 S935 111 997 58 S1110 17 1188 59"/>' +
      bulbs.join('') + ornaments +
      '<g class="nh-snowflakes"><text x="245" y="26">❄</text><text x="470" y="135">❄</text><text x="735" y="23">❄</text><text x="970" y="132">❄</text></g>' +
      '<path class="nh-star" d="M600 1 L606 13 L619 5 L612 19 L628 22 L612 27 L619 41 L606 33 L600 47 L594 33 L581 41 L588 27 L572 22 L588 19 L581 5 L594 13 Z"/>' +
      '</svg>';
  }

  function mount() {
    const header = document.querySelector('.site-header');
    if (header && !header.querySelector('.neuro-holiday-garland')) {
      const garland = document.createElement('div');
      garland.className = 'neuro-holiday-garland';
      garland.setAttribute('aria-hidden', 'true');
      garland.innerHTML = createGarlandArtwork();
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
