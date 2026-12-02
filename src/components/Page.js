import { Component } from '../tui.js';
import { ANSI } from '../ansi.js';
import { renderNode } from './renderNode.js';

export class Page extends Component {
    constructor(props = {}) {
        super(props);
        this.hotkeys = props.hotkeys || [];
    }

    setHotkeys(hotkeys) {
        this.hotkeys = hotkeys;
    }

    renderHotkeys(separator = '   ') {
        if (!this.hotkeys.length) return '';
        return ' ' + this.hotkeys
            .map((hk) => `${ANSI.bold.bgBlue.brightWhite(` ${hk.key.toUpperCase()} `)} ${hk.label}`)
            .join(separator);
    }

    onKey(key) {
        if (!key) return;
        for (const hk of this.hotkeys) {
            if (hk.key.toLowerCase() === key.name?.toLowerCase() && typeof hk.action === 'function') {
                hk.action(key);
                return;
            }
        }
    }

    /**
     * @param {number} [width]
     * @param {number} [height]
     * @returns {string[]}
     */
    render(width, height) {
        return [];
    }
}

export class PageManager extends Component {
    constructor(props = {}) {
        super(props);
        const { pages = {}, initialPage = Object.keys(pages)[0] } = props;
        this.pages = pages;

        for (const page of Object.values(this.pages)) {
            page._onUpdate = () => this._notifyUpdate();
        }

        this.state = {
            current: initialPage,
        };
    }

    goTo(pageName) {
        if (this.pages[pageName]) {
            this.setState({ current: pageName });
        }
    }

    handleKey(key) {
        this.onKey(key);
        const activePage = this.pages[this.state.current];
        if (activePage) {
            activePage.handleKey(key);
        }
    }

    render(width, height) {
        const activePage = this.pages[this.state.current];
        if (!activePage) {
            return [ANSI.red(`Страница "${this.state.current}" не найдена`)];
        }
        return renderNode(activePage, width, height);
    }
}
