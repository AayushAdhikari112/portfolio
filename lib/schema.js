// The one description of editable content. The admin forms are built from it,
// and the server validates saves against it.
const text = (key, label, max = 200) => ({ key, label, type: 'text', max });
const area = (key, label, max = 4000) => ({ key, label, type: 'textarea', max });
const url = (key, label) => ({ key, label, type: 'url', max: 500 });
const file = (key, label, accept) => ({ key, label, type: 'file', accept, max: 500 });

const IMAGES = 'image/png,image/jpeg,image/webp,image/gif';

module.exports = {
  profile: {
    label: 'Profile',
    fields: [
      text('name', 'Name'),
      text('title', 'Badge above your name'),
      text('roleWords', 'Typed words after "I build" (comma separated)', 400),
      area('intro', 'Introduction', 1000),
      text('lookingFor', 'What you are looking for (shown under the introduction)', 200),
      text('monogram', 'Particle letters', 3),
      text('location', 'Location'),
      text('coordinates', 'Coordinates'),
      file('photo', 'Photo', IMAGES),
      file('shareImage', 'Link preview image (1200 x 630)', IMAGES),
      file('resume', 'Résumé (PDF)', 'application/pdf'),
      text('marquee', 'Scrolling banner (comma separated)', 600),
      text('aboutHeading', 'About heading'),
      area('about', 'About you'),
      area('statement', 'Large statement', 1000),
      text('tools', 'Tool chips (comma separated)', 600),
      text('contactHeading', 'Contact heading'),
      text('contactText', 'Contact text', 400),
      text('email', 'Public email'),
      url('github', 'GitHub URL'),
      url('linkedin', 'LinkedIn URL'),
      url('upwork', 'Upwork URL'),
      url('website', 'Website URL'),
    ],
  },
  stats: {
    label: 'Numbers',
    list: true,
    fields: [text('value', 'Number', 6), text('label', 'Label', 60)],
  },
  projects: {
    label: 'Projects',
    list: true,
    fields: [
      text('title', 'Title'),
      text('category', 'Category (used by the filter)', 40),
      text('date', 'Date', 40),
      text('language', 'Main language', 60),
      area('description', 'Description', 1000),
      text('tags', 'Tags (comma separated)'),
      area('problem', 'Case study: the problem (optional)', 800),
      area('role', 'Case study: your part', 800),
      area('decision', 'Case study: a hard bug or decision', 1000),
      area('change', 'Case study: what you would change', 800),
      file('image', 'Image (optional, replaces the drawn cover)', IMAGES),
      url('link', 'Live URL'),
      url('repo', 'Code URL'),
    ],
  },
  services: {
    label: 'Services',
    list: true,
    fields: [
      text('title', 'Service', 60),
      area('description', 'What the client gets', 300),
      text('tags', 'Tags (comma separated)'),
    ],
  },
  experience: {
    label: 'Experience',
    list: true,
    fields: [
      text('role', 'Role'),
      text('company', 'Company'),
      text('period', 'Period', 80),
      area('description', 'What you did (one point per line)', 1500),
      text('tags', 'Tags (comma separated)'),
    ],
  },
  education: {
    label: 'Education',
    list: true,
    fields: [
      text('degree', 'Degree or course'),
      text('school', 'School'),
      text('period', 'Period', 80),
      area('description', 'Notes (one point per line)', 1000),
      text('tags', 'Tags (comma separated)'),
    ],
  },
  skills: {
    label: 'Skills',
    list: true,
    fields: [text('name', 'Skill', 60), text('category', 'Group', 40), text('description', 'Short note', 200)],
  },
  process: {
    label: 'Process',
    list: true,
    fields: [text('title', 'Stage', 40), area('description', 'What happens', 300)],
  },
};
