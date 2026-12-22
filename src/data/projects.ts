// Projects. Facts come from each repository's README, docs and code.
//
// `featured` projects get a section on the home page. Those with a `study` also
// get their own page at /work/<id>/. `more` projects are rows in a table.
// To add a small project, copy a row in `more`. Nothing else needs changing.

export interface Decision {
  title: string;
  body: string[];
}

export interface Study {
  problem: string[];
  built: string[];
  decisions: Decision[];
  /** Unfinished, unverified or missed. Kept honest on purpose. */
  limits: string[];
}

export interface Project {
  id: string;
  name: string;
  /** One line on what it is. */
  line: string;
  /** A few words for the list on the cover. Featured projects only. */
  short?: string;
  /** Two or three sentences for the home page. */
  summary: string;
  stack: string[];
  repo: string;
  /** Only add a live link after opening it yourself. */
  live?: string;
  /** Shown beside the title when the work is unfinished or shared. */
  status?: string;
  credit?: string;
  /** One known limit, for the home page. */
  limit?: string;
  /** Extra words the question box should recognise. */
  words?: string[];
  study?: Study;
}

const gh = (name: string) => `https://github.com/JustinDCosta/${name}`;

export const featured: Project[] = [
  {
    id: 'doco',
    name: 'DOCO',
    line: "A home for the family’s paperwork, on your own server.",
    short: 'The family’s paperwork, scanned and searchable',
    summary:
      'Photograph a letter with your phone. DOCO finds the edges of the page, flattens it, reads the text and files it by type, sender and date. Every word is searchable, and copies go to other disks and Google Drive as ordinary folders of PDFs.',
    stack: ['Python', 'FastAPI', 'SQLite', 'OpenCV', 'OCRmyPDF', 'React', 'TypeScript', 'Docker'],
    repo: gh('DOCO'),
    limit: 'Disk backups are not encrypted, so that anyone in the family can open them without DOCO.',
    words: ['document', 'scan', 'scanner', 'archive', 'paperwork', 'family', 'backup', 'pdf'],
    study: {
      problem: [
        "Papers at home end up in drawers, phone galleries and chat threads. When someone needs a passport scan or last year’s insurance letter, nobody knows where it is.",
        'DOCO is one place for all of it. It runs on a home server and works from whatever phone each person in the family has.',
      ],
      built: [
        'A scanner that finds the sheet of paper in a photo, flattens it and evens out the light. You can drag the corners when it guesses wrong.',
        'Text recognition on the server, so search also covers photos and scanned PDFs.',
        'Sorting by type, sender, date and expiry, with a list of what is about to expire.',
        'Family accounts, with private documents and folders.',
        'Backups to two more disks and Google Drive, and a script that rebuilds the server from one disk.',
      ],
      decisions: [
        {
          title: 'One container and SQLite, not a stack of services',
          body: [
            'A household produces thousands of documents, not millions. I considered a setup with Postgres, Redis and separate workers, and dropped it because that is too much to keep alive for one home. SQLite with full-text search is enough, and there is no database server to look after.',
          ],
        },
        {
          title: 'A missing disk must never look like an empty one',
          body: [
            'When a backup disk is not mounted, its folder can still exist and be empty. Writing there would quietly fill the system drive. So each folder carries a small marker file. If a backup disk has no marker, DOCO skips it. If the library itself has none, DOCO refuses to start.',
            'Every copy is hashed and compared with the original before it replaces anything, and a damaged original is never copied over a good backup.',
          ],
        },
      ],
      limits: [
        'Disk backups are not encrypted. That is a choice: a folder of plain PDFs can still be opened in twenty years, without DOCO.',
        'It is built for one household. Public sign-up and shared hosting are not goals.',
      ],
    },
  },
  {
    id: 'aldren',
    name: 'ALDREN',
    line: 'A personal assistant for Windows\u00a011 that runs its model on your PC.',
    short: 'A voice assistant that runs on your own PC',
    summary:
      'Call it with a hotkey or type to it. It answers by voice, opens apps, works with files and keeps reminders, and the language model runs on the laptop itself. The model can only propose an action. Ordinary code then checks it, asks you if needed, runs it and logs it.',
    stack: ['C#', '.NET 10', 'WinUI 3', 'llama.cpp', 'sherpa-onnx', 'UI Automation', 'SQLite'],
    repo: gh('ALDREN'),
    status: 'In active development',
    limit: 'Spoken replies start about 2 seconds after you stop talking. The target was 1.5.',
    words: ['assistant', 'voice', 'local model', 'llm', 'jarvis', 'windows', 'security', 'safety'],
    study: {
      problem: [
        'An assistant that can operate your computer is useful and risky for the same reason. Models make mistakes, and the web pages and documents they read can manipulate them.',
        'It also had to work offline, on a laptop with 6 GB of graphics memory.',
      ],
      built: [
        'A background process that holds the assistant, and a separate WinUI 3 app for the small on-screen “island”, the conversation window and settings.',
        'Voice in and out, local chat, control of apps, windows and files, reminders and memory, all without a connection.',
        'Google Calendar, a Chrome extension and online research, each behind its own consent rules.',
        'An installer that updates from GitHub Releases, and 15 written decision records in the repository.',
      ],
      decisions: [
        {
          title: 'The model proposes, code decides',
          body: [
            'Letting a model call the operating system directly would have been quick to build and an unacceptable risk. Confirming everything would have been safe and unusable. So every action is a typed tool in one of five risk tiers, and a single gateway is the only way to run one.',
            'A tool can raise its own risk for particular arguments, such as pressing Send rather than Next. It can never lower it. If the audit log cannot be written, only read-only tools run.',
          ],
        },
        {
          title: 'I measured the clever approach, then dropped it',
          body: [
            'The first plan was to number every control in a screenshot and let the model choose one. On 30 captured windows it picked the right control 24% of the time, against a target of 80%.',
            'Now ordinary code looks for the control by name, first through Windows UI Automation and then in text read from the screen. Vision only chooses between a few candidates, so most “click this” requests never wait for the slowest step.',
          ],
        },
      ],
      limits: [
        'All planned features are written and testing is ongoing. A status page in the repository lists what is tested, partly working or blocked.',
        'In the November voice tests, replies to plain questions began about 2.0 to 2.3 seconds after the last word. The target of 1.5 seconds was missed.',
        'The wake word is not in the download. It is tuned to my voice, and in testing it woke by mistake about 16 times an hour. The hotkey does that job.',
        'It has not run on a PC without an NVIDIA card yet, and the installer is not code-signed.',
      ],
    },
  },
  {
    id: 'keybosho',
    name: 'KeyBoSho',
    line: 'Keyboard Studio for Windows: remap keys, build macros, switch profile by app.',
    short: 'Keys, shortcuts and macros for Windows',
    summary:
      'Make a key act as another, send a combination, run a macro or open a program, and let the profile change with the app you are using. A small engine works in the background, and every key goes back to normal when it stops.',
    stack: ['C#', '.NET 10', 'WPF', 'Win32'],
    repo: gh('KeyBoSho'),
    limit: 'AltGr layouts and running as administrator are written but not verified yet.',
    words: ['keyboard', 'remap', 'macro', 'shortcut', 'keyboard studio', 'windows', 'win32'],
    study: {
      problem: [
        'Windows can remap keys through a registry value, but only one key to one key, with administrator rights and a restart for each change. Combinations, macros and per-app profiles need something else.',
        'A program that sits between the keyboard and everything else must also fail safely. A stuck Ctrl key makes a computer hard to use.',
      ],
      built: [
        'A remapping core that contains no Windows code, so it can be unit tested on its own.',
        'A background engine with a tray icon that applies the mappings to every program.',
        'A settings app with an on-screen keyboard that lights up the key you press.',
        'An emergency stop (both Shift keys and Esc), and a warning before an essential key becomes unreachable.',
      ],
      decisions: [
        {
          title: 'What happened on key-down is undone on key-up',
          body: [
            'If the profile changes while you hold a key, looking up the mapping again on release would let go of the wrong key and leave the first one stuck. So the core records what it did when the key went down, and undoes exactly that when it comes up.',
          ],
        },
        {
          title: 'Tests that sit in front of the real engine',
          body: [
            'Windows calls keyboard hooks newest first. The end-to-end tests install a recorder and then start the real engine, so the recorder sees exactly what the engine lets through or injects. Test input uses F13 to F24 and is swallowed at the end, so it never reaches the program in focus.',
          ],
        },
      ],
      limits: [
        'The README reports 37 unit tests, 27 engine checks and 29 interface checks passing on Windows 11. It also lists what is not verified, including running as administrator, AltGr layouts and the tray menu.',
        'No remapping on the sign-in screen or in administrator prompts. Windows does not allow it for this kind of program.',
      ],
    },
  },
  {
    id: 'frenmot',
    name: 'Frenmot',
    line: 'French vocabulary practice that works offline.',
    short: 'French vocabulary, practised offline',
    summary:
      'Save words as you meet them, review each one just before you would forget it, and tap any word in your own texts to look it up. It conjugates about 7,000 verbs without a connection, and your words stay in your browser unless you turn on sync.',
    stack: ['JavaScript', 'IndexedDB', 'Service worker', 'Firebase for optional sync'],
    repo: gh('Frenmot'),
    live: 'https://frenmot.web.app',
    limit: 'Keys for the optional AI tutor are obfuscated in the browser, not encrypted.',
    words: ['french', 'vocabulary', 'verb', 'conjugation', 'spaced repetition', 'flashcard', 'offline'],
    study: {
      problem: [
        'Learning vocabulary usually means one app for flashcards, another for conjugation, and a dictionary tab beside whatever you are reading.',
        'Frenmot puts them together in the browser. No account is needed, and your words are kept on your device.',
      ],
      built: [
        'Spaced repetition with the SM-2 method, the one Anki uses, with undo and typed answers.',
        'A reader for pasted articles and PDFs. Tap a word to see its translation, its review status or the verb it comes from.',
        'Conjugation tables for every tense, computed on the device.',
        'Practice drills, a 300-word starter deck, and import and export.',
        'Optional sync between devices, and an optional tutor that uses your own API key.',
      ],
      decisions: [
        {
          title: 'Guess the verb, then prove it',
          body: [
            'To find that “préfère” comes from “préférer”, the code strips endings, undoes spelling changes and collects possible verbs. It then conjugates each candidate and keeps only those that really produce the word, so every answer shown is a real form.',
            'During development the tables were compared with the Verbiste data. 6,949 of 6,970 verbs match in every simple tense.',
          ],
        },
        {
          title: 'Syncing twice must change nothing',
          body: [
            'Each word is its own document, and the later edit wins. Deletions leave a marker, so an old device cannot bring a word back. If the same word was added on two devices, the copy with more reviews is kept. The merge rules are plain functions, so they are tested without Firebase.',
          ],
        },
      ],
      limits: [
        'API keys for the tutor are obfuscated in browser storage, not encrypted. The README and the privacy page say so.',
        'Without an account, clearing the browser’s site data deletes your words. The app has a backup export for that.',
      ],
    },
  },
  {
    id: 'atmoxis',
    name: 'Atmoxis',
    line: 'A weather app that reads like a printed almanac.',
    short: 'The weather as a printed almanac',
    summary:
      'Current conditions, the next 24 hours, the week and the air quality for any city, set in ink on paper with pressure-chart contours. The charts, the gauge and the moving sky are all SVG drawn for this project, and a written design file sets the rules for how it looks and moves.',
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind', 'Open-Meteo API'],
    repo: gh('Atmoxis'),
    live: 'https://atmoxis.vercel.app',
    limit: 'The repository has lint and build checks, but no automated tests yet.',
    words: ['weather', 'forecast', 'almanac', 'design', 'frontend', 'front-end'],
  },
];

export const more: Project[] = [
  {
    id: 'interactive-fiction',
    name: 'Interactive Fiction',
    line: 'Write and play branching stories in the browser.',
    summary:
      'I built the stories, scenes and editor, and the check that a story holds together before it is published. Krishna built the choices, the player and the rules for legal moves.',
    stack: ['Node.js', 'Express', 'Prisma', 'SQLite'],
    repo: gh('Interactive-FICTION'),
    status: 'Class project, in progress',
    credit: 'With Krishna Bansal',
    words: ['story', 'krishna', 'team', 'teammate', 'together', 'class project', 'school project', 'group'],
  },
  {
    id: 'briefy',
    name: 'Briefy',
    line: 'A self-hosted daily briefing.',
    summary: 'Collects news from sites and feeds, summarises the best of it and sends a daily brief on Telegram.',
    stack: ['Python', 'FastAPI', 'JavaScript'],
    repo: gh('Briefy'),
    words: ['news', 'briefing', 'telegram', 'rss'],
  },
  {
    id: 'selfreign',
    name: 'SelfReign',
    line: 'A habit recovery app for Android that never goes online.',
    summary: 'Tracks clean time and allows for slips. It has no internet permission, and recovery data is encrypted.',
    stack: ['Kotlin', 'Jetpack Compose'],
    repo: gh('SelfReign'),
    words: ['habit', 'android', 'mobile'],
  },
  {
    id: 'screendusk',
    name: 'ScreenDusk',
    line: 'Dims Windows screens in software.',
    summary: 'A dark overlay you can click through, for one or more monitors, with a tray icon and global hotkeys.',
    stack: ['C#', '.NET 8', 'WPF'],
    repo: gh('ScreenDusk'),
    words: ['dim', 'dimming', 'overlay', 'monitor', 'brightness'],
  },
  {
    id: 'nexiva',
    name: 'Nexiva',
    line: 'A routine planner built on time blocking.',
    summary: 'For Android and web. Sign-in, data and security rules are done. The timeline is a first version.',
    stack: ['Flutter', 'Dart', 'Firebase'],
    repo: gh('Nexiva'),
    status: 'Early version',
    words: ['routine', 'planner', 'time blocking'],
  },
  {
    id: 'april',
    name: 'April',
    line: 'A voice assistant that mixes local and cloud models.',
    summary: 'A local model works out what you want. A cloud model takes the harder questions, with fallbacks.',
    stack: ['Python', 'Ollama', 'Groq'],
    repo: gh('April'),
    status: 'Experiment',
    words: ['voice assistant'],
  },
  {
    id: 'gtfu',
    name: 'GTFU',
    line: 'A countdown to beat procrastination.',
    summary: 'Press the button, and when the timer reaches zero you get up. It keeps a lifetime count.',
    stack: ['TypeScript', 'React Native', 'Expo', 'Firebase'],
    repo: gh('GTFU'),
    words: ['procrastination', 'countdown', 'timer'],
  },
];

export const allProjects: Project[] = [...featured, ...more];

export type ProjectWithStudy = Project & { study: Study };
export const studies = featured.filter((p): p is ProjectWithStudy => p.study !== undefined);

export function projectById(id: string): Project {
  const found = allProjects.find((p) => p.id === id);
  if (!found) throw new Error(`No project with the id "${id}" in src/data/projects.ts`);
  return found;
}

/** Where a project lives on this site. */
export const projectHref = (p: Project) => (p.study ? `/work/${p.id}/` : `/#${p.id}`);
