// Effects tied to the scroll position. Skipped when animations are off.
(() => {
  if (window.siteStill || window.siteDesktop) return;
  const all = (s) => [...document.querySelectorAll(s)];
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const ease = 'cubic-bezier(.2,.8,.2,1)';

  /* blocks slide in from alternating sides, following the scroll in both directions */
  const sliders = all('.card, .svcs > li, #roles > *, #bars > *, .stats > div, #form');
  /* the large statement lights up word by word */
  const statement = document.querySelector('.ab .big');
  let words = [];
  if (statement) {
    const text = statement.textContent.trim();
    statement.setAttribute('aria-label', text);
    words = text.split(/\s+/).map((word) => Object.assign(document.createElement('span'), { textContent: word, ariaHidden: 'true' }));
    statement.replaceChildren(...words.flatMap((span) => [span, ' ']));
  }

  /* a line grows under each section heading */
  const headings = all('.band h2').map((heading) => {
    const line = Object.assign(document.createElement('i'), { className: 'grow-line', ariaHidden: 'true' });
    heading.after(line);
    return { heading, line };
  });

  const footer = document.querySelector('footer .big');
  const frame = () => {
    requestAnimationFrame(frame);
    const h = innerHeight;

    // Read every position first, then write, so the browser lays out only once.
    const reach = Math.min(220, innerWidth * 0.3);
    const tops = sliders.map((el) => el.getBoundingClientRect().top);
    sliders.forEach((el, i) => {
      const left = 1 - clamp((h - tops[i]) / (h * 0.38));
      const eased = left * left;
      const side = i % 2 ? 1 : -1;
      el.style.translate = eased ? `${(side * eased * reach).toFixed(1)}px 0` : '';
      el.style.rotate = eased ? `${(side * eased * 5).toFixed(2)}deg` : '';
      el.style.opacity = eased ? (1 - eased * 0.9).toFixed(3) : '';
    });
    /* section headings drift sideways as they pass */
    for (const { heading } of headings) {
      const offset = clamp((heading.getBoundingClientRect().top - h * 0.3) / (h * 0.7));
      heading.style.translate = offset ? `${(offset * -60).toFixed(1)}px 0` : '';
    }

    if (statement) {
      const lit = clamp((h * 0.85 - statement.getBoundingClientRect().top) / (h * 0.45)) * words.length;
      words.forEach((word, i) => { word.style.opacity = String(0.18 + 0.82 * clamp(lit - i)); });
    }
    for (const { heading, line } of headings) {
      line.style.scale = `${clamp((h * 0.92 - heading.getBoundingClientRect().top) / (h * 0.4))} 1`;
    }
    /* project pictures drift inside their frames */
    for (const art of all('.card .cov > *')) {
      const box = art.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > h) continue;
      const offset = (box.top + box.height / 2 - h / 2) / h;
      art.style.translate = `0 ${(-offset * 18).toFixed(1)}px`;
      art.style.scale = '1.1';
    }
    if (footer) {
      footer.style.translate = `${(1 - clamp((h - footer.getBoundingClientRect().top) / (h * 0.5))) * 45}vw 0`;
    }
  };
  frame();
})();
