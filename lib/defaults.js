// Starting content, taken from the portfolio design. Change it from /admin.
const GH = 'https://github.com/AayushAdhikari112';
// Screenshots of each app running with sample data, kept in uploads/.
const covers = { 'GYM': '/uploads/cover-gym.jpg', 'atlvms-project': '/uploads/cover-atlvms.jpg', 'Optimization-project': '/uploads/cover-opticore.jpg' };
const project = (title, repo, category, date, description, tags, language) => ({
  title, category, date, description, tags, language, image: '', link: '', repo: `${GH}/${repo}`, ...caseStudies[repo], image: covers[repo] || '',
});

const caseStudies = {
  'GYM': {
    problem: 'A gym has to track memberships, payments and attendance, and remember who to remind about renewing. Doing that by hand takes time and things get missed.',
    role: 'I built a React dashboard for the owner and front desk, a member payment page, and a Node and PostgreSQL server for the rules, scheduled jobs and payments.',
    decision: 'The business rules live in one shared file used by both the screens and the server, so the two cannot disagree. Messaging and payments sit behind small interfaces with test versions, so real services can replace them without rewriting the rules.',
    change: 'Connect real eSewa, Khalti and WhatsApp services in place of the test versions, and split the large rules file into smaller parts.',
  },
  'atlvms-project': {
    problem: 'Checking traffic footage by hand for violations is slow. This college project looks for them in uploaded video.',
    role: 'A React dashboard for uploading video and reading reports, a FastAPI server with MongoDB, and video analysis using YOLO models.',
    decision: 'Analysing video is slow, so the upload returns straight away and the work runs in the background. The system checks one frame per second to keep processing manageable.',
    change: 'Track each vehicle so one violation is not counted again every second, connect the Nepali number plate model to the app, replace the placeholder login with real access control, and show an error instead of a sample result when the models fail to load.',
  },
  'Optimization-project': {
    problem: 'Windows performance settings are spread across many screens, and it is hard to know which changes are safe.',
    role: 'I built an Electron dashboard and C modules for tasks such as memory, disk and network tools.',
    decision: 'Not every feature should change the system. Where a change was not ready or safe to automate, the app only shows information or opens the matching Windows setting. Gaming presets are temporary and need confirmation.',
    change: 'Finish the features that are only partly done, and test on more computers.',
  },
};

module.exports = {  profile: {
    name: 'Aayush Adhikari',
    title: 'Full-stack developer · available on Upwork',
    roleWords: 'full-stack web apps, React interfaces, Python projects, clean UI/UX, polished video edits',
    intro: 'Full-stack developer in Baneshwor, Kathmandu, with a computer engineering degree from Everest Engineering College. I build web apps with React, Tailwind CSS, JavaScript and Python, and I bring digital marketing and video editing skills too.',
    lookingFor: 'Open to full-time roles and freelance projects.',
    shareImage: '/uploads/share.jpg',
    monogram: 'AA',
    location: 'Baneshwor, Kathmandu',
    coordinates: '27.69° N · 85.34° E',
    photo: '/uploads/photo.jpg',
    resume: '',
    marquee: 'Full-stack development, React, Tailwind CSS, Python, JavaScript, C and C++, UI/UX, Backend, Digital marketing, Video editing, Communication',
    aboutHeading: 'Engineer, builder, communicator.',
    about: 'I’m a full-stack developer with a four-year computer engineering degree, and experience at Aslenix Tech and Solution, where I did a four-month full-stack internship, worked as a developer and did digital marketing. I work across the stack, from React and Tailwind CSS interfaces to Python and JavaScript on the backend.',
    statement: 'I enjoy turning ideas into working software, from clean, simple interfaces to the backend that powers them. Strong communication skills help me explain technical work clearly and work well in a team.',
    tools: 'C, C++, Python, JavaScript, React, Tailwind CSS, HTML, Jupyter Notebook, UI/UX, Digital marketing, Video editing',
    contactHeading: 'Let’s build something together.',
    contactText: 'Have a project, internship or role in mind? Send me a message.',
    email: 'aawaj1660@gmail.com',
    github: GH,
    linkedin: 'https://www.linkedin.com/in/aayush-adhikari-9b210726a/',
    upwork: 'https://www.upwork.com/freelancers/~016d48d5a9fca7d622',
    website: '',
  },
  stats: [
    { value: '4', label: 'months of full-stack internship' },
    { value: '4', label: 'year engineering degree' },
    { value: '4', label: 'featured projects' },
  ],
  projects: [
    project('FORGE Gym Management', 'GYM', 'Web', 'Dec 2026', 'Gym management system with a dashboard for the owner and front desk, and a server that handles memberships, attendance, renewal reminders and test payments.', 'React, Node.js, Fastify, PostgreSQL', 'JavaScript'),
    project('OptiCore PC Optimizer', 'Optimization-project', 'Software', 'Dec 2026', 'PC optimization software with a desktop dashboard, tools for memory, disk and network, and presets for gaming.', 'C, JavaScript, Electron', 'C and JavaScript'),
    project('ATLVMS Traffic Monitor', 'atlvms-project', 'College', 'Jul 2026', 'College project for spotting traffic violations in uploaded video, with a web dashboard, a Python API and YOLO models.', 'Python, FastAPI, YOLO, React', 'Python and JavaScript'),
    project('Pharmacy Demo', 'Pharmacy-Demo', 'Web', 'May 2026', 'Demo dashboard for a pharmacy, with screens for products, sales and finance using sample data.', 'React, JavaScript', 'JavaScript'),
  ],
  skills: [
    ['Languages', 'C', 'Systems programming and engineering coursework'],
    ['Languages', 'C++', 'Object-oriented programming'],
    ['Languages', 'Python', 'Scripting, data work and college projects'],
    ['Languages', 'JavaScript', 'Interactive web apps'],
    ['Frontend', 'React', 'Component-based user interfaces'],
    ['Frontend', 'Tailwind CSS', 'Fast, consistent styling'],
    ['Frontend', 'UI/UX', 'Layouts and flows people find easy to use'],
    ['Backend', 'Backend development', 'Servers, APIs and data'],
    ['Backend', 'Full-stack apps', 'Taking a project from interface to backend'],
    ['Beyond code', 'Communication', 'Strong communication skills; explaining technical ideas clearly'],
    ['Beyond code', 'Digital marketing', 'Hands-on digital marketing experience'],
    ['Beyond code', 'Video editing', 'Cutting and polishing video'],
  ].map(([category, name, description]) => ({ name, category, description })),
  services: [
    { title: 'Full-stack web apps', description: 'A working web app from the interface through to the server and data behind it.', tags: 'React, JavaScript, Python' },
    { title: 'Websites and front ends', description: 'Responsive pages that work on phones, tablets and computers.', tags: 'React, Tailwind CSS, HTML' },
    { title: 'UI/UX design', description: 'Clear layouts and flows that people find easy to use.', tags: 'UI/UX' },
    { title: 'Video editing', description: 'Cutting and polishing your footage into a finished video.', tags: 'Video editing' },
    { title: 'Digital marketing', description: 'Help with promoting your business or product online.', tags: 'Digital marketing' },
  ],
  experience: [
    { role: 'Full-stack developer', company: 'Aslenix Tech and Solution', period: 'Previously', description: 'Worked full time as a full-stack developer at Aslenix Tech and Solution, the company where I also interned.\nWorked on app development and a point-of-sale (POS) system. Client and project details are confidential.', tags: 'React, JavaScript, Tailwind CSS, Backend, App development, POS' },
    { role: 'Full-stack intern', company: 'Aslenix Tech and Solution', period: '4 months', description: 'Completed a four-month full-stack development internship, then joined the team full time.', tags: 'Full stack' },
    { role: 'Digital marketing', company: 'Aslenix Tech and Solution', period: 'Experience', description: 'Worked on digital marketing for the company.', tags: 'Digital marketing' },
  ],
  education: [
    { degree: 'Bachelor’s in Computer Engineering', school: 'Everest Engineering College, Nepal', period: 'Completed', description: 'Completed the four-year computer engineering course, programming in C, C++ and Python.\nBuilt college projects including ATLVMS.', tags: 'C, C++, Python' },
  ],
  process: [],
};
