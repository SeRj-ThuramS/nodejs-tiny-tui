import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { visibleLength, stripAnsi } from '../src/ansi.js';
import { Box, Flex, Row, Column, SelectList, Page, PageManager } from '../src/index.js';

describe('TUI Components', () => {
    it('Box renders exact width, height and scrollBottom', () => {
        const box = new Box({
            title: 'LOGS',
            width: 20,
            height: 4, // 2 borders + 2 content rows
            scrollBottom: true,
            children: ['Line 1', 'Line 2', 'Line 3'],
        });

        const lines = box.render();
        assert.equal(lines.length, 4);
        assert.equal(visibleLength(lines[0]), 20);
        assert.equal(stripAnsi(lines[1]), '│ Line 2           │');
        assert.equal(stripAnsi(lines[2]), '│ Line 3           │');
        assert.equal(visibleLength(lines[3]), 20);
    });

    it('Flex distributes space proportionally in Row and Column', () => {
        const layout = new Column({
            width: 31,
            height: 5,
            children: [
                new Box({ title: 'TOP', children: ['Header'] }), // auto height = 3
                new Row({
                    flex: 1, // remaining height = 2
                    gap: 1,
                    children: [
                        new Box({ flex: 1, children: ['L'] }), // width = 10
                        new Box({ flex: 2, children: ['R'] }), // width = 20
                    ],
                }),
            ],
        });

        const output = layout.render(31, 5);
        assert.equal(output.length, 5);
        assert.equal(visibleLength(output[0]), 31);
        assert.equal(visibleLength(output[3]), 31);
    });

    it('SelectList navigates with arrows and triggers onSelect', () => {
        let selected = null;
        const list = new SelectList({
            items: ['First', 'Second', 'Third'],
            onSelect: (val) => { selected = val; },
        });

        list.onKey({ name: 'down' });
        list.onKey({ name: 'down' });
        list.onKey({ name: 'return' });

        assert.equal(selected, 'Third');

        list.onKey({ name: 'down' }); // wraps around to index 0
        assert.equal(list.state.selectedIndex, 0);
    });

    it('PageManager isolates hotkeys to the active page', () => {
        let page1Triggered = 0;
        let page2Triggered = 0;

        class TestPage extends Page {
            render() { return [this.props.name]; }
        }

        const p1 = new TestPage({
            name: 'P1',
            hotkeys: [{ key: 'a', label: 'Act 1', action: () => { page1Triggered++; } }],
        });
        const p2 = new TestPage({
            name: 'P2',
            hotkeys: [{ key: 'b', label: 'Act 2', action: () => { page2Triggered++; } }],
        });

        const manager = new PageManager({
            initialPage: 'first',
            pages: { first: p1, second: p2 },
        });

        // Key 'b' belongs to second page, should be ignored on first
        manager.handleKey({ name: 'b' });
        assert.equal(page2Triggered, 0);

        // Key 'a' belongs to active first page
        manager.handleKey({ name: 'a' });
        assert.equal(page1Triggered, 1);

        // Switch page and test again
        manager.goTo('second');
        manager.handleKey({ name: 'b' });
        assert.equal(page2Triggered, 1);
    });
});
