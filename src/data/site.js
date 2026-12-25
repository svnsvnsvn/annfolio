// Everything the redesigned site shows, in one place.
// Lines marked "(sample)" are stand-ins until Seven writes her own.

// sections still being built: true shows "under construction" instead of unfinished content.
// flip one to false once it has real things in it.
export const wip = { food: true, notes: true }

// alt is what the picture looks like, for anyone who can't see it. if a picture changes, change its words too
const siteDay = 'this site in cute mode: a lace-trimmed page on blue gingham with little pixel clouds. a rainbow runs across the banner, where a pixel Seven with long black pigtails sleeps on a white bunny. the boxes have pink gingham bars and tiny bows'
const siteNight = 'this site at night: a lace-trimmed page on navy gingham with stars and little pixel clouds. a rainbow runs across the dark banner, where a pixel Seven with long black pigtails sleeps on a white bunny. the boxes have plum gingham bars and tiny bows'

// thumb is an optional closer crop for the little pictures on home and works
export const works = [
  {
    slug: 'snare', name: 'SNARE', what: 'rental scam detector', img: '/img/work-snare.jpg', thumb: '/img/thumb-snare.jpg',
    alt: 'the home page of SNARE. it\'s black fading to deep purple with a glowing purple spider logo. the title says rental scam detection research platform, over a box for pasting a listing link and an analyze button',
    desc: 'The Rental Listing Anomaly Detection Research Project. Developed a full stack ML system for detecting suspicious rental listings using an ensemble of Isolation Forest, DBSCAN, and Local Outlier Factor (LOF). Features web scraping, feature engineering (price ratios, geographic clustering, text analysis), and anomaly scoring for 2,100+ Florida listings.',
    used: 'Python, Scikit-learn, FastAPI, React, Selenium, BeautifulSoup, SQLite',
    hi: 'I liked taking it all the way from scraping real listings to a web app that flags the sketchy ones.',
    github: 'https://github.com/svnsvnsvn/snare', simple: 'rental listing anomaly detection', tag: 'python'
  },
  {
    slug: 'gather', name: 'Gather', what: 'waste image classifier', img: '/img/work-gather.jpg',
    alt: 'the Gather app: a cream card on a forest green background. there\'s a photo of a bunch of bananas on it, and under that the result: biological, 98.8% confident',
    desc: 'A computer vision project I built to learn ML engineering from the ground up. Classifies waste images into 12 categories using transfer learning with MobileNetV2. Started with an overly ambitious dataset, learned to scope down, and focused on understanding the fundamentals: data preprocessing, model training, and deployment. Taught me a lot about the ML pipeline.',
    used: 'TensorFlow, MobileNetV2, image classification',
    hi: 'It taught me to scope down and really learn the ML pipeline, from preparing the data to deploying the model.',
    github: 'https://github.com/svnsvnsvn/Gather', simple: 'waste image classifier', tag: 'tensorflow'
  },
  {
    slug: 'cog', name: 'Cog', what: 'decision helper, FigBuild 2026', img: '/img/work-cog-wide.jpg',
    alt: 'the Cog title slide on cream: the word cog in green with a pink gear for the o, and clear the fog under it',
    desc: 'Cog learns from decisions you felt good about and uses that history to guide your next move. One of my first design projects, made with Kenna Chhoeng and Belle Chhoeng for FigBuild 2026. You tell it a decision by text or voice, rate how you felt about the choice afterward, and it uses those satisfaction scores to suggest options that worked out well before, so everyday choices wear you out a little less.',
    used: 'Figma (interactive prototype), React',
    hi: 'I made it in a weekend with friends for Figma\'s FigBuild designathon. It was my first designathon and so much fun, and it let me practice prototyping.',
    github: null, devpost: 'https://devpost.com/software/cog-figbuild-2026-vp16rh', video: 'https://vimeo.com/1172002106',
    // what each slide says, in order. the pictures are /img/cog/01.webp and up
    slides: [
      'Cog. Clear the fog. By Ann Ubaka, Kenna Chhoeng and Belle Chhoeng',
      'The problem: have you ever wished you could know which decision would make you feel better?',
      'Our sense: what if your brain could remember what made previous decisions successful?',
      'Meet Benji, a full time student and worker who wakes up anxious about everything on his plate',
      'With many possibilities, his thoughts feel scattered and he second guesses where to begin',
      'Introducing Cog, the app his friend told him to download',
      'Benji tells Cog on his watch that he needs help prioritizing his to-do lists, then opens his phone to see more',
      'How it works: Cog learns from your past experiences and satisfaction to help you make faster choices',
      'The loop: ask Cog, Cog analyzes your pattern, Cog recommends options, you choose, Cog learns',
      'Enter your choices by text or by voice',
      'Past decisions screen with decision frequency by day',
      'A past decision with its satisfaction score of 91%',
      'Brain chemical timeline: dopamine, cortisol and serotonin through the day',
      'Body signal map: how hunger and stress affect decisions',
      'Highly satisfied decision chart: which decisions led to high satisfaction',
      'Edge cases',
      'Edge case, preference changes: users can update preferences and give quick feedback',
      'Edge case, poor satisfaction feedback: Cog infers satisfaction from behavior',
      'More edge cases: reinforcing bad habits and high stakes decisions',
      'Assets: wavelength, nav bars, chat boxes, microphone, calendar and the drawings of Benji',
      'Thank you!'
    ],
    simple: 'decision helper prototype, FigBuild 2026', tag: 'figma'
  },
  {
    slug: 'help-me-pick', name: 'Help Me Pick!', what: 'decision picker', img: '/img/work-hmp.jpg',
    alt: 'the Help Me Pick app in creams and browns. a big spinning wheel with a heart for a pointer asks what should I have for dessert, with slices for cheesecake, pie, ice cream, fruit and cookies. the list of choices is next to it',
    desc: 'Friends and I got tired of decision fatigue. So I made a tool to help us pick! Uses animated interactions and dynamic features to eliminate the stress of indecision.',
    used: 'React, Framer Motion, Figma',
    hi: 'I liked implementing the spinning wheel.',
    github: 'https://github.com/svnsvnsvn/help-me-pick', simple: 'decision picker', tag: 'react'
  },
  {
    slug: 'k4s', name: 'K4S Ment Care', what: 'mentorship tracker', img: '/img/work-k4s.jpg', thumb: '/img/thumb-k4s.jpg',
    alt: 'the student application form in K4S Ment Care, in navy and gold. it\'s on the last step, where you review your personal info and emergency contact before submitting',
    desc: 'A web based mentorship tracking system developed for Krumpin 4 Success, supporting underserved youth through structured mentorship programs. This semester long project was completed in collaboration with two other students. The system includes role based authentication, user management, service and section management, attendance tracking, and student enrollment. Built as part of The Sunflower Network initiative.',
    used: 'ASP.NET, C#',
    hi: 'It was fun, and it let me practice using the stack.',
    github: 'https://github.com/svnsvnsvn/K4S-System-Enhancement-Project', simple: 'mentorship tracker', tag: 'asp.net'
  },
  {
    slug: 'ada', name: 'Ada', what: 'team doc assistant, senior capstone', img: '/img/work-ada.jpg',
    alt: 'the Ada home page, off white with big serif letters that say the warm heart of your work. under it is a search box, and an answer that shows the two files it came from',
    desc: 'Ada is an internal assistant for a team\'s own documents, built as my senior capstone with two teammates. Teams upload files into shared workspaces and ask questions, and Ada answers from those documents instead of the open web. It also searches by keyword and by meaning, suggests where new files belong, catches duplicates, and keeps track of tasks and reminders.',
    used: 'React, FastAPI, PostgreSQL with pgvector, Celery and Redis, Sentence Transformers, Docker',
    hi: 'It got me exposure to the whole shebang, the full build and the design pipeline.',
    github: 'https://github.com/juSeniorCapstone/DigitalAssistant', simple: 'assistant that answers from a team\'s own documents, senior capstone', tag: 'fastapi'
  },
  {
    slug: 'svn7svn', name: 'svn7svn', what: 'the site you\'re on', img: '/img/work-svn7svn.jpg', night: '/img/work-svn7svn-night.jpg',
    alt: siteDay, nightAlt: siteNight,
    desc: 'a little corner of the web i made.',
    used: 'React, Vite, custom CSS, Spotify API, Vercel',
    hi: 'I have fun making it, and it lets me look back on what I\'ve accomplished.',
    github: 'https://github.com/svnsvnsvn/annfolio', simple: 'the site you\'re on, drawings included', tag: 'react',
    // night is the same page in dark mode, shown when the visitor is in dark mode.
    // older versions of the site, oldest first. the newest one is the page's main picture
    versions: [
      { img: '/img/past-first.jpg', night: '/img/past-first-night.jpg', when: 'aug 2025', name: 'the first one', note: 'a terminal with a typing prompt and a tiny Toro in the corner.', alt: 'a very plain page in typewriter letters, with a pink svnsvnsvn up top and two outlined buttons' },
      { img: '/img/past-terminal.jpg', night: '/img/past-terminal-night.jpg', when: 'aug 2025 to dec 2026', name: 'terminal era', note: 'rounder boxes, new fonts and a music button. it sat like this for over a year.', alt: 'the same plain page, now with rounder letters, the text inside a soft outlined card and a music button in the corner' },
      { img: '/img/work-svn7svn.jpg', night: '/img/work-svn7svn-night.jpg', when: 'dec 2026 to now', name: 'this one', note: 'the site you\'re on.', alt: siteDay, nightAlt: siteNight }
    ]
  }
]

// the "new!" badge on notes shows only while the newest note is this many days old
export const NEW_NOTE_DAYS = 14
// a note can have its own picture: pic: { src: '/img/....jpg', alt: 'what it shows' }. no pic, no picture.

// newest first
export const notes = [
  {
    slug: 'site-makeover', d: '2026.12.12', simpleWhen: 'dec 2026',
    simpleTitle: 'redoing my corner of the web', simpleSub: 'notes on the new site',
    t: 'the site got a makeover! new layout, night mode and a simple mode',
    body: [
      '(sample) this is where the whole note goes. a note reads like a little blog post: a few short paragraphs in your own words, with a picture or two if you like.',
      '(sample) the homepage only shows one line per note, so this page is where the rest of the story lives.'
    ]
  }
]

export const research = [
  { year: '2026', when: 'Jan 2025 to May 2026', title: 'Florida work zone crash analysis', award: 'published at CRC 2026', where: '1st place poster at the JU Research Symposium',
    desc: 'Analyzed 7+ years of FDOT crash data to uncover temporal and spatial patterns in work zone safety across Florida. Applied machine learning clustering techniques to identify high-risk zones and developed predictive models for crash severity. Published as first author in the Construction Research Congress 2026 proceedings (ASCE) as "Construction Work Zone Safety: Identifying Critical Crash Factors and Patterns in Florida", with Abdallah Alsammani, Mohamed Khalafalla and Doreen Kobelo Regalado. Awarded 1st Place Poster at the 2025 JU Research Symposium.',
    link: null, paper: 'https://doi.org/10.1061/9780784486993.087' },
  { year: '2024', when: 'May to Jul 2024', title: 'Adversarial evaluation of YOLO-P for self-driving', where: 'Mid-SURE',
    desc: 'Designed adversarial pipelines using NVIDIA Pix2Pix to evaluate the robustness of YOLO-P in autonomous driving scenarios. Presented findings at the Mid-SURE 2024 research symposium.',
    link: 'https://github.com/svnsvnsvn/REU-2024-YOLOP' }
]

// yummy eats: not every meal, just the good ones. newest first (sample until real photos arrive)
export const foods = [
  { slug: '2026-12-10', t: 'dish name', d: '2026.12.10', w: 'homemade', photo: null },
  { slug: '2026-12-06', t: 'dish name', d: '2026.12.06', w: 'eating out', photo: null },
  { slug: '2026-11-29', t: 'dish name', d: '2026.11.29', w: 'a little treat', photo: null }
]

export const characters = [
  { img: '/img/saiki.jpg', name: 'saiki k', alt: 'Saiki K with pink hair and green glasses, very happy about a giant coffee jelly' },
  { img: '/img/maomao.jpg', name: 'maomao', alt: 'Maomao from The Apothecary Diaries in a green robe, looking surprised next to a smug calico cat' },
  { img: '/img/miffy.jpg', name: 'miffy', alt: 'Miffy in a pink dress with someone bowing down to her. it says i believe in miffy supremacy' },
  { img: '/img/angel.jpg', name: 'angel', alt: 'Angel Devil from Chainsaw Man in a black suit, with long orange hair, white wings and a halo' },
  { img: '/img/hinata.jpg', name: 'hinata', alt: 'Hinata from Naruto, shyly peeking out from behind a pole' },
  { img: '/img/spongebob.jpg', name: 'spongebob', alt: 'SpongeBob posing with one hand behind his head, blushing with long eyelashes' }
]

export const simpleSections = [
  { title: 'work', rows: [
    { a: 'MITRE', b: 'TSAI engineer', when: 'up next' },
    { a: 'MITRE', b: 'AI software engineer', when: 'Jun 2026 to present' },
    { a: 'Dun & Bradstreet', b: 'AI security intern', when: 'Aug 2025 to May 2026' },
    { a: 'Abt Global', b: 'AI Studio fellow, power outage prediction with Break Through Tech', when: 'Aug to Dec 2025' },
    { a: 'Dun & Bradstreet', b: 'cybersecurity GRC engineering intern', when: 'Jun to Aug 2025' }
  ] },
  { title: 'education', rows: [
    { a: 'Purdue University', b: 'MS computer science, GEM Fellow', when: 'expected May 2028' },
    { a: 'Jacksonville University', b: 'BS computer science', when: 'May 2026' }
  ] },
  { title: 'fellowships + leadership', id: 'leadership', rows: [
    { a: 'Break Through Tech AI at Cornell Tech', b: 'AI fellow', when: 'Jan 2025 to present' },
    { a: 'JU ACM', b: 'president', when: '2024 to 2026' }
  ] },
  { title: 'research', id: 'research', rows: research.map(r => ({ a: r.title, b: r.award || r.where, when: r.when || r.year, href: r.paper || r.link })) },
  { title: 'projects', id: 'projects', rows: works.map(w => ({ a: w.name === 'svn7svn' ? 'this website' : w.name, b: w.simple, when: w.tag, to: '/works/' + w.slug })) },
  ...(wip.notes ? [] : [{ title: 'notes', id: 'notes', rows: notes.map(n => ({ a: n.simpleTitle, b: n.simpleSub, when: n.simpleWhen, to: '/notes/' + n.slug })) }])
]

// the message form is paused (it got something inappropriate). set to true to turn it back on.
export const contactOpen = false

// seven is feeling... comes from imood.com/users/<imood>, so change your mood there. mood and face only show if imood is down
export const feeling = { imood: 'svnsvnsvn', mood: 'cozy', face: '(っ˘ω˘ς )' }

export const links = {
  email: 'ubaka@purdue.edu',
  github: 'https://github.com/svnsvnsvn',
  linkedin: 'https://www.linkedin.com/in/helloworld7/'
}

// true while the newest note is fresh enough for the "new!" badge
export function hasNewNote(today = new Date()) {
  if (wip.notes || !notes.length) return false
  const [y, m, d] = notes[0].d.split('.').map(Number)
  return (today - new Date(y, m - 1, d)) / 86400000 <= NEW_NOTE_DAYS
}
