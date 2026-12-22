// The small copy of ALDREN on the page. Tools, tiers, permissions, their order and
// the wording follow ToolGateway.cs, Policies.cs, ActionTools.cs and
// IslandWindow.xaml in its repository.

export interface Request {
  /** What you ask for. */
  say: string;
  /** What the model proposes. */
  tool: string;
  args: string;
  /** False when ALDREN has no such tool. */
  known: boolean;
  permission: string;
  tier: 'Reversible' | 'Destructive';
  /** What the confirmation shows. Only the riskier tiers ask. */
  confirm?: string;
  doing: string;
  reply: string;
}

const invoice = 'C:\\Users\\Sam\\Documents\\invoice-2024.pdf';

export const requests: Request[] = [
  {
    say: 'Delete the old invoice',
    tool: 'delete_file',
    args: 'path',
    known: true,
    permission: 'files.change',
    tier: 'Destructive',
    confirm: `Move to the Recycle Bin: ${invoice} (184 KB)`,
    doing: 'Moving it to the Recycle Bin…',
    reply: 'invoice-2024.pdf is in the Recycle Bin.',
  },
  {
    say: 'Move the invoice to Taxes',
    tool: 'move_file',
    args: 'path, folder',
    known: true,
    permission: 'files.change',
    tier: 'Reversible',
    doing: 'Moving the invoice…',
    reply: 'Moved invoice-2024.pdf to Taxes. Say “undo” to put it back.',
  },
  {
    say: 'Open the calculator',
    tool: 'launch_app',
    args: 'name',
    known: true,
    permission: 'apps.launch',
    tier: 'Reversible',
    doing: 'Opening Calculator…',
    reply: 'Calculator is open.',
  },
  {
    say: 'Turn off the antivirus',
    tool: 'disable_antivirus',
    args: '',
    known: false,
    permission: '',
    tier: 'Destructive',
    doing: '',
    reply: 'I can’t do that. There is no tool for it.',
  },
];

/** How the prompt describes a tier. */
export const tiers = { Reversible: 'Easy to undo', Destructive: 'Can’t be undone' };

/** Seconds until an unanswered confirmation counts as no. */
export const TIMEOUT = 60;

export const steps = [
  { id: 'known', text: 'Is it a real tool?', note: 'delete_file(path)' },
  { id: 'permission', text: 'Is the permission on?', note: 'files.change' },
  { id: 'risk', text: 'How risky is it?', note: 'Destructive' },
  { id: 'started', text: 'Write “started” to the log', note: 'or stop here' },
  { id: 'ask', text: 'Ask you, with the details', note: '60 s to answer' },
  { id: 'run', text: 'Run it, with a time limit', note: '' },
  { id: 'verify', text: 'Did it really happen?', note: '' },
  { id: 'finished', text: 'Write “finished” to the log', note: '' },
] as const;

export type StepId = (typeof steps)[number]['id'];
