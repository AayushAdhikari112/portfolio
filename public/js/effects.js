{
  const all = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const still = window.siteStill;
  const ease = 'cubic-bezier(.2,.8,.2,1)';

  /* light / dark switch, opening as a circle from the button */
  document.getElementById('theme').addEventListener('click', (e) => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const apply = () => {
      root.dataset.theme = dark ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    };
    if (still || !document.startViewTransition) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const size = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${size}px at ${x}px ${y}px)`] },
      { duration: 650, easing: ease, pseudoElement: '::view-transition-new(root)' },
    ));
  });

  if (!still && !window.siteDesktop) {
    /* things rise into place as they scroll into view */
    const styles = {
      rise: [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }],
      wipe: [{ clipPath: 'inset(0 100% 0 0)', translate: '-24px 0' }, { clipPath: 'inset(0 -5% 0 0)', translate: '0 0' }],
      zoom: [{ opacity: 0, scale: '.85' }, { opacity: 1, scale: '1' }],
    };
    const seen = new IntersectionObserver((entries) => {
      entries.filter((en) => en.isIntersecting).forEach((en, i) => {
        seen.unobserve(en.target);
        en.target.classList.remove('pre');
        en.target.animate(styles[en.target.dataset.fx], { duration: 800, delay: i * 90, easing: ease, fill: 'backwards' });
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    const reveal = (selector, fx) => all(selector).forEach((el) => {
      el.dataset.fx = fx;
      el.classList.add('pre');
      seen.observe(el);
    });
    reveal('.band h2', 'wipe');
    reveal('.ab .muted, .head .muted, .post, .mail, .soc', 'rise');
    reveal('.st, .stack span', 'zoom');

    /* scroll: hero drifts, banner speeds up, timeline line draws itself */
    const hero = document.querySelector('.hl');
    const banner = document.getElementById('mq');
    const roles = document.getElementById('roles');
    let last = scrollY, speed = 0;
    const frame = () => {
      const y = scrollY;
      speed += (Math.min(Math.abs(y - last) / 8, 6) - speed) * 0.08;
      last = y;
      const run = banner.getAnimations()[0];
      if (run) run.playbackRate = 1 + speed;
      hero.style.translate = innerWidth > 820 && y < innerHeight ? `0 ${y * 0.18}px` : '';
      hero.style.opacity = innerWidth > 820 ? String(Math.max(0, 1 - y / (innerHeight * 1.1))) : '';
      const box = roles.getBoundingClientRect();
      roles.style.setProperty('--drawn', Math.min(1, Math.max(0, (innerHeight * 0.75 - box.top) / box.height)));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    /* a soft light follows the pointer across project cards */
    all('.card').forEach((card) => card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));

    /* ripple where a button is pressed */
    document.addEventListener('pointerdown', (e) => {
      const button = e.target.closest('.btn, .chip, .cp, .kbd, .top, #theme, .soc a');
      if (!button) return;
      const r = button.getBoundingClientRect();
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.left = `${e.clientX - r.left}px`;
      dot.style.top = `${e.clientY - r.top}px`;
      button.append(dot);
      dot.animate([{ scale: 0, opacity: 0.4 }, { scale: 18, opacity: 0 }], { duration: 650, easing: ease })
        .finished.finally(() => dot.remove());
    });

    /* confetti once a message is sent */
    const form = document.getElementById('form');
    new MutationObserver((_, observer) => {
      if (!form.classList.contains('sent')) return;
      observer.disconnect();
      const r = form.getBoundingClientRect();
      for (let i = 0; i < 90; i++) {
        const bit = document.createElement('i');
        bit.className = 'confetti';
        bit.style.background = ['#d41451', '#080808', '#cdcbca', '#22c55e'][i % 4];
        bit.style.left = `${r.left + r.width / 2}px`;
        bit.style.top = `${r.bottom - 80}px`;
        document.body.append(bit);
        const dx = (Math.random() - 0.5) * 520, up = 160 + Math.random() * 260;
        bit.animate(
          [{ translate: '0 0', rotate: '0deg' }, { translate: `${dx * 0.7}px ${-up}px`, offset: 0.4 }, { translate: `${dx}px 240px`, rotate: `${Math.random() * 900}deg`, opacity: 0 }],
          { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)' },
        ).finished.finally(() => bit.remove());
      }
    }).observe(form, { attributes: true, attributeFilter: ['class'] });
  }
}
