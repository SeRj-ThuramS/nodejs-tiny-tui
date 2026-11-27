import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ANSI, stripAnsi, visibleLength, truncateAnsi, padRight, padLeft } from '../src/ansi.js';

describe('ANSI & String Utilities', () => {
    it('applies single and chained styles properly', () => {
        const single = ANSI.red('Error');
        assert.equal(single, '\x1b[31mError\x1b[0m');

        const chained = ANSI.bold.bgBlue.brightWhite('Title');
        assert.equal(chained, '\x1b[1;44;97mTitle\x1b[0m');
    });

    it('preserves outer background when nested styles reset', () => {
        const nested = ANSI.bgBlue(`Start ${ANSI.red('Mid')} End`);
        assert.equal(nested, '\x1b[44mStart \x1b[31mMid\x1b[0m\x1b[44m End\x1b[0m');
    });

    it('calculates visible length ignoring ANSI escape sequences', () => {
        const styled = ANSI.bold.green('Hello');
        assert.equal(stripAnsi(styled), 'Hello');
        assert.equal(visibleLength(styled), 5);
    });

    it('truncates and pads strings accurately', () => {
        assert.equal(truncateAnsi('Hello World', 5), 'Hell…');
        assert.equal(truncateAnsi('Hi', 5), 'Hi');
        assert.equal(visibleLength(padRight(ANSI.cyan('Hi'), 5)), 5);
        assert.equal(visibleLength(padLeft(ANSI.cyan('Hi'), 5)), 5);
    });
});
