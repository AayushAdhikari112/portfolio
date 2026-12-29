// Runs in <head>, before the page paints: restores the theme and skips a repeat intro.
// Animations play unless the visitor switches them off in the Themes menu.
let motion = 'on';
try {
  motion = localStorage.getItem('motion') || 'on';
} catch {
  // Storage can be blocked; animations stay on.
}
window.siteStill = motion === 'off';
window.siteDesktop = false;
document.documentElement.dataset.motion = motion;
try {
  const theme = localStorage.getItem('theme');
  document.documentElement.dataset.theme = theme || 'dark';
  const skin = localStorage.getItem('skin');
  if (skin) document.documentElement.dataset.skin = skin;
  if (sessionStorage.getItem('intro')) document.documentElement.classList.add('seen');
  sessionStorage.setItem('intro', '1');
} catch {
  // Storage can be blocked; the page still works.
}
