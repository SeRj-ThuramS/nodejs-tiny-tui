import readline from 'node:readline';
import { CTRL } from './ansi.js';

export class Component {
    constructor(props = {}) {
        this.props = props;
        this.state = {};
        this.children = [];
        this._onUpdate = null;
    }

    mount(child) {
        child._onUpdate = () => this._notifyUpdate();
        this.children.push(child);
        return child;
    }

    _notifyUpdate() {
        if (this._onUpdate) this._onUpdate();
    }

    setState(partial) {
        this.state = { ...this.state, ...partial };
        this._notifyUpdate();
    }

    handleKey(key) {
        this.onKey(key);
        for (const child of this.children) {
            child.handleKey(key);
        }
    }

    onKey(key) {}

    /**
     * @param {number} [width]
     * @param {number} [height]
     * @returns {string[]}
     */
    render(width, height) { return []; }
}

export class App {
    constructor(rootComponent) {
        this.root = rootComponent;
        this.root._onUpdate = () => this.scheduleRender();
        this.isExiting = false;
        this.renderScheduled = false;

        this.onKeypress = (_, key) => this.handleKey(key);
        this.onResize = () => {
            process.stdout.write(CTRL.clearScreen);
            this.render();
        };
    }

    start() {
        process.stdout.write(CTRL.altScreenOn + CTRL.cursorHide + CTRL.clearScreen);
        readline.emitKeypressEvents(process.stdin);

        if (process.stdin.isTTY) {
            process.stdin.setRawMode(true);
        }

        process.stdin.on('keypress', this.onKeypress);
        process.stdout.on('resize', this.onResize);

        process.on('exit', () => this.cleanup());
        process.on('SIGINT', () => this.exit());
        process.on('SIGTERM', () => this.exit());
        process.on('uncaughtException', (err) => this.exit(1, err));
        process.on('unhandledRejection', (err) => this.exit(1, err));

        this.render();
    }

    handleKey(key) {
        if (!key) return;

        if (key.ctrl && key.name === 'c') {
            return this.exit();
        }

        this.root.handleKey(key);
    }

    scheduleRender() {
        if (this.renderScheduled) return;
        this.renderScheduled = true;
        setImmediate(() => {
            this.renderScheduled = false;
            this.render();
        });
    }

    render() {
        if (this.isExiting) return;

        const rawCols = process.stdout.columns || 110;
        const termWidth = Math.max(40, rawCols - 1);
        const termHeight = Math.max(10, process.stdout.rows || 24);

        const rawOutput = this.root.render(termWidth, termHeight);
        const lines = Array.isArray(rawOutput) ? rawOutput : String(rawOutput).split('\n');

        const frame =
            CTRL.cursorHome +
            lines.slice(0, termHeight).map((line) => line + CTRL.clearLineEnd).join('\n') +
            CTRL.clearLineEnd;

        process.stdout.write(frame);
    }

    cleanup() {
        if (this.isExiting) return;
        this.isExiting = true;

        process.stdout.off('resize', this.onResize);
        process.stdin.off('keypress', this.onKeypress);

        if (process.stdin.isTTY) {
            process.stdin.setRawMode(false);
        }

        process.stdout.write(CTRL.cursorShow + CTRL.altScreenOff);
    }

    exit(code = 0, err = null) {
        this.cleanup();
        if (err) console.error(err);
        process.exit(code);
    }
}
