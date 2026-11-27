import { Component } from '../tui.js';
import { ANSI, visibleLength, truncateAnsi, padRight } from '../ansi.js';
import { renderNode } from './renderNode.js';

export class Box extends Component {
    render(availWidth = 46, availHeight) {
        const {
            title = '',
            children = [],
            width = availWidth,
            height = availHeight,
            scrollBottom = false,
            borderColor = (str) => str,
        } = this.props;

        const innerWidth = Math.max(4, width - 4);
        const cleanTitle = title ? ` ${title} ` : '';
        const titleLen = visibleLength(cleanTitle);

        // Если заголовок уже содержит ANSI-коды, не перезаписываем его стиль
        const styledTitle = String(title).includes('\x1b[')
            ? cleanTitle
            : ANSI.bold(cleanTitle);

        const topBorder =
            borderColor('┌─') +
            styledTitle +
            borderColor(`${'─'.repeat(Math.max(0, width - 3 - titleLen))}┐`);

        const bottomBorder = borderColor(`└${'─'.repeat(Math.max(0, width - 2))}┘`);

        const innerHeight = typeof height === 'number' ? Math.max(1, height - 2) : undefined;
        const contentLines = children.flatMap((child) => renderNode(child, innerWidth, innerHeight));

        const targetRows = innerHeight ?? contentLines.length;
        const visibleLines = scrollBottom && contentLines.length > targetRows
            ? contentLines.slice(-targetRows)
            : contentLines;

        const leftWall = borderColor('│ ');
        const rightWall = borderColor(' │');

        const body = [];
        for (let i = 0; i < targetRows; i++) {
            const line = visibleLines[i] || '';
            const clipped = truncateAnsi(line, innerWidth);
            const padded = padRight(clipped, innerWidth);
            body.push(`${leftWall}${padded}${rightWall}`);
        }

        return [topBorder, ...body, bottomBorder];
    }
}
