// The keyboard in the KeyBoSho section. Positions, in key widths, follow
// KeyboardLayout.cs in its repository. The settings are the two sample profiles
// that App.xaml.cs loads for its own screenshots.

export const UNITS = { width: 22.5, height: 6.25 };

export interface Key {
  /** KeyboardEvent.code */
  code: string;
  name: string;
  /** What is printed on the key. */
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** What a remapped key does instead, short enough to print on it. */
  does?: string;
  off?: boolean;
  /** Part of a shortcut or a macro. Marked with a dot. */
  shortcut?: boolean;
  /** What the key does, in a sentence. */
  says: string;
  /** What it does in the Gaming profile, where that profile changes it. */
  gaming?: string;
}

const NORMAL = 'Not remapped. The key works normally.';

const sample: Record<string, Pick<Key, 'does' | 'off' | 'shortcut' | 'says' | 'gaming'>> = {
  CapsLock: { does: 'Ctrl', says: 'Acts as Left Ctrl.' },
  AltRight: { does: 'Tasks', says: 'Sends Ctrl + Shift + Esc, which opens the Task Manager.' },
  ContextMenu: { does: 'Off', off: true, says: 'Disabled. Pressing it does nothing.' },
  F9: { shortcut: true, says: 'Opens the calculator.' },
  KeyD: { shortcut: true, says: 'With Ctrl and Shift, it runs a macro that duplicates a line.' },
  KeyG: { shortcut: true, says: 'With Ctrl and Alt, it switches to the Gaming profile.' },
  KeyJ: { shortcut: true, says: 'With Ctrl, it moves down.' },
  KeyK: { shortcut: true, says: 'With Ctrl, it moves up.' },
  KeyS: { shortcut: true, says: 'With Ctrl and Alt, it types an email signature.' },
  MetaLeft: { says: 'Not remapped. The Gaming profile turns it off.', gaming: 'Disabled in the Gaming profile.' },
};

type Row = [code: string, text: string, width?: number, name?: string][];
const row = (x: number, y: number, keys: Row): Key[] =>
  keys.map(([code, text, w = 1, name = text]) => {
    const key: Key = { code, name, text, x, y, w, h: 1, ...(sample[code] ?? { says: NORMAL }) };
    x += w;
    return key;
  });
const letters = (s: string): Row => [...s].map((c) => [`Key${c}`, c]);
const pad = (...n: string[]): Row => n.map((c) => [`Numpad${c}`, c, 1, `Numpad ${c}`]);
const f = (from: number): Row => [0, 1, 2, 3].map((i) => [`F${from + i}`, `F${from + i}`]);
const tall = (key: Key[]) => key.map((k) => ({ ...k, h: 2 }));

export const board: Key[] = [
  ...row(0, 0, [['Escape', 'Esc']]),
  ...row(2, 0, f(1)),
  ...row(6.5, 0, f(5)),
  ...row(11, 0, f(9)),
  ...row(15.25, 0, [['PrintScreen', 'PrtSc'], ['ScrollLock', 'ScrLk'], ['Pause', 'Pause']]),

  ...row(0, 1.25, [
    ['Backquote', '`'],
    ...[...'1234567890'].map((d): Row[number] => [`Digit${d}`, d]),
    ['Minus', '-'],
    ['Equal', '='],
    ['Backspace', 'Backspace', 2],
  ]),
  ...row(15.25, 1.25, [['Insert', 'Ins', 1, 'Insert'], ['Home', 'Home'], ['PageUp', 'PgUp', 1, 'Page Up']]),
  ...row(18.5, 1.25, [
    ['NumLock', 'Num', 1, 'Num Lock'],
    ['NumpadDivide', '/', 1, 'Numpad /'],
    ['NumpadMultiply', '*', 1, 'Numpad *'],
    ['NumpadSubtract', '-', 1, 'Numpad -'],
  ]),

  ...row(0, 2.25, [['Tab', 'Tab', 1.5], ...letters('QWERTYUIOP'), ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\', 1.5]]),
  ...row(15.25, 2.25, [['Delete', 'Del', 1, 'Delete'], ['End', 'End'], ['PageDown', 'PgDn', 1, 'Page Down']]),
  ...row(18.5, 2.25, pad('7', '8', '9')),
  ...tall(row(21.5, 2.25, [['NumpadAdd', '+', 1, 'Numpad +']])),

  ...row(0, 3.25, [['CapsLock', 'Caps Lock', 1.75], ...letters('ASDFGHJKL'), ['Semicolon', ';'], ['Quote', "'"], ['Enter', 'Enter', 2.25]]),
  ...row(18.5, 3.25, pad('4', '5', '6')),

  ...row(0, 4.25, [['ShiftLeft', 'Shift', 2.25, 'Left Shift'], ...letters('ZXCVBNM'), ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 2.75, 'Right Shift']]),
  ...row(16.25, 4.25, [['ArrowUp', '↑', 1, 'Up']]),
  ...row(18.5, 4.25, pad('1', '2', '3')),
  ...tall(row(21.5, 4.25, [['NumpadEnter', '↵', 1, 'Numpad Enter']])),

  ...row(0, 5.25, [
    ['ControlLeft', 'Ctrl', 1.25, 'Left Ctrl'],
    ['MetaLeft', 'Win', 1.25, 'Left Windows'],
    ['AltLeft', 'Alt', 1.25, 'Left Alt'],
    ['Space', '', 6.25, 'Space'],
    ['AltRight', 'Alt', 1.25, 'Right Alt'],
    ['MetaRight', 'Win', 1.25, 'Right Windows'],
    ['ContextMenu', 'Menu', 1.25],
    ['ControlRight', 'Ctrl', 1.25, 'Right Ctrl'],
  ]),
  ...row(15.25, 5.25, [['ArrowLeft', '←', 1, 'Left'], ['ArrowDown', '↓', 1, 'Down'], ['ArrowRight', '→', 1, 'Right']]),
  ...row(18.5, 5.25, [['Numpad0', '0', 2, 'Numpad 0'], ['NumpadDecimal', '.', 1, 'Numpad .']]),
];

/** The keys the sample profile changes, for screens too small for a whole keyboard. */
export const changed = ['CapsLock', 'AltRight', 'ContextMenu', 'F9', 'KeyD', 'KeyG', 'KeyJ', 'KeyK', 'KeyS', 'MetaLeft'].map(
  (code) => board.find((k) => k.code === code)!,
);
