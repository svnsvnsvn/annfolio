// Everything the redesigned site shows, in one place.
// Blog posts and the ds shelves aren't in here. They get added on /desk and live in annfolio-private.

// sections still being built: true shows "under construction" instead of unfinished content.
// flip one to false once it has real things in it.
export const wip = { food: true }

// alt is what the picture looks like, for anyone who can't see it. if a picture changes, change its words too
const siteDay = 'this site in cute mode: a lace-trimmed page on blue gingham with little pixel clouds. a rainbow runs across the banner, where a pixel Seven with long black pigtails sleeps on a white bunny. the boxes have pink gingham bars and tiny bows'
const siteNight = 'this site at night: a silver lace-trimmed page on charcoal gingham with stars and little gray clouds. a rainbow runs across the dark banner, where a pixel Seven with long black pigtails sleeps on a white bunny. the boxes are navy with blue gingham bars and tiny yellow bows'

// thumb is an optional closer crop for the little pictures on home and works
export const works = [
  {
    slug: 'snare', name: 'SNARE', what: 'rental scam detector', img: '/img/work-snare.jpg', night: '/img/work-snare-night.jpg',
    alt: 'the front page of SNARE. it asks is this rental ad a scam. a round fuzzy periwinkle spider sits in a web and peeks over a made up ad for $650 with her toes on its edge. threads mark the price and words like out of the country and mail you the keys, and it ends with don\'t send money',
    desc: 'Paste a rental ad and SNARE marks the parts that sound like a scam and tells you why. It checks the words against the FTC\'s warning signs and the rent against real ads. When its server is running, three models also look for anything odd. I trained them on 5,692 Craigslist ads from 281 cities.',
    used: 'Python, scikit-learn (Isolation Forest, DBSCAN, Local Outlier Factor), FastAPI, React, SQLite',
    hi: 'I labeled 59 ads by hand without knowing which ones the models had picked. They were only a little better than picking at random. Wording that showed up in more than one ad was a much better clue, so now it checks for that too.',
    live: 'https://snare-bay.vercel.app', tryIt: 'check an ad yourself', github: 'https://github.com/svnsvnsvn/snare', simple: 'rental listing anomaly detection', tag: 'python'
  },
  {
    slug: 'gather', name: 'Gather', what: 'waste image classifier', img: '/img/work-gather.jpg',
    alt: 'the Gather app: a cream card on forest green with an empty bottle, a drink can and an egg carton on it. the can is traced in pink and the answer under it says metal, over 99% sure',
    desc: 'Show it a photo of something you\'re about to throw out and it tells you what it is and which bin it goes in. It sorts photos into 12 kinds of waste with a MobileNetV2 I retrained on about 12,400 photos. The first dataset I tried had 60 categories, which was way too much for a first computer vision project.',
    used: 'TensorFlow, MobileNetV2, image classification',
    hi: 'It taught me to scope down and really learn the ML pipeline, from preparing the data to deploying the model.',
    live: 'https://gather-ymwp.onrender.com', tryIt: 'try it with your own photo', github: 'https://github.com/svnsvnsvn/gather', simple: 'waste image classifier', tag: 'tensorflow'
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
    slug: 'posy', name: 'Posy', what: 'team doc assistant, senior capstone', img: '/img/work-posy.jpg',
    alt: 'the Posy home page. it says ask your team\'s documents on pink, with a big pink rose from the logo behind a chat where Posy answers a question and lists the file it used',
    desc: 'Posy is an internal assistant for a team\'s own documents, built as my senior capstone with two teammates. Teams upload files into shared workspaces and ask questions, and Posy answers from those documents instead of the open web. It also searches by keyword and by meaning, suggests where new files belong, catches duplicates, and keeps track of tasks and reminders.',
    used: 'React, FastAPI, PostgreSQL with pgvector, Celery and Redis, Sentence Transformers, Docker',
    hi: 'It was really fun to build something from basically scratch and go through the whole software development cycle. We did the planning, the mockups, the testing, the scrums and the presenting, and we got to hook up a large language model and set up the RAG ourselves. I liked going through the different iterations and seeing why a certain feature didn\'t work. It taught me a lot about being full stack. I also really enjoyed playing around with the way it looked and talking through the design choices.',
    github: 'https://github.com/svnsvnsvn/posy', simple: 'assistant that answers from a team\'s own documents, senior capstone', tag: 'fastapi'
  },
  {
    slug: 'svn7svn', name: 'svn7svn', what: 'the site you\'re on', img: '/img/work-svn7svn.jpg', night: '/img/work-svn7svn-night.jpg',
    alt: siteDay, nightAlt: siteNight,
    desc: 'a little corner of the web i made.',
    used: 'React, Vite, custom CSS, Spotify API, Vercel',
    hi: 'I was too young for GeoCities and nearly too young for Tumblr, but I remember playing with the HTML and CSS back then. The layout obviously comes from all the Neocities sites out there. Being able to say I have a portfolio that\'s heavily inspired by such a happy and formative time for me is so fun.',
    github: 'https://github.com/svnsvnsvn/annfolio', simple: 'the site you\'re on, drawings included', tag: 'react',
    // night is the same page in dark mode, shown when the visitor is in dark mode.
    // older versions of the site, oldest first. the newest one is the page's main picture
    versions: [
      { img: '/img/past-first.jpg', night: '/img/past-first-night.jpg', when: 'aug 2025', name: 'the first one', note: 'a terminal with a typing prompt and a tiny Toro in the corner.', alt: 'a very plain page in typewriter letters, with a pink svnsvnsvn up top and two outlined buttons' },
      { img: '/img/past-terminal.jpg', night: '/img/past-terminal-night.jpg', when: 'aug 2025 to dec 2026', name: 'terminal era', note: 'rounder boxes, new fonts and a music button. it sat like this for over a year.', alt: 'the same plain page, now with rounder letters, the text inside a soft outlined card and a music button in the corner' },
      { img: '/img/work-svn7svn.jpg', night: '/img/work-svn7svn-night.jpg', when: 'dec 2026 to now', name: 'this one', note: 'the site you\'re on.', alt: siteDay, nightAlt: siteNight }
    ]
  },
  {
    slug: 'help-me-pick', name: 'Help Me Pick!', what: 'decision picker', img: '/img/work-hmp.jpg',
    alt: 'the Help Me Pick app in creams and browns. a big spinning wheel with a heart for a pointer asks what should I have for dessert, with slices for cheesecake, pie, ice cream, fruit and cookies. the list of choices is next to it',
    desc: 'Friends and I got tired of decision fatigue. So I made a tool to help us pick! Uses animated interactions and dynamic features to eliminate the stress of indecision.',
    used: 'React, Framer Motion, Figma',
    hi: 'I made this before AI, so I had to figure out how to make the wheel spin on my own.',
    github: 'https://github.com/svnsvnsvn/help-me-pick', simple: 'decision picker', tag: 'react'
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

// yummy eats: not every meal, just the good ones. newest first.
// each one is { slug: '2026-12-10', t: 'what it is', d: '2026.12.10', w: 'homemade', photo: '/img/....jpg', words: 'how it was' }
export const foods = []

export const characters = [
  { img: '/img/saiki.jpg', name: 'saiki k', alt: 'Saiki K with pink hair and green glasses, very happy about a giant coffee jelly' },
  { img: '/img/maomao.jpg', name: 'maomao', alt: 'Maomao from The Apothecary Diaries in a green robe, looking surprised next to a smug calico cat' },
  { img: '/img/miffy.jpg', name: 'miffy', alt: 'Miffy in a pink dress with someone bowing down to her. it says i believe in miffy supremacy' },
  { img: '/img/angel.jpg', name: 'angel', alt: 'Angel Devil from Chainsaw Man in a black suit, with long orange hair, white wings and a halo' },
  { img: '/img/bob-thunderbolts.jpg', name: 'bob', alt: 'Bob from Thunderbolts, smiling in green scrubs with his hair in his face' },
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
  { title: 'projects', id: 'projects', rows: works.map(w => ({ a: w.name === 'svn7svn' ? 'this website' : w.name, b: w.simple, when: w.tag, to: '/works/' + w.slug })) }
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
