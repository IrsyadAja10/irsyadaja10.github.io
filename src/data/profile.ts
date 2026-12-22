// Facts about Justin. They come from the CV, apart from the email address and
// `lookingFor`, which he gave for this site.
// Edit this file to change the introduction, contact links, jobs or studies.

export const profile = {
  name: "Justin D'Costa",
  /** Completes the sentence that starts with the name. */
  headline: 'builds software that runs on your own machine.',
  /** The few words above the name on the cover. */
  dateline: 'Computer science student in Paris',
  intro:
    "I’m a computer science student at EPITA in Paris. I write self-hosted servers, Windows apps and offline web apps, from the first design note to the tests.",
  availability: 'Available immediately.',
  /** The role you want. Empty shows nothing. */
  lookingFor: 'Open to internships, alternance and jobs.',
  pageTitle: "Justin D'Costa, developer and computer science student",
  description:
    "Justin D'Costa studies computer science at EPITA in Paris and builds self-hosted servers, Windows apps and offline web apps. Projects, skills and contact.",
};

/** Both lines together, for wherever the site says when he can start. */
export const availability = [profile.availability, profile.lookingFor].filter(Boolean).join(' ');

export const contact = {
  /** Set to '' to remove the address from the whole site. */
  email: 'justindcostaofficial@gmail.com',
  linkedin: { label: 'linkedin.com/in/justindcosta', url: 'https://www.linkedin.com/in/justindcosta' },
  github: { label: 'github.com/JustinDCosta', url: 'https://github.com/JustinDCosta' },
};

export interface Entry {
  when: string;
  title: string;
  where?: string;
  detail?: string;
}

export const education: Entry[] = [
  {
    when: 'Sept 2025 to 2028',
    title: "Bachelor’s in computer science",
    where: 'EPITA, Paris',
    detail: 'In progress.',
  },
  {
    when: 'Sept 2024 to Apr 2025',
    title: "Diplôme universitaire d’études françaises (DUEF)",
    where: 'Université Savoie Mont Blanc, Chambéry',
    detail: 'University diploma in French studies.',
  },
  {
    when: '2023 to 2024',
    title: 'Cambridge A-Levels',
    where: 'Academia, Dhaka, Bangladesh',
  },
];

export const experience: Entry[] = [
  {
    when: '2023 to 2025',
    title: 'Private tutor',
    detail: 'Taught maths, physics and English.',
  },
  {
    when: '2020 to 2025',
    title: 'Freelance video editor',
    detail: 'Ran post-production from start to finish and coordinated projects with international clients.',
  },
];

export interface Language {
  name: string;
  /** The language's name in its own script. */
  own: string;
  lang: string;
  level: string;
}

export const languages: Language[] = [
  { name: 'Bengali', own: 'বাংলা', lang: 'bn', level: 'Native' },
  { name: 'English', own: 'English', lang: 'en', level: 'Bilingual' },
  { name: 'Hindi', own: 'हिन्दी', lang: 'hi', level: 'Fluent' },
  { name: 'Urdu', own: 'اردو', lang: 'ur', level: 'Fluent' },
  { name: 'French', own: 'Français', lang: 'fr', level: 'Intermediate (B1)' },
];
