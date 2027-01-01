(() => {
  'use strict';

  const VERSION = '20270102-new-year-7';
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

  function createPineSprig(x, y, angle, side, scale) {
    const needles = [];
    for (let i = 0; i < 8; i += 1) {
      const px = 5 + i * 4.7;
      const py = side * (2 + i * 2.35);
      const length = 10 + (i % 3) * 1.8;
      needles.push(
        '<path d="M' + px + ' ' + py + ' q-7 ' + (side * -length) + ' -13 ' + (side * -(length + 2)) + '"/>',
        '<path d="M' + (px + 1) + ' ' + py + ' q5 ' + (side * length) + ' 12 ' + (side * (length + 1)) + '"/>'
      );
    }
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')">' +
      '<path class="nh-twig" d="M0 0 Q18 ' + (side * 15) + ' 43 ' + (side * 22) + '"/>' +
      '<g class="nh-needles">' + needles.join('') + '</g></g>';
  }

  function createGarlandArtwork() {
    const sprigs = [];
    for (let i = 0; i < 19; i += 1) {
      const x = 30 + i * 63;
      const t = i / 18;
      const y = 35 + Math.sin(t * Math.PI) * 24;
      const scale = 0.78 + (i % 4) * 0.08;
      sprigs.push(createPineSprig(x, y, -28 + (i % 3) * 8, -1, scale));
      sprigs.push(createPineSprig(x + 7, y + 2, 26 - (i % 3) * 7, 1, scale * 0.96));
    }

    const bulbs = [];
    for (let i = 0; i < 17; i += 1) {
      const x = 35 + i * 70;
      const y = 39 + Math.sin((i / 16) * Math.PI * 2.5) * 12;
      bulbs.push('<g class="nh-bulb" style="--bulb-delay:' + ((i % 7) * -0.19) + 's" transform="translate(' + x + ' ' + y + ')">' +
        '<path class="nh-bulb-wire" d="M0 -7 q-3 5 0 8"/><circle r="4.2" cy="5" class="nh-bulb-glow"/>' +
        '<circle r="2.3" cy="5" class="nh-bulb-core"/></g>');
    }

    const ornaments = [
      { x: 135, y: 60, r: 12, c: 'red' },
      { x: 335, y: 75, r: 10, c: 'gold' },
      { x: 590, y: 84, r: 13, c: 'blue' },
      { x: 835, y: 72, r: 11, c: 'red' },
      { x: 1060, y: 51, r: 12, c: 'gold' }
    ].map((o, i) => '<g class="nh-ornament nh-ornament-' + o.c + '" transform="translate(' + o.x + ' ' + o.y + ')">' +
      '<path class="nh-hanger" d="M0 -' + (o.r + 17) + ' Q-3 -' + (o.r + 9) + ' 0 -' + (o.r + 5) + '"/>' +
      '<rect class="nh-cap" x="-4" y="-' + (o.r + 3) + '" width="8" height="5" rx="1.5"/>' +
      '<circle class="nh-ball" r="' + o.r + '"/>' +
      '<ellipse class="nh-ball-shine" cx="-' + (o.r * .34) + '" cy="-' + (o.r * .38) + '" rx="' + (o.r * .22) + '" ry="' + (o.r * .34) + '"/>' +
      '<path class="nh-ball-glint" d="M-' + (o.r * .58) + ' ' + (o.r * .12) + ' Q-' + (o.r * .32) + ' ' + (o.r * .55) + ' 0 ' + (o.r * .62) + '"/>' +
      '</g>').join('');

    return '<svg class="nh-pine-art" viewBox="0 0 1200 110" role="presentation" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="nh-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1e8"/><stop offset=".22" stop-color="#ff7777"/><stop offset=".58" stop-color="#c5162e"/><stop offset="1" stop-color="#650b20"/></linearGradient>' +
      '<linearGradient id="nh-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8c7"/><stop offset=".25" stop-color="#ffe27a"/><stop offset=".62" stop-color="#d99a16"/><stop offset="1" stop-color="#80500a"/></linearGradient>' +
      '<linearGradient id="nh-blue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e4f5ff"/><stop offset=".25" stop-color="#70c9ff"/><stop offset=".62" stop-color="#1765ba"/><stop offset="1" stop-color="#092c68"/></linearGradient>' +
      '</defs>' +
      '<path class="nh-main-branch" d="M18 36 C220 18 360 66 600 61 S980 18 1182 36"/>' +
      '<g class="nh-pine-back">' + sprigs.join('') + '</g>' +
      '<path class="nh-wire" d="M18 35 C75 68 115 8 175 38 S275 69 335 40 S435 8 495 39 S595 69 655 39 S755 8 815 39 S915 68 975 38 S1090 8 1182 36"/>' +
      bulbs.join('') +
      ornaments +
      '<g class="nh-snowflakes"><text x="245" y="22">❄</text><text x="470" y="91">❄</text><text x="735" y="19">❄</text><text x="970" y="91">❄</text></g>' +
      '<path class="nh-star" d="M600 2 l5 12 13 1 -10 8 3 13 -11 -7 -11 7 3 -13 -10 -8 13 -1z"/>' +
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
