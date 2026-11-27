import { Component } from '../tui.js';
import { visibleLength, truncateAnsi, padRight } from '../ansi.js';
import { renderNode } from './renderNode.js';

export class Flex extends Component {
    render(availWidth, availHeight) {
        const {
            direction = 'row',
            gap = 0,
            children = [],
            width = availWidth,
            height = availHeight,
        } = this.props;

        const items = children.filter((c) => c !== null && c !== undefined);
        if (!items.length) return [];

        const isRow = direction === 'row';
        const mainTotal = isRow ? (width ?? 80) : (height ?? 24);
        const explicitCross = isRow ? height : width;
        const totalGap = gap * Math.max(0, items.length - 1);

        let fixedMain = 0;
        let totalFlex = 0;

        // 1. Замеряем фиксированные и автоматические размеры по главной оси
        const meta = items.map((item) => {
            const props = item?.props || {};
            const flex = props.flex || 0;
            const explicitSize = isRow ? props.width : props.height;

            if (flex > 0) {
                totalFlex += flex;
                return { item, flex, size: 0 };
            }

            if (typeof explicitSize === 'number') {
                fixedMain += explicitSize;
                return { item, flex: 0, size: explicitSize };
            }

            // Передаём undefined по обеим незафиксированным осям для честного замера контента
            const lines = renderNode(
                item,
                isRow ? undefined : explicitCross,
                isRow ? explicitCross : undefined
            );
            const autoSize = isRow
                ? Math.max(1, ...lines.map(visibleLength))
                : Math.max(1, lines.length);

            fixedMain += autoSize;
            return { item, flex: 0, size: autoSize };
        });

        // 2. Распределяем оставшееся пространство между flex-элементами
        const freeSpace = Math.max(0, mainTotal - fixedMain - totalGap);
        let allocatedFlex = 0;
        let flexCountSeen = 0;
        const flexItemsCount = meta.filter((m) => m.flex > 0).length;

        for (const m of meta) {
            if (m.flex > 0) {
                flexCountSeen++;
                if (flexCountSeen === flexItemsCount) {
                    m.size = Math.max(1, freeSpace - allocatedFlex);
                } else {
                    m.size = Math.max(1, Math.floor((freeSpace * m.flex) / totalFlex));
                    allocatedFlex += m.size;
                }
            }
        }

        // 3. Рендерим каждый дочерний элемент
        if (isRow) {
            // Если высота ряда не задана явно (замер), считаем её по самому высокому элементу
            const rawCols = meta.map(({ item, size }) => renderNode(item, size, explicitCross));
            const crossTotal = explicitCross ?? Math.max(1, ...rawCols.map((c) => c.length));

            const renderedCols = rawCols.map((lines, idx) => {
                const colWidth = meta[idx].size;
                const result = [];
                for (let r = 0; r < crossTotal; r++) {
                    const rawLine = lines[r] || '';
                    result.push(padRight(truncateAnsi(rawLine, colWidth), colWidth));
                }
                return result;
            });

            const spacer = ' '.repeat(gap);
            const output = [];
            for (let r = 0; r < crossTotal; r++) {
                output.push(renderedCols.map((col) => col[r]).join(spacer));
            }
            return output;
        } else {
            const crossTotal = explicitCross ?? 80;
            const output = [];
            meta.forEach(({ item, size }, idx) => {
                const lines = renderNode(item, crossTotal, size);
                for (let r = 0; r < size; r++) {
                    output.push(lines[r] || '');
                }
                if (gap > 0 && idx < meta.length - 1) {
                    for (let g = 0; g < gap; g++) output.push('');
                }
            });
            return output;
        }
    }
}

export class Row extends Flex {
    constructor(props) {
        super({ ...props, direction: 'row' });
    }
}

export class Column extends Flex {
    constructor(props) {
        super({ ...props, direction: 'column' });
    }
}
