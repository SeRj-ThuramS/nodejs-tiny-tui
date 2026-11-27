const ESC = '\x1b';

export const CTRL = {
    altScreenOn: `${ESC}[?1049h`,
    altScreenOff: `${ESC}[?1049l`,
    cursorHide: `${ESC}[?25l`,
    cursorShow: `${ESC}[?25h`,
    cursorHome: `${ESC}[H`,
    clearScreen: `${ESC}[2J${ESC}[H`,
    clearLineEnd: `${ESC}[K`,
};

const CODES = {
    // Модификаторы текста
    bold: 1,
    dim: 2,
    underline: 4,
    blink: 5,
    inverse: 7,
    hidden: 8,

    // 8 базовых цветов текста (стандартные TTY)
    black: 30,
    red: 31,
    green: 32,
    yellow: 33,
    blue: 34,
    magenta: 35,
    cyan: 36,
    white: 37,

    // 8 ярких цветов текста (VGA Bright)
    gray: 90,
    brightRed: 91,
    brightGreen: 92,
    brightYellow: 93,
    brightBlue: 94,
    brightMagenta: 95,
    brightCyan: 96,
    brightWhite: 97,

    // 8 базовых цветов фона
    bgBlack: 40,
    bgRed: 41,
    bgGreen: 42,
    bgYellow: 43,
    bgBlue: 44,
    bgMagenta: 45,
    bgCyan: 46,
    bgWhite: 47,

    // 8 ярких цветов фона
    bgGray: 100,
    bgBrightRed: 101,
    bgBrightGreen: 102,
    bgBrightYellow: 103,
    bgBrightBlue: 104,
    bgBrightMagenta: 105,
    bgBrightCyan: 106,
    bgBrightWhite: 107,
};

function applyCodes(codes, str) {
    const text = String(str);
    if (!codes.length) return text;
    const open = `${ESC}[${codes.join(';')}m`;
    const close = `${ESC}[0m`;
    const safeText = text.replaceAll(close, `${close}${open}`);
    return `${open}${safeText}${close}`;
}

function createStyleBuilder(activeCodes = []) {
    const fn = (str) => applyCodes(activeCodes, str);

    return new Proxy(fn, {
        get(target, prop) {
            if (prop in CODES) {
                return createStyleBuilder([...activeCodes, CODES[prop]]);
            }
            return target[prop];
        },
    });
}

/**
 * @typedef {(str: string | number) => string} AnsiFn
 *
 * @typedef {AnsiFn & {
 *   bold: AnsiChain,
 *   dim: AnsiChain,
 *   underline: AnsiChain,
 *   blink: AnsiChain,
 *   inverse: AnsiChain,
 *   hidden: AnsiChain,
 *   black: AnsiChain,
 *   red: AnsiChain,
 *   green: AnsiChain,
 *   yellow: AnsiChain,
 *   blue: AnsiChain,
 *   magenta: AnsiChain,
 *   cyan: AnsiChain,
 *   white: AnsiChain,
 *   gray: AnsiChain,
 *   brightRed: AnsiChain,
 *   brightGreen: AnsiChain,
 *   brightYellow: AnsiChain,
 *   brightBlue: AnsiChain,
 *   brightMagenta: AnsiChain,
 *   brightCyan: AnsiChain,
 *   brightWhite: AnsiChain,
 *   bgBlack: AnsiChain,
 *   bgRed: AnsiChain,
 *   bgGreen: AnsiChain,
 *   bgYellow: AnsiChain,
 *   bgBlue: AnsiChain,
 *   bgMagenta: AnsiChain,
 *   bgCyan: AnsiChain,
 *   bgWhite: AnsiChain,
 *   bgGray: AnsiChain,
 *   bgBrightRed: AnsiChain,
 *   bgBrightGreen: AnsiChain,
 *   bgBrightYellow: AnsiChain,
 *   bgBrightBlue: AnsiChain,
 *   bgBrightMagenta: AnsiChain,
 *   bgBrightCyan: AnsiChain,
 *   bgBrightWhite: AnsiChain,
 * }} AnsiChain
 */

/** @type {AnsiChain & { reset: string, style: (styles: keyof typeof CODES | Array<keyof typeof CODES>, str: string | number) => string }} */
export const ANSI = createStyleBuilder();
ANSI.reset = `${ESC}[0m`;
ANSI.style = (styles, str) => {
    const list = Array.isArray(styles) ? styles : [styles];
    const codes = list.map((s) => CODES[s]).filter(Boolean);
    return applyCodes(codes, str);
};

// Утилиты для работы со строками, содержащими ANSI-коды
const ANSI_REGEX = /\x1b\[[0-9;]*m/g;

export const stripAnsi = (str) => String(str).replace(ANSI_REGEX, '');
export const visibleLength = (str) => stripAnsi(str).length;

export function truncateAnsi(str, maxLen) {
    if (visibleLength(str) <= maxLen) return str;
    const plain = stripAnsi(str);
    return maxLen <= 1 ? plain.slice(0, maxLen) : plain.slice(0, maxLen - 1) + '…';
}

export function padRight(str, len) {
    const vLen = visibleLength(str);
    return vLen >= len ? str : str + ' '.repeat(len - vLen);
}

export function padLeft(str, len) {
    const vLen = visibleLength(str);
    return vLen >= len ? str : ' '.repeat(len - vLen) + str;
}
