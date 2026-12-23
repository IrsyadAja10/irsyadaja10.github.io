// What the character can answer. The facts come from the other data files, so
// changing a project or a date there changes the answer too.
//
// `words` are the words and phrases that lead to an answer. The one with the
// most matches wins (see src/character/match.ts). A few French words are here
// for visitors who type in French. The answers stay in English.

import { availability, contact, education, experience, languages, profile } from './profile.ts';
import { allProjects, featured, more, projectById, projectHref, type Project } from './projects.ts';
import { skillGroups } from './skills.ts';

export interface Link {
  label: string;
  href: string;
  /** Text after the link. */
  text?: string;
}

export interface Answer {
  words: string[];
  text: string;
  links?: Link[];
  /** Something for the character to do. */
  action?: 'fly';
}

const and = (list: string[]) =>
  list.length < 2 ? (list[0] ?? '') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;

const number = (n: number) =>
  ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const toProject = (p: Project): Link => ({ label: p.name, href: projectHref(p) });
const project = (id: string) => toProject(projectById(id));

const reachMe: Link[] = [
  { label: contact.linkedin.label, href: contact.linkedin.url },
  ...(contact.email ? [{ label: contact.email, href: `mailto:${contact.email}` }] : []),
];
const ways = contact.email ? 'LinkedIn or email' : 'LinkedIn';

/** Shown as buttons in the question panel, first three first. */
export const suggestions = [
  'What have you built?',
  'What is your stack?',
  'How do I contact you?',
  'Are you available?',
  'Which project should I open first?',
  'Do you write tests?',
  'Have you worked in a team?',
  'How is this site made?',
];

export const greeting = 'Hi, I’m Justin D’Costa. Pick a question, or type your own.';

/** When nothing matches: say so, and point to a person. */
export const noMatch: Answer = {
  words: [],
  text: 'I have no answer ready for that, and I won’t make one up. Please ask me directly.',
  links: reachMe,
};

const topics: Answer[] = [
  {
    words: ['built', 'build', 'have you built', 'have you made', 'projects', 'portfolio', 'your work', 'show me', 'projets', 'realisations'],
    text: `${capital(number(featured.length))} main projects, and ${number(more.length)} smaller ones. These are the main ones.`,
    links: featured.map((p) => ({ ...toProject(p), text: p.line })),
  },
  {
    words: ['stack', 'tech stack', 'technologies', 'technology', 'tools', 'skills', 'framework', 'programming', 'programming languages', 'code in', 'competences', 'langages'],
    text: 'Mostly Python, C# and TypeScript. Python for servers, C# for Windows apps, and TypeScript or plain JavaScript in the browser. The skills section links each one to a project that uses it.',
    links: [{ label: 'Skills', href: '/#skills' }],
  },
  {
    words: ['contact', 'reach', 'email', 'mail', 'linkedin', 'message', 'get in touch', 'write to you', 'talk to you', 'hire you', 'contacter', 'joindre'],
    text: `${ways} is best. My code is on GitHub.`,
    links: [...reachMe, { label: contact.github.label, href: contact.github.url }],
  },
  {
    words: ['available', 'availability', 'internship', 'intern', 'apprenticeship', 'alternance', 'stage', 'looking for', 'open to', 'start date', 'when can you', 'hiring', 'job offer', 'disponible', 'disponibilite', 'recruit', 'recruiter'],
    text: `${availability} ${profile.lookingFor ? 'If that fits, please write to me.' : 'For the kind of contract and the dates, please write to me.'}`,
    links: reachMe,
  },
  {
    words: ['first', 'open first', 'look at first', 'see first', 'best project', 'best', 'favourite', 'favorite', 'proud', 'proudest', 'start with', 'only one', 'recommend', 'biggest'],
    text: 'Open DOCO first. It covers the most ground: a phone scanner, text recognition, search, accounts and backups. For design decisions, open ALDREN.',
    links: [project('doco'), project('aldren')],
  },
  {
    words: ['study', 'studies', 'studying', 'student', 'school', 'university', 'degree', 'education', 'epita', 'diploma', 'bachelor', 'a levels', 'college', 'etudes', 'ecole', 'formation', 'diplome'],
    text: education.map((e) => `${e.title}, ${e.where} (${e.when}).`).join(' '),
    links: [{ label: 'Education', href: '/#experience' }],
  },
  {
    words: ['experience', 'work experience', 'jobs', 'worked', 'employer', 'career', 'tutor', 'tutoring', 'freelance', 'video', 'taught', 'teaching', 'professional'],
    text: `${experience.map((e) => `${e.title}, ${e.when}. ${e.detail}`).join(' ')} My software experience so far is the projects on this site.`,
    links: [{ label: 'Experience', href: '/#experience' }],
  },
  {
    words: ['speak', 'do you speak', 'languages do you speak', 'spoken', 'spoken languages', 'speak french', 'speak english', 'fluent', 'mother tongue', 'native', 'bengali', 'hindi', 'urdu', 'english', 'french level', 'your french', 'francais', 'parles', 'parlez', 'langues'],
    text: `${and(languages.map((l) => `${l.name} (${l.level.replace(/^[A-Z]/, (c) => c.toLowerCase())})`))}.`,
  },
  {
    words: ['languages', 'language', 'what languages', 'which languages'],
    text: `For code: mostly Python, C# and TypeScript. To talk: ${and(languages.map((l) => l.name))}.`,
    links: [{ label: 'Skills', href: '/#skills' }],
  },
  {
    words: ['where', 'where are you', 'based', 'paris', 'france', 'location', 'located', 'live in', 'city', 'country', 'habites'],
    text: 'I study in Paris, at EPITA. Before that I studied in Chambéry, and in Dhaka, Bangladesh.',
  },
  {
    words: ['team', 'teamwork', 'in a team', 'teammate', 'collaborate', 'collaboration', 'together', 'group', 'agile', 'scrum', 'with others', 'equipe'],
    text: 'Yes. Interactive Fiction is a class project with Krishna Bansal. We split the work: I built the stories, scenes and editor, and Krishna built the choices, the player and the rules for legal moves. We work through branches and pull requests.',
    links: [project('interactive-fiction')],
  },
  {
    words: ['cv', 'resume', 'curriculum', 'download'],
    text: 'There is no CV to download, but the parts that matter for a software job are on this site. For the full one, please write to me.',
    links: reachMe,
  },
  {
    words: ['test', 'tests', 'testing', 'write tests', 'quality', 'unit tests', 'reliable'],
    text: 'Yes, most in KeyBoSho. Its README reports 37 unit tests, 27 engine checks and 29 interface checks passing on Windows 11, and it lists what is not verified. Not everywhere, though: Atmoxis has no automated tests yet.',
    links: [project('keybosho'), project('frenmot')],
  },
  {
    words: ['hard', 'hardest', 'difficult', 'challenge', 'challenging', 'failed', 'failure', 'mistake', 'learned', 'learnt', 'problem you solved', 'wrong'],
    text: 'In ALDREN I wanted the model to look at a screenshot and choose the right control. I measured it on 30 windows and it was right 24% of the time, against a target of 80%. So I changed the design: ordinary code finds the control, and vision only settles close calls.',
    links: [project('aldren')],
  },
  {
    words: ['limits', 'limitations', 'weakness', 'weaknesses', 'unfinished', 'missing', 'bugs', 'honest'],
    text: 'Each case study ends with its known limits: what is unfinished, what is not verified, and where I missed a target.',
    links: [project('doco'), project('aldren'), project('keybosho'), project('frenmot')],
  },
  {
    words: ['why should', 'why hire', 'why you', 'convince me', 'strengths', 'strength', 'what makes you'],
    text: 'I would rather show you. DOCO covers the most ground, ALDREN shows how I handle risk, and KeyBoSho shows how I test. The code of all three is public.',
    links: [project('doco'), project('aldren'), project('keybosho')],
  },
  {
    words: ['ai', 'artificial intelligence', 'machine learning', 'llm', 'llms', 'models', 'prompt', 'ia'],
    text: 'I build models into apps. ALDREN runs a local model that may only propose actions. Briefy uses one to choose and summarise news. April mixes local and cloud models.',
    links: [project('aldren'), project('briefy'), project('april')],
  },
  {
    words: ['self hosted', 'self hosting', 'selfhosted', 'server', 'servers', 'homelab', 'home server', 'hosting', 'devops', 'deploy', 'deployment', 'serveur'],
    text: 'DOCO and Briefy both run on a home server. DOCO is one Docker container with https and automatic backups. Briefy runs as a systemd service.',
    links: [project('doco'), project('briefy')],
  },
  {
    words: ['live', 'live demo', 'demo', 'demos', 'try', 'online', 'can i try'],
    text: 'These run in the browser, no installation needed.',
    links: allProjects.filter((p) => p.live).map((p) => ({ label: p.name, href: p.live as string, text: p.line })),
  },
  {
    words: ['github', 'repository', 'repositories', 'repo', 'source', 'source code', 'open source', 'see the code'],
    text: 'The code of every project here is public.',
    links: [{ label: contact.github.label, href: contact.github.url }],
  },
  {
    words: ['windows', 'desktop', 'desktop apps', 'windows apps'],
    text: 'Three Windows projects, all in C#.',
    links: ['aldren', 'keybosho', 'screendusk'].map((id) => ({ ...project(id), text: projectById(id).line })),
  },
  {
    words: ['mobile', 'phone app', 'android', 'ios', 'mobile apps', 'android app'],
    text: 'SelfReign is an Android app in Kotlin. Nexiva runs on Android and the web from one Flutter codebase, and GTFU uses React Native.',
    links: [project('selfreign'), project('nexiva'), project('gtfu')],
  },
  {
    words: ['frontend', 'front end', 'web design', 'design', 'ui', 'ux', 'css'],
    text: 'Atmoxis is the one to look at. It has a written design file, and its charts and sky are SVG drawn for it. This site has a design file too.',
    links: [project('atmoxis'), project('frenmot')],
  },
  {
    words: ['backend', 'back end', 'api', 'apis', 'server side'],
    text: 'DOCO is a FastAPI server with SQLite and full-text search. Interactive Fiction uses Express and Prisma.',
    links: [project('doco'), project('interactive-fiction')],
  },
  {
    words: ['this site', 'this website', 'this page', 'site made', 'website made', 'built this', 'made this', 'astro', 'ce site'],
    text: 'With Astro, TypeScript and plain CSS. It is a set of static pages. The portrait and the walking figure are SVG, moved by a small script that loads after the page.',
  },
  {
    words: ['who are you', 'are you justin', 'your name', 'yourself', 'about you', 'qui es tu'],
    text: `I’m Justin D’Costa. ${profile.intro}`,
  },
  {
    words: ['are you real', 'are you a bot', 'are you ai', 'are you an ai', 'chatbot', 'bot', 'robot', 'live chat'],
    text: 'This is not a live chat. The answers were written in advance, and your question picks one. To talk to me in person, write to me.',
    links: reachMe,
  },
  {
    words: ['phone', 'phone number', 'number', 'telephone', 'whatsapp', 'call you', 'address', 'age', 'how old', 'old are you', 'birthday', 'date of birth', 'nationality', 'married', 'religion', 'girlfriend'],
    text: `I keep that off the site. For anything about work, ${ways} is best.`,
    links: reachMe,
  },
  {
    words: ['salary', 'pay', 'rate', 'relocate', 'relocation', 'remote', 'visa', 'work permit', 'hours', 'part time', 'full time', 'salaire', 'teletravail'],
    text: 'My CV does not say, so I won’t guess here. Please ask me directly.',
    links: reachMe,
  },
  {
    words: ['fly', 'jetpack', 'jet pack', 'jump', 'dance', 'do something', 'trick', 'vole'],
    text: 'Watch this.',
    action: 'fly',
  },
  {
    words: ['hi', 'hello', 'hey', 'good morning', 'good evening', 'bonjour', 'salut', 'coucou', 'how are you'],
    text: 'Hello. Ask me about the projects, my stack, or how to get in touch.',
  },
  {
    words: ['thanks', 'thank you', 'thx', 'merci', 'bye', 'goodbye', 'au revoir', 'great', 'cool', 'nice'],
    text: 'You’re welcome. If you want to talk, I’m easy to reach.',
    links: reachMe,
  },
];

/** One answer for each project, found by its name or what it does. */
const projectAnswers: Answer[] = allProjects.map((p) => ({
  // The name counts more than any other word.
  words: [`!${p.name}`, ...(p.words ?? [])],
  text: [p.line, p.summary, p.credit && `${p.credit}.`, p.status && `Status: ${p.status.toLowerCase()}.`].filter(Boolean).join(' '),
  links: [
    ...(p.study ? [{ label: 'Case study', href: projectHref(p) }] : []),
    { label: 'Code', href: p.repo },
    ...(p.live ? [{ label: 'Live', href: p.live }] : []),
  ],
}));

// Technologies people ask about by name. An answer lists the projects whose
// stack has it. If none does, it says so.
const technologies: [name: string, ...aliases: string[]][] = [
  ['Python'],
  ['C#', 'c sharp', 'csharp'],
  ['.NET', 'dotnet'],
  ['TypeScript', 'ts'],
  ['JavaScript', 'js'],
  ['Kotlin'],
  ['Dart'],
  ['Flutter'],
  ['React'],
  ['Next.js', 'nextjs', 'next js'],
  ['Node.js', 'node', 'nodejs', 'node js'],
  ['Express'],
  ['FastAPI'],
  ['Prisma'],
  ['SQLite', 'sql', 'database', 'databases'],
  ['Docker', 'container', 'containers'],
  ['OpenCV', 'computer vision', 'image processing'],
  ['OCRmyPDF', 'ocr', 'text recognition'],
  ['Tailwind'],
  ['WPF'],
  ['WinUI 3', 'winui'],
  ['Win32', 'windows api'],
  ['llama.cpp', 'llama'],
  ['Firebase', 'firestore'],
  ['Jetpack Compose', 'compose'],
  ['Expo', 'react native'],
  ['Ollama'],
  ['Groq'],
];
const technologyAnswers: Answer[] = technologies.map(([name, ...aliases]) => {
  const users = allProjects.filter((p) => p.stack.some((s) => s === name || s.startsWith(`${name} `)));
  return {
    words: [name, ...aliases].map((w) => `!${w}`),
    text: `Yes. ${name} is in ${and(users.map((p) => p.name))}.`,
    links: users.map(toProject),
  };
});

/** On the CV, with no project here that shows it. */
const plainSkills = skillGroups.flatMap((g) => g.skills.filter((s) => !s.proof).map((s) => s.name));
const plainWords: Record<string, string[]> = {
  PHP: ['php'],
  'MySQL and MariaDB': ['mysql', 'mariadb'],
  'AWS (EC2, S3)': ['aws', 'amazon', 'ec2', 's3', 'cloud'],
  'Cloudflare DNS': ['cloudflare', 'dns'],
  'cPanel and WHM': ['cpanel', 'whm'],
  'Technical support for clients': ['support', 'technical support', 'customer support'],
};
const plainAnswers: Answer[] = plainSkills
  .filter((name) => plainWords[name])
  .map((name) => ({
    words: plainWords[name]!.map((w) => `!${w}`),
    text: `${name} is on my CV, but none of the projects here shows it.`,
    links: [{ label: 'Skills', href: '/#skills' }],
  }));

const notUsed: [name: string, ...aliases: string[]][] = [
  ['Java'],
  ['Rust'],
  ['Go', 'golang'],
  ['C++', 'cpp'],
  ['Swift'],
  ['Ruby', 'rails'],
  ['Angular'],
  ['Vue', 'vuejs', 'nuxt'],
  ['Svelte'],
  ['Django'],
  ['Flask'],
  ['Spring', 'spring boot'],
  ['Kubernetes', 'k8s'],
  ['Terraform'],
  ['Azure'],
  ['Google Cloud', 'gcp'],
  ['MongoDB', 'mongo'],
  ['PostgreSQL', 'postgres'],
  ['Redis'],
  ['GraphQL'],
  ['Unity'],
  ['PyTorch', 'tensorflow'],
  ['Scala'],
  ['Haskell'],
  ['OCaml'],
  ['Linux kernel'],
];
const notUsedAnswers: Answer[] = notUsed.map(([name, ...aliases]) => ({
  words: [name, ...aliases].map((w) => `!${w}`),
  text: `${name} is not on my CV and none of these projects uses it.`,
  links: [{ label: 'What I do use', href: '/#skills' }],
}));

export const answers: Answer[] = [...topics, ...projectAnswers, ...technologyAnswers, ...plainAnswers, ...notUsedAnswers];
