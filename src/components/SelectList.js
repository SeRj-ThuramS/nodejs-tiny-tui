import { Component } from '../tui.js';
import { ANSI, truncateAnsi, padRight } from '../ansi.js';

export class SelectList extends Component {
    constructor(props) {
        super(props);
        this.state = { selectedIndex: 0 };
    }

    onKey(key) {
        const { items = [], onSelect } = this.props;
        if (!items.length) return;

        if (key.name === 'up') {
            const next = (this.state.selectedIndex - 1 + items.length) % items.length;
            this.setState({ selectedIndex: next });
        } else if (key.name === 'down') {
            const next = (this.state.selectedIndex + 1) % items.length;
            this.setState({ selectedIndex: next });
        } else if (key.name === 'return' && onSelect) {
            onSelect(items[this.state.selectedIndex]);
        }
    }

    render(availWidth = 30) {
        const { items = [] } = this.props;
        const textWidth = Math.max(5, availWidth - 4);

        return items.map((item, idx) => {
            const isSelected = idx === this.state.selectedIndex;
            const prefix = isSelected ? ANSI.cyan('> ') : '  ';
            const clipped = truncateAnsi(String(item), textWidth);
            const padded = padRight(clipped, textWidth);
            const label = isSelected ? ANSI.inverse(` ${padded} `) : ` ${padded} `;
            return `${prefix}${label}`;
        });
    }
}
