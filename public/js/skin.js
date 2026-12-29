// Optional hero themes, chosen from the #skin menu. All artwork is original.
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('skin');
  const menu = document.getElementById('skin-menu');
  if (!toggle || !menu) return;
  const NS = 'http://www.w3.org/2000/svg';
  let layer = null;
  let current = null;

  const motion = document.getElementById('motion');
  motion.textContent = `Animations: ${window.siteStill ? 'off' : 'on'}`;


  const rand = (min, max) => min + Math.random() * (max - min);
  const draw = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent?.append(node);
    return node;
  };
  const div = (className, parent = layer) => {
    const node = document.createElement('div');
    node.className = className;
    parent.append(node);
    return node;
  };
  // Animations use element.animate(): the visitor asked for them by choosing a theme.
  const forever = (node, frames, duration, extra) => node.animate(frames, { duration, iterations: Infinity, ...extra });

  // A line that draws itself.
  function trace(svg, d, ms, delay = 0) {
    const path = draw('path', { d, pathLength: 1 }, svg);
    path.style.strokeDasharray = 1;
    path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, delay, fill: 'backwards', easing: 'ease-out' });
    return path;
  }

  // A short-lived full-screen drawing for click effects.
  function burst(ms) {
    const svg = draw('svg', { class: 'burst' }, layer);
    svg.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => svg.remove();
    return svg;
  }

  // Jagged line between two points.
  function bolt(x1, y1, x2, y2, jitter = 28, steps = 9) {
    let d = `M${x1} ${y1}`;
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      d += `L${x1 + (x2 - x1) * t + rand(-jitter, jitter)} ${y1 + (y2 - y1) * t + rand(-jitter / 2, jitter / 2)}`;
    }
    return `${d}L${x2} ${y2}`;
  }

  // Spokes from (cx, cy) across an arc, joined by sagging threads.
  function webPath(cx, cy, radius, from, to, spokes, rings) {
    const at = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    const angles = Array.from({ length: spokes }, (_, i) => from + ((to - from) * i) / (spokes - 1));
    let d = angles.map((a) => `M${at(a, 0)}L${at(a, radius)}`).join('');
    for (let ring = 1; ring <= rings; ring += 1) {
      const r = (radius * ring) / (rings + 0.4);
      d += `M${at(angles[0], r)}`;
      for (let i = 1; i < angles.length; i += 1) d += `Q${at((angles[i - 1] + angles[i]) / 2, r * 0.82)} ${at(angles[i], r)}`;
    }
    return d;
  }

  const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const polygon = (cx, cy, r, sides, turn = 0) => `${Array.from({ length: sides }, (_, i) => {
    const a = turn + (i * 2 * Math.PI) / sides;
    return `${i ? 'L' : 'M'}${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`;
  }).join('')}Z`;

  // A small hooded sorcerer who floats down, bobs and charges an orb.
  function sorcerer() {
    const box = div('mage');
    const svg = draw('svg', { viewBox: '0 0 100 130' }, box);
    const part = (tag, cls, attrs) => draw(tag, { class: cls, ...attrs }, svg);
    const cape = part('path', 'cape', { d: 'M50 40C28 46 20 80 12 112L30 103L40 117L50 105L60 117L70 103L88 112C80 80 72 46 50 40Z' });
    part('path', 'robe', { d: 'M50 52L32 108L68 108Z' });
    part('path', 'trim', { d: 'M50 56V104M38 90H62' });
    part('path', 'hood', { d: 'M50 4C30 14 24 34 28 54Q50 66 72 54C76 34 70 14 50 4Z' });
    part('ellipse', 'face', { cx: 50, cy: 39, rx: 15, ry: 17 });
    const eyes = part('path', 'eyes', { d: 'M39 36l8 3M61 36l-8 3' });
    part('path', 'staff', { d: 'M84 50L78 118' });
    part('path', 'trim', { d: 'M72 68L81 72' });
    const orb = part('circle', 'orb', { cx: 85, cy: 42, r: 8 });
    forever(cape, [{ transform: 'skewX(-4deg)' }, { transform: 'skewX(4deg)' }], 1600, { direction: 'alternate', easing: 'ease-in-out' });
    forever(eyes, [{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0.1, offset: 0.93 }, { opacity: 1 }], 3600);
    forever(orb, [{ transform: 'scale(.75)', opacity: 0.7 }, { transform: 'scale(1.2)', opacity: 1 }], 900, { direction: 'alternate' });
    box.animate([{ translate: '0 -260px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 1400, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    forever(svg, [{ translate: '0 -7px', rotate: '-3deg' }, { translate: '0 9px', rotate: '3deg' }], 2200, { direction: 'alternate', easing: 'ease-in-out' });
  }

  // Each theme: something that runs all the time, and something that happens on click.
  const themes = {
    web: {
      start() {
        for (const [side, delay] of [['left', 0], ['right', 250]]) {
          const svg = draw('svg', { viewBox: '0 0 300 300', class: `web-corner ${side}` }, layer);
          trace(svg, webPath(0, 0, 290, 0, Math.PI / 2, 6, 6), 1600, delay);
        }
        const box = div('web-spider');
        const svg = draw('svg', { viewBox: '0 0 60 60' }, box);
        for (const d of ['M24 26L10 16L4 24', 'M23 31L8 28L2 39', 'M24 36L12 40L9 52', 'M27 40L22 50L24 58',
          'M36 26L50 16L56 24', 'M37 31L52 28L58 39', 'M36 36L48 40L51 52', 'M33 40L38 50L36 58']) draw('path', { d }, svg);
        draw('ellipse', { cx: 30, cy: 37, rx: 9, ry: 11 }, svg);
        draw('circle', { cx: 30, cy: 23, r: 7 }, svg);
        box.animate([{ translate: '0 -240px' }, { translate: '0 0' }], { duration: 1500, easing: 'cubic-bezier(.3,1.4,.5,1)' });
        forever(box, [{ rotate: '-7deg' }, { rotate: '7deg' }], 2400, { direction: 'alternate', easing: 'ease-in-out' });
      },
      click(x, y) {
        const svg = burst(1100);
        trace(svg, `M${x < innerWidth / 2 ? 0 : innerWidth} 0L${x} ${y}`, 220);
        trace(svg, webPath(x, y, 46, 0, Math.PI * 2, 9, 3), 320, 180);
      },
    },

    thunder: {
      start() {
        for (let i = 0; i < 3; i += 1) {
          const cloud = div('cloud');
          cloud.style.left = `${i * 36 - 6}%`;
          forever(cloud, [{ translate: '-30px 0' }, { translate: '40px 6px' }], 9000 + i * 2000, { direction: 'alternate', easing: 'ease-in-out' });
        }
        for (let i = 0; i < 40; i += 1) {
          const drop = div('drop');
          drop.style.left = `${rand(0, 100)}%`;
          forever(drop, [{ translate: '0 -10vh' }, { translate: '-6vh 110vh' }], rand(700, 1300), { delay: -rand(0, 1300) });
        }
        const flash = div('flash');
        forever(flash, [{ opacity: 0 }, { opacity: 0, offset: 0.93 }, { opacity: 0.35, offset: 0.945 }, { opacity: 0, offset: 0.96 }, { opacity: 0.2, offset: 0.975 }, { opacity: 0 }], 6000);
        const svg = burst(1400);
        trace(svg, bolt(innerWidth * 0.8, 0, innerWidth * 0.68, innerHeight * 0.55), 260);
      },
      click(x, y) {
        const svg = burst(700);
        trace(svg, bolt(x + rand(-90, 90), 0, x, y), 160);
        trace(svg, bolt(x, y, x - 60, y + 50, 12, 5), 120, 140);
        trace(svg, bolt(x, y, x + 55, y + 40, 12, 5), 120, 140);
      },
    },

    sorcery: {
      start() {
        sorcerer();
        for (const [side, speed] of [['left', 26000], ['right', 18000]]) {
          const svg = draw('svg', { viewBox: '-100 -100 200 200', class: `rune ${side}` }, layer);
          for (const d of [circle(0, 0, 94), circle(0, 0, 76), circle(0, 0, 34), polygon(0, 0, 76, 3, -Math.PI / 2),
            polygon(0, 0, 76, 3, Math.PI / 2), polygon(0, 0, 34, 4)]) trace(svg, d, 1800);
          forever(svg, [{ rotate: '0deg' }, { rotate: side === 'left' ? '360deg' : '-360deg' }], speed);
        }
        for (let i = 0; i < 26; i += 1) {
          const spark = div('ember');
          spark.style.left = `${rand(0, 100)}%`;
          forever(spark, [{ translate: '0 0', opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { translate: `${rand(-60, 60)}px -75vh`, opacity: 0 }], rand(4000, 8000), { delay: -rand(0, 8000) });
        }
      },
      click(x, y) {
        const svg = burst(1100);
        trace(svg, circle(x, y, 52), 350);
        trace(svg, polygon(x, y, 52, 3, -Math.PI / 2), 350, 150);
        trace(svg, polygon(x, y, 52, 3, Math.PI / 2), 350, 300);
      },
    },

    tech: {
      start() {
        const svg = draw('svg', { viewBox: '-100 -100 200 200', class: 'hud' }, layer);
        const spins = [[92, '6 10', 20000, 1], [72, '90 30', 9000, -1], [50, '2 6', 6000, 1]];
        for (const [r, dash, speed, way] of spins) {
          const ring = draw('circle', { r, 'stroke-dasharray': dash }, svg);
          forever(ring, [{ rotate: '0deg' }, { rotate: `${360 * way}deg` }], speed);
        }
        forever(draw('circle', { r: 20, class: 'core' }, svg), [{ opacity: 0.35 }, { opacity: 1 }], 900, { direction: 'alternate' });
        forever(div('scan'), [{ translate: '0 -5vh' }, { translate: '0 105vh' }], 5000);
      },
      click(x, y) {
        const svg = burst(900);
        trace(svg, circle(x, y, 38), 300);
        trace(svg, circle(x, y, 8), 200);
        trace(svg, `M${x - 62} ${y}h34M${x + 28} ${y}h34M${x} ${y - 62}v34M${x} ${y + 28}v34`, 300, 100);
        trace(svg, `M${x + 27} ${y - 27}l30 -30h60`, 300, 250);
      },
    },

    smash: {
      start() {
        const svg = draw('svg', { viewBox: '0 0 300 300', class: 'crack' }, layer);
        for (let i = 0; i < 7; i += 1) {
          const a = (i / 6) * (Math.PI / 2);
          trace(svg, bolt(300, 300, 300 - Math.cos(a) * rand(160, 280), 300 - Math.sin(a) * rand(160, 280), 12, 7), 500, 700);
        }
        for (let i = 0; i < 14; i += 1) {
          const rock = div('rock');
          rock.style.left = `${rand(0, 100)}%`;
          rock.style.width = rock.style.height = `${rand(8, 22)}px`;
          forever(rock, [{ translate: '0 0', rotate: '0deg' }, { translate: `0 -${rand(20, 120)}px`, rotate: '180deg' }], rand(2500, 4500), { direction: 'alternate', easing: 'ease-in-out', delay: -rand(0, 4000) });
        }
      },
      click(x, y) {
        const svg = burst(1200);
        for (let i = 0; i < 9; i += 1) {
          const a = (i / 9) * Math.PI * 2 + rand(-0.2, 0.2);
          const r = rand(55, 130);
          trace(svg, bolt(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 9, 5), 180);
        }
        trace(svg, polygon(x, y, 34, 9), 200, 80);
        document.querySelector('main, #hero')?.animate([{ translate: '0' }, { translate: '-7px 3px' }, { translate: '6px -3px' }, { translate: '-3px 1px' }, { translate: '0' }], 260);
      },
    },
  };

  const onClick = (event) => {
    if (!current || event.target.closest('#skin, #skin-menu, input, textarea, dialog')) return;
    themes[current].click(event.clientX, event.clientY);
  };
  addEventListener('click', onClick);

  function apply(name) {
    layer?.remove();
    layer = null;
    current = Object.hasOwn(themes, name) ? name : null;
    if (!current) {
      delete root.dataset.skin;
    } else {
      root.dataset.skin = current;
      layer = document.createElement('div');
      layer.id = 'webs';
      layer.setAttribute('aria-hidden', 'true');
      document.body.append(layer);
      themes[current].start();
    }
    for (const item of menu.querySelectorAll('button[data-skin]')) item.setAttribute('aria-pressed', item.dataset.skin === (current || ''));
  }

  // A circle of the new colour opens out from the button while the theme changes.
  function wipe(name) {
    const box = toggle.getBoundingClientRect();
    const at = (r) => `circle(${r} at ${box.x + box.width / 2}px ${box.y + box.height / 2}px)`;
    const sheet = div(`web-wipe to-${name || 'default'}`, document.body);
    sheet.animate([{ clipPath: at('0px') }, { clipPath: at('150vmax') }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
      apply(name);
      sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }).onfinish = () => sheet.remove();
    };
  }

  function openMenu(show) {
    menu.hidden = !show;
    toggle.setAttribute('aria-expanded', show);
  }
  toggle.addEventListener('click', () => openMenu(menu.hidden));
  menu.addEventListener('click', (event) => {
    const item = event.target.closest('button');
    if (!item) return;
    openMenu(false);
    toggle.focus();
    if (item === motion) {
      try { localStorage.setItem('motion', window.siteStill ? 'on' : 'off'); } catch {}
      location.reload();
      return;
    }
    const name = item.dataset.skin;    try { localStorage.setItem('skin', name); } catch {}
    wipe(name);
  });
  addEventListener('click', (event) => { if (!event.target.closest('#skin, #skin-menu')) openMenu(false); });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) { openMenu(false); toggle.focus(); }
  });

  apply(root.dataset.skin || '');
})();
