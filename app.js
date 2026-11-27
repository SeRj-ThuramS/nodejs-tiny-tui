import { Component, App } from './src/tui.js';
import { ANSI } from './src/ansi.js';
import { Flex, Box, SelectList, Page, PageManager } from './src/index.js';

// ==========================================
// 1. Главная страница (Dashboard)
// ==========================================
class DashboardPage extends Page {
    constructor(navigate, addLog, onExit) {
        super();
        this.state = {
            counter: 0,
            lastAction: 'Ожидание действий...',
        };

        this.menu = this.mount(new SelectList({
            items: [
                'Запустить воркер #1',
                'Перезагрузить конфигурацию',
                'Открыть журнал событий',
                'Открыть настройки',
                'Выход из программы',
            ],
            onSelect: (item) => {
                if (item === 'Выход из программы') return onExit();
                if (item === 'Открыть журнал событий') return navigate('logs');
                if (item === 'Открыть настройки') return navigate('settings');

                addLog(`Выполнена команда: ${ANSI.green(item)}`);
                this.setState({ lastAction: item });
            },
        }));

        // Свои уникальные кнопки только для этой страницы
        this.setHotkeys([
            {
                key: 'a',
                label: 'Счётчик +1',
                action: () => {
                    const next = this.state.counter + 1;
                    this.setState({ counter: next, lastAction: `Счётчик увеличен до ${next}` });
                    addLog(`Счётчик увеличен: ${ANSI.cyan(String(next))}`);
                },
            },
            { key: 'l', label: 'Логи', action: () => navigate('logs') },
            { key: 's', label: 'Настройки', action: () => navigate('settings') },
            { key: 'q', label: 'Выход', action: () => onExit() },
        ]);
    }

    render(width, height) {
        return new Flex({
            direction: 'column',
            width,
            height,
            children: [
                // Шапка
                new Box({
                    title: ANSI.bold.inverse.brightYellow(' PAGE 1: DASHBOARD '),
                    children: [
                        `Счётчик: ${ANSI.bold.green(String(this.state.counter))}   |   Последнее действие: ${ANSI.cyan(this.state.lastAction)}`,
                    ],
                }),

                // Две колонки по центру
                new Flex({
                    direction: 'row',
                    flex: 1,
                    gap: 1,
                    children: [
                        new Box({
                            title: 'ДЕЙСТВИЯ',
                            flex: 1,
                            children: [this.menu],
                        }),
                        new Box({
                            title: 'ПОДСКАЗКА',
                            flex: 1,
                            children: [
                                'На этой странице активны клавиши:',
                                `• ${ANSI.bold('A')} — увеличить счётчик и записать в лог`,
                                `• ${ANSI.bold('L')} — перейти на страницу логов`,
                                `• ${ANSI.bold('S')} — перейти в настройки`,
                                '',
                                ANSI.gray('Клавиши других страниц (например C или T) здесь не сработают.'),
                            ],
                        }),
                    ],
                }),

                // Подвал с кнопками текущей страницы
                new Flex({
                    direction: 'row',
                    children: [this.renderHotkeys()],
                }),
            ],
        }).render(width, height);
    }
}

// ==========================================
// 2. Страница логов (Logs)
// ==========================================
class LogsPage extends Page {
    constructor(navigate, getLogs, addLog, clearLogs) {
        super();
        this.getLogs = getLogs;

        // Другой набор горячих клавиш
        this.setHotkeys([
            {
                key: 'n',
                label: 'Тест-запись',
                action: () => addLog(`Тестовое событие в ${new Date().toLocaleTimeString()}`),
            },
            {
                key: 'c',
                label: 'Очистить логи',
                action: () => clearLogs(),
            },
            {
                key: 'escape',
                label: 'Назад на главную',
                action: () => navigate('dashboard'),
            },
        ]);
    }

    render(width, height) {
        const logs = this.getLogs();

        return new Flex({
            direction: 'column',
            width,
            height,
            children: [
                new Box({
                    title: ANSI.bold.bgCyan.black(` PAGE 2: ЖУРНАЛ СОБЫТИЙ (${logs.length}) `),
                    flex: 1,
                    scrollBottom: true,
                    children: logs.length ? logs : [ANSI.gray('Журнал пуст. Нажмите [N] чтобы добавить запись.')],
                }),
                new Flex({
                    direction: 'row',
                    children: [this.renderHotkeys()],
                }),
            ],
        }).render(width, height);
    }
}

// ==========================================
// 3. Страница настроек (Settings)
// ==========================================
class SettingsPage extends Page {
    constructor(navigate, addLog) {
        super();
        this.state = {
            autoRefresh: true,
            debugMode: false,
        };

        this.setHotkeys([
            {
                key: 't',
                label: 'Автообновление',
                action: () => {
                    const next = !this.state.autoRefresh;
                    this.setState({ autoRefresh: next });
                    addLog(`Автообновление: ${next ? 'ВКЛ' : 'ВЫКЛ'}`);
                },
            },
            {
                key: 'd',
                label: 'Debug-режим',
                action: () => {
                    const next = !this.state.debugMode;
                    this.setState({ debugMode: next });
                    addLog(`Debug-режим: ${next ? 'ВКЛ' : 'ВЫКЛ'}`);
                },
            },
            {
                key: 'escape',
                label: 'Назад',
                action: () => navigate('dashboard'),
            },
        ]);
    }

    render(width, height) {
        const { autoRefresh, debugMode } = this.state;

        return new Flex({
            direction: 'column',
            width,
            height,
            children: [
                new Box({
                    title: ANSI.bold.bgMagenta.brightWhite(' PAGE 3: НАСТРОЙКИ '),
                    flex: 1,
                    children: [
                        `Автообновление метрик [T]: ${autoRefresh ? ANSI.bold.green('ВКЛЮЧЕНО') : ANSI.red('ВЫКЛЮЧЕНО')}`,
                        `Расширенный Debug-вывод [D]: ${debugMode ? ANSI.bold.green('ВКЛЮЧЕНО') : ANSI.gray('ВЫКЛЮЧЕНО')}`,
                        '',
                        ANSI.gray('Состояние этой страницы сохраняется при переключении экранов.'),
                    ],
                }),
                new Flex({
                    direction: 'row',
                    children: [this.renderHotkeys()],
                }),
            ],
        }).render(width, height);
    }
}

// ==========================================
// Корневой контейнер приложения
// ==========================================
class TestApp extends Component {
    constructor(onExit) {
        super();
        this.state = {
            logs: [`${ANSI.green('[OK]')} Приложение инициализировано`],
        };

        const addLog = (text) => {
            const time = new Date().toLocaleTimeString();
            this.setState({
                logs: [...this.state.logs, `${ANSI.gray(`[${time}]`)} ${text}`],
            });
        };

        const navigate = (pageName) => {
            this.router.goTo(pageName);
        };

        this.router = this.mount(new PageManager({
            initialPage: 'dashboard',
            pages: {
                dashboard: new DashboardPage(navigate, addLog, onExit),
                logs: new LogsPage(
                    navigate,
                    () => this.state.logs,
                    addLog,
                    () => this.setState({ logs: [] })
                ),
                settings: new SettingsPage(navigate, addLog),
            },
        }));
    }

    render(width, height) {
        return this.router.render(width, height);
    }
}

const app = new App(new TestApp(() => app.exit()));
app.start();
