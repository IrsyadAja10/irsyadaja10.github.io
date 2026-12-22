// Skills by area. They come from the CV, except the second group: the projects
// use those, and the CV does not list them yet.
//
// `proof` is the id of a project in projects.ts whose repository uses the
// skill, and `where` says how. A skill without proof is listed plainly.

export interface Skill {
  name: string;
  proof?: string;
  where?: string;
}

export interface SkillGroup {
  area: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    area: 'Development',
    skills: [
      { name: 'Python', proof: 'doco', where: 'the whole server' },
      { name: 'React', proof: 'atmoxis', where: 'the interface' },
      { name: 'Node.js', proof: 'interactive-fiction', where: 'the Express server' },
      { name: 'SQL', proof: 'doco', where: 'SQLite with full-text search' },
      { name: 'HTML and CSS', proof: 'frenmot', where: 'no framework, no build step' },
      { name: 'Tailwind', proof: 'atmoxis', where: 'all the styling' },
      { name: 'Flutter and Dart', proof: 'nexiva', where: 'one app for Android and web' },
      { name: 'PHP' },
      { name: 'MySQL and MariaDB' },
    ],
  },
  {
    area: 'Also used in my projects',
    skills: [
      { name: 'C# and .NET', proof: 'aldren', where: 'the assistant and its app' },
      { name: 'WPF and Win32', proof: 'keybosho', where: 'settings app and keyboard hook' },
      { name: 'TypeScript', proof: 'atmoxis', where: 'typed weather client' },
      { name: 'Kotlin', proof: 'selfreign', where: 'Jetpack Compose app' },
      { name: 'FastAPI', proof: 'doco', where: 'the HTTP API' },
      { name: 'OpenCV', proof: 'doco', where: 'finding a page in a photo' },
      { name: 'Docker', proof: 'doco', where: 'one container to run it all' },
    ],
  },
  {
    area: 'AI integration',
    skills: [
      { name: 'Building models into apps', proof: 'aldren', where: 'a local model with limits' },
      { name: 'Prompt engineering', proof: 'briefy', where: 'choosing and summarising news' },
      { name: 'LLM token optimisation' },
    ],
  },
  {
    area: 'Servers and hosting',
    skills: [
      { name: 'Linux command line', proof: 'briefy', where: 'runs as a systemd service' },
      { name: "Let’s Encrypt SSL", proof: 'doco', where: 'https on a home network' },
      { name: 'Automated backups', proof: 'doco', where: 'other disks and Google Drive' },
      { name: 'AWS (EC2, S3)' },
      { name: 'Cloudflare DNS' },
      { name: 'cPanel and WHM' },
    ],
  },
  {
    area: 'Working with others',
    skills: [
      { name: 'Git and GitHub', proof: 'interactive-fiction', where: 'branches and pull requests for two' },
      { name: 'Agile and Scrum' },
      { name: 'Technical support for clients' },
      { name: 'Ticketing' },
    ],
  },
];
