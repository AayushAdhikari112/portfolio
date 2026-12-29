const $ = (id) => document.getElementById(id);
let schema, content, current = 'overview';
let dirty = false;
let messageCount = 0;
let openItems = new WeakSet();

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Build elements with textContent only, so stored text is never run as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const ICONS = {
  overview: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z',
  profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-5 7-5s6 1 7 5',
  stats: 'M5 20V11M12 20V4M19 20v-6',
  projects: 'M3 7h6l2 2h10v10H3z',
  services: 'M14 6a4 4 0 00-5 5l-5 6 3 3 6-5a4 4 0 005-5l-3 3-3-3z',
  experience: 'M4 8h16v11H4zM9 8V5h6v3',
  education: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  skills: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z',
  process: 'M6 4v16M6 6h12l-3 3 3 3H6',
  messages: 'M4 6h16v12H4zM4 7l8 6 8-6',
  eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 14.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  chevron: 'M9 6l6 6-6 6',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 13l4 4L19 7',
  upload: 'M12 16V5M7 10l5-5 5 5M5 19h14',
  reply: 'M10 8L5 12l5 4M5 12h9a5 5 0 015 5v1',
  out: 'M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5',
  exit: 'M10 5H5v14h5M15 8l4 4-4 4M19 12H9',
};

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', ICONS[name] || ICONS.stats);
  svg.append(path);
  return svg;
}

const button = (label, iconName, onclick, className = '') =>
  el('button', { type: 'button', className: `btn ${className}`, onclick }, icon(iconName), label);

function iconButton(label, iconName, onclick, className = '') {
  const node = el('button', { type: 'button', className: `btn icon ${className}`, title: label, onclick }, icon(iconName));
  node.setAttribute('aria-label', label);
  return node;
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'X-Requested-With': 'admin', ...options.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && url !== '/api/login') showLogin();
  if (!res.ok) throw new Error(body.error || 'Request failed.');
  return body;
}

const json = (method, data) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

let toastTimer;
function notify(message, bad = false) {
  const toast = $('notice');
  clearTimeout(toastTimer);
  if (!message) return toast.classList.remove('show');
  toast.textContent = message;
  toast.classList.toggle('bad', bad);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), bad ? 7000 : 3500);
}
const fail = (err) => notify(err.message, true);

function showLogin() {
  $('panel').hidden = true;
  $('login').hidden = false;
}

async function load() {
  try {
    ({ schema, content } = await api('/api/admin/content'));
  } catch {
    return showLogin();
  }
  openItems = new WeakSet();
  $('login').hidden = true;
  $('panel').hidden = false;
  $('mark').textContent = [...String(content.profile.name || 'A')][0];
  api('/api/admin/messages').then((list) => { messageCount = list.length; drawTabs(); }).catch(() => {});
  open(current);
}

function drawTabs() {
  const tabs = [['overview', 'Overview'], ...Object.entries(schema).map(([k, s]) => [k, s.label]), ['messages', 'Messages']];
  $('tabs').replaceChildren(...tabs.map(([k, label]) => {
    const node = el('button', { type: 'button', onclick: () => open(k) }, icon(k), label);
    node.setAttribute('aria-current', k === current);
    if (k === 'messages' && messageCount) node.append(el('span', { className: 'count', textContent: messageCount }));
    return node;
  }));
}

// Play the entrance animation when a screen is opened, not on every small redraw.
function enter() {
  const view = $('view');
  view.classList.remove('enter');
  void view.offsetWidth;
  view.classList.add('enter');
}

function heading(title, subtitle) {
  $('heading').textContent = title;
  $('subheading').textContent = subtitle;
}

// On phones the sidebar slides over the page.
function setMenu(show) {
  $('panel').classList.toggle('nav-open', show);
  $('menu').setAttribute('aria-expanded', show);
}
$('menu').onclick = () => setMenu(true);
$('backdrop').onclick = () => setMenu(false);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });

function open(key) {
  setMenu(false);
  if (dirty && key !== current && !confirm('Discard unsaved changes?')) return;
  if (dirty && key !== current) {
    dirty = false;
    current = key;
    return load();
  }
  current = key;
  notify('');
  drawTabs();
  window.scrollTo(0, 0);
  if (key === 'overview') showOverview();
  else if (key === 'messages') showMessages();
  else {
    heading(schema[key].label, schema[key].list ? 'Open an entry to edit it, then save your changes.' : 'These details appear across your site.');
    showSection(key);
    enter();
  }
}

function markDirty() {
  dirty = true;
  const bar = document.querySelector('.savebar');
  if (!bar) return;
  bar.classList.add('dirty');
  bar.querySelector('.label').textContent = 'Unsaved changes';
}

function field(def, item) {
  const isArea = def.type === 'textarea';
  const input = el(isArea ? 'textarea' : 'input', { value: item[def.key] || '', maxLength: def.max });
  if (isArea) input.rows = 4;
  input.oninput = () => { item[def.key] = input.value; markDirty(); };
  const label = el('label', {}, def.label, input);
  if (def.type !== 'file') {
    if (isArea) label.className = 'wide';
    return label;
  }

  label.className = 'wide';
  input.placeholder = 'Upload a file or paste a URL';
  const picker = el('input', { type: 'file', accept: def.accept });
  const thumb = el('img', { alt: '' });
  const showThumb = () => {
    const isImage = /\.(png|jpe?g|webp|gif)$/i.test(input.value);
    thumb.hidden = !isImage;
    if (isImage) thumb.src = input.value;
  };
  input.addEventListener('input', showThumb);

  const send = async (file) => {
    if (!file) return;
    notify('Uploading…');
    try {
      const { url } = await api('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      input.value = url;
      input.dispatchEvent(new Event('input'));
      notify('Uploaded. Press Save to keep it.');
    } catch (err) {
      fail(err);
    }
  };
  picker.onchange = () => send(picker.files[0]);

  const zone = el('div', { className: 'upload' }, thumb, button('Choose file', 'upload', () => picker.click()), picker, el('span', { className: 'muted', textContent: 'or drop it here' }));
  zone.ondragover = (event) => { event.preventDefault(); zone.classList.add('over'); };
  zone.ondragleave = () => zone.classList.remove('over');
  zone.ondrop = (event) => {
    event.preventDefault();
    zone.classList.remove('over');
    send(event.dataTransfer.files[0]);
  };
  showThumb();
  return el('div', { className: 'wide' }, label, zone);
}

const titleOf = (item, fields) => fields.map((f) => item[f.key]).find(Boolean) || 'New entry';

function showSection(key) {
  const { fields, list } = schema[key];
  const items = list ? content[key] : [content[key]];
  const fieldsFor = (item) => el('div', { className: 'fields' }, ...fields.map((f) => field(f, item)));

  const redraw = () => {
    const y = window.scrollY;
    $('view').classList.remove('enter');
    showSection(key);
    window.scrollTo(0, y);
  };
  const change = () => { markDirty(); redraw(); };
  const move = (from, to) => {
    items.splice(to, 0, ...items.splice(from, 1));
    change();
  };

  const form = el('form', { className: 'stack' });

  items.forEach((item, index) => {
    if (!list) return form.append(el('div', { className: 'panel' }, fieldsFor(item)));

    const name = el('strong', { textContent: titleOf(item, fields) });
    const image = typeof item.image === 'string' && item.image;
    const thumb = image
      ? el('img', { className: 'thumb', src: image, alt: '' })
      : el('span', { className: 'thumb', textContent: index + 1 });

    const up = iconButton('Move up', 'up', () => move(index, index - 1));
    const down = iconButton('Move down', 'down', () => move(index, index + 1));
    up.disabled = index === 0;
    down.disabled = index === items.length - 1;
    const remove = button('Remove', 'trash', () => {
      items.splice(index, 1);
      change();
    }, 'danger');

    const card = el('details', { className: 'panel entry', open: openItems.has(item) },
      el('summary', {}, thumb, name, icon('chevron')),
      el('div', { className: 'body' }, fieldsFor(item), el('div', { className: 'tools' }, up, down, remove)),
    );
    card.style.setProperty('--i', Math.min(index, 8));
    card.ontoggle = () => openItems[card.open ? 'add' : 'delete'](item);
    card.addEventListener('input', () => { name.textContent = titleOf(item, fields); });
    form.append(card);
  });

  if (list && !items.length) form.append(el('div', { className: 'panel empty', textContent: 'Nothing here yet. Add your first entry.' }));

  const bar = el('div', { className: `savebar${dirty ? ' dirty' : ''}` },
    el('span', { className: 'state' }, el('span', { className: 'dot' }), el('span', { className: 'label', textContent: dirty ? 'Unsaved changes' : 'Everything is saved' })),
  );
  if (list) {
    bar.append(button('Add new', 'plus', () => {
      const item = {};
      items.push(item);
      openItems.add(item);
      markDirty();
      redraw();
      document.querySelector('.entry:last-of-type input')?.focus();
    }));
  }
  const save = el('button', { type: 'submit', className: 'btn primary' }, icon('check'), 'Save changes');
  bar.append(save);
  form.append(bar);

  form.onsubmit = async (event) => {
    event.preventDefault();
    save.disabled = true;
    const wasOpen = items.map((item) => openItems.has(item));
    try {
      const { data } = await api(`/api/admin/content/${key}`, json('PUT', { data: list ? items : items[0] }));
      content[key] = data;
      if (list) data.forEach((item, i) => wasOpen[i] && openItems.add(item));
      dirty = false;
      redraw();
      notify('Saved. The site is updated.');
    } catch (err) {
      save.disabled = false;
      fail(err);
    }
  };

  $('view').replaceChildren(form);
}

function countUp(node, value) {
  if (calm() || !value) return void (node.textContent = value);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 900);
    node.textContent = Math.round(value * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  node.textContent = 0;
  requestAnimationFrame(step);
}

function tile(iconName, value, label) {
  const number = el('b');
  countUp(number, value);
  return el('div', { className: 'tile' }, el('span', {}, icon(iconName)), el('div', {}, number, el('small', { textContent: label })));
}

const person = (m, ...more) => el('div', { className: 'person' },
  el('div', { className: 'avatar', textContent: [...m.name.trim()][0] || '?' }),
  el('div', {}, el('strong', { textContent: m.name }), ...more),
);

async function showOverview() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  heading(`${greeting}, ${String(content.profile.name).split(' ')[0]}`, 'Here is how your portfolio is doing.');
  $('view').replaceChildren();
  let data;
  try {
    data = await api('/api/admin/overview');
  } catch (err) {
    return fail(err);
  }
  if (current !== 'overview') return;

  messageCount = data.messages;
  drawTabs();
  const total = data.days.reduce((sum, d) => sum + d.views, 0);
  const today = data.days.at(-1).views;
  const peak = Math.max(0, ...data.days.map((d) => d.views));
  const short = (date) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  // One series, so no legend: the heading names it. Values show on hover, focus and in the table.
  const rest = `Highest day: ${peak} ${peak === 1 ? 'view' : 'views'}`;
  const readout = el('p', { className: 'muted', textContent: rest });
  const bars = el('div', { className: 'bars' }, ...data.days.map((d, n) => {
    const label = `${short(d.date)}: ${d.views} ${d.views === 1 ? 'view' : 'views'}`;
    const bar = el('i');
    bar.style.height = `${(d.views / Math.max(1, peak)) * 100}%`;
    bar.style.setProperty('--n', n);
    const column = el('div', { className: 'column', tabIndex: 0 }, bar);
    column.setAttribute('aria-label', label);
    column.onpointerenter = column.onfocus = () => { readout.textContent = label; };
    column.onpointerleave = column.onblur = () => { readout.textContent = rest; };
    return column;
  }));

  const table = el('table', {},
    el('thead', {}, el('tr', {}, el('th', { textContent: 'Day' }), el('th', { textContent: 'Views' }))),
    el('tbody', {}, ...data.days.map((d) => el('tr', {}, el('td', { textContent: short(d.date) }), el('td', { textContent: d.views })))),
  );

  const most = Math.max(1, ...data.projects.map((p) => p.count));
  const opened = data.projects.map((p) => {
    const bar = el('i');
    bar.style.width = `${(p.count / most) * 100}%`;
    return el('div', { className: 'meter' }, el('div', {}, el('span', { textContent: p.title }), el('span', { textContent: p.count })), bar);
  });

  const tiles = el('div', { className: 'tiles' },
    tile('eye', today, 'Views today'),
    tile('stats', total, 'Views in 14 days'),
    tile('messages', data.messages, 'Messages in your inbox'),
    tile('projects', content.projects.length, 'Projects on your site'),
  );
  const chart = el('section', { className: 'panel' },
    el('h2', { textContent: 'Page views, last 14 days' }),
    readout,
    bars,
    el('div', { className: 'axis' }, el('span', { textContent: short(data.days[0].date) }), el('span', { textContent: 'Today' })),
    el('details', { className: 'table' }, el('summary', { textContent: 'Show as a table' }), table),
  );
  const split = el('div', { className: 'split' },
    el('section', { className: 'panel' },
      el('h2', { textContent: 'Most opened projects' }),
      ...(opened.length ? opened : [el('p', { className: 'muted', textContent: 'No project has been opened yet.' })]),
    ),
    el('section', { className: 'panel' },
      el('h2', { textContent: 'Latest messages' }),
      ...(data.latest.length
        ? data.latest.map((m) => person(m, el('p', { className: 'muted', textContent: m.message.slice(0, 100) })))
        : [el('p', { className: 'muted', textContent: 'No messages yet.' })]),
      el('div', { className: 'tools' }, button('Open messages', 'messages', () => open('messages'))),
    ),
  );
  const notes = el('div', {},
    el('p', { className: 'status-line' }, el('span', { className: `dot${data.emailAlerts ? ' on' : ''}` }),
      data.emailAlerts ? 'Email alerts for new messages are on.' : 'Email alerts are off. Add your SMTP settings to .env to get new messages by email.'),
    el('p', { className: 'muted', textContent: 'Views count page loads, not individual people. Your own visits while logged in are not counted.' }),
  );

  [tiles, chart, split, notes].forEach((node, i) => node.style.setProperty('--i', i));
  $('view').replaceChildren(tiles, chart, split, notes);
  enter();
}

async function showMessages() {
  heading('Messages', 'Everything sent through your contact form.');
  $('view').replaceChildren();
  let messages;
  try {
    messages = await api('/api/admin/messages');
  } catch (err) {
    return fail(err);
  }
  if (current !== 'messages') return;
  messageCount = messages.length;
  drawTabs();
  if (!messages.length) {
    $('view').replaceChildren(el('div', { className: 'panel empty' }, icon('messages'), el('p', { textContent: 'No messages yet.' })));
    return enter();
  }
  $('view').replaceChildren(...messages.map((m, i) => {
    const remove = button('Delete', 'trash', async () => {
      if (!confirm('Delete this message permanently?')) return;
      try {
        await api(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
        showMessages();
      } catch (err) {
        fail(err);
      }
    }, 'danger');
    const reply = el('a', { className: 'btn', href: `mailto:${encodeURIComponent(m.email).replace('%40', '@')}` }, icon('reply'), 'Reply by email');
    const card = el('article', { className: 'panel' },
      person(m, el('p', { className: 'muted', textContent: `${m.email}, ${new Date(m.date).toLocaleString()}` })),
      el('p', { className: 'prose', textContent: m.message }),
      el('div', { className: 'tools' }, reply, remove),
    );
    card.style.setProperty('--i', Math.min(i, 8));
    return card;
  }));
  enter();
}

$('login-form').onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  const error = form.querySelector('.error');
  try {
    await api('/api/login', json('POST', Object.fromEntries(new FormData(form))));
    form.reset();
    error.textContent = '';
    load();
  } catch (err) {
    error.textContent = err.message;
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
  }
};

$('peek').onclick = () => {
  const input = $('login-form').password;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  $('peek').textContent = show ? 'Hide' : 'Show';
  $('peek').setAttribute('aria-pressed', show);
};

document.querySelector('.side-foot a').prepend(icon('out'));
$('logout').prepend(icon('exit'));
$('logout').onclick = async () => {
  await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
  location.reload();
};

window.addEventListener('beforeunload', (event) => { if (dirty) event.preventDefault(); });

load();
