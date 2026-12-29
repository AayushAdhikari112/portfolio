// Daily totals of page views and project opens. No cookies or IP addresses are stored.
const store = require('./store');

const KEEP_DAYS = 90;
const day = (ago = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(Date.now() - ago * 86400000);

function add(change) {
  const days = store.getVisits();
  const today = (days[day()] ??= { views: 0, projects: {} });
  change(today);
  const oldest = day(KEEP_DAYS - 1);
  for (const key of Object.keys(days)) if (key < oldest) delete days[key];
  store.saveVisits(days);
}

module.exports = {
  view: () => add((today) => { today.views += 1; }),
  project: (title) => add((today) => {
    const opens = Object.hasOwn(today.projects, title) ? today.projects[title] : 0;
    today.projects[title] = opens + 1;
  }),
  summary(length = 14) {
    const days = store.getVisits();
    const recent = Array.from({ length }, (_, i) => day(length - 1 - i));
    const opens = new Map();
    for (const date of recent) {
      for (const [title, count] of Object.entries(days[date]?.projects || {})) {
        opens.set(title, (opens.get(title) || 0) + count);
      }
    }
    return {
      days: recent.map((date) => ({ date, views: days[date]?.views || 0 })),
      projects: [...opens].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([title, count]) => ({ title, count })),
    };
  },
};
