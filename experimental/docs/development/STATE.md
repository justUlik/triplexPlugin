# Состояние лаборатории

Обновлено: 15.12.2026. Ветка codex/experimental.

## X04 — Несколько подключённых библиотек в E1

Пользователь получил «Неоднозначная библиотека:03 user flow,4 illustrations,3 icons,1 components,оформление pixso; оставьте одну». Исправлено: отключение библиотек не требуется. E1 поддерживает явный libraryKey с проверкой subscribed списка до чтения; загружается только выбранная. Автоуровни последовательны: полные libraryInfo владельцев экземпляров → точные component keys → единственное Triplex name → единственный каталог. Смешанные источники/неполные данные/нечитаемые каталоги не разрешаются большинством или угадыванием имени. Частично известный icon owner не считается единственным владельцем всей формы. В diagnostic result librarySelection:{key,name,method}, в ошибках и успехе список {key,name}.

UI показывает выбор библиотеки в E1 и после неоднозначности, и после успешного автоопределения. Выбор сам ничего не запускает; нужно повторить чтение. Смена закрывает E1/E2, сохраняет E0; requestId и pendingLibrary отклоняют устаревшие ответы. Повторно прочитанная библиотека отображается рядом с E1. Выбор заблокирован во время чтения. Неизвестный/отписанный/пустой/нечитаемый выбранный каталог не вызывает fallback и возвращает актуальные варианты. Ручная приёмка по-прежнему обязательна.

Файлы: main.js вне generated knowledge, ui/{App.jsx,ui.js,ui.built.html}, tests/{libraries,plugin,ui}.test.cjs, README и local STATE/BACKLOG. Knowledge/CLI profile/bridge/v2/legacy не менялись; пользовательские копии2/3 не затронуты. Аналитик read-only, разработчик main+13 library tests, ведущий UI/интеграция; независимое ревью блокеров не нашло. Проверки: npm build, npm test50/50, build:check, syntax и git diff --check; legacy tests/workflow84/84. В tests две разные формы, пять пользовательских библиотек, mixed owners, exact evidence, unavailable catalogs, stale choices и React selector без потери E0. Сборка актуальна.

Настоящие Pixso ownership API/devb после этой правки не проверены. Следующий шаг: перезапустить devb/окно плагина, повторить E1, выбрать библиотеку компонентов и прочитать снова; затем вручную сверить каталог/фрейм и принять E1. По запросу пользователя правки X04 собраны для локального коммита в codex/experimental; push не выполняется. Дубли2/3 и посторонние каталоги в коммит не включаются. Предыдущий коммит X03 — ec6adff; он не содержит эту правку.

## X03: структура по папкам пользователя

Папка experimental самостоятельна: package/lock, локальный node_modules (Git ignored), knowledge JSON, local scripts, skills, ui/{app.css,App.jsx,index.jsx,ui.html,ui.js}, tests и docs. Пользователь подтвердил запуск через npm run devb. Этот режим сохраняет manifest.json → ui/ui.html (шаблон). Исправлено расхождение standalone-сборки: npm run build пишет ui/ui.built.html и manifest.built.json, указывающий именно на этот HTML. Он содержит React18.3.1, controller и CSS inline; dev-template не перезаписывается. Knowledge sync offline обновляет только experimental/main.js; весь справочник в E0/E2 не передаётся.

Обратная связь E0: пользователь видел старый статус «запрос подготовлен» после проверки моста и не видел prompt. В коде /health показывал результат только в нижнем notice, не обновляя stage status; prompt также был далеко в диагностике. Исправление: connectionStatus в E0, отдельный видимый результат health, inline details с prompt0Text для prepare; ошибки отображаются у стадии, смена токена сбрасывает статус связи. Health/prepare не вызывают модель и не открывают gate. Протокол bridge/CLI profile в этой правке не менялся.

Проверки: npm test35/35, npm run build:check, syntax и git diff --check; legacy tests/workflow.test.cjs84/84. Отдельная чистая копия только experimental вне repo прошла npm ci --offline (425 пакетов), build, build:check и все35tests без root/v2. Добавлен jsdom26.0.0 как точная dev dependency; проверяется actual HTML из manifest.built, React mount→bridge handler→stub CLI, два разных E2 кейса, экспорт без токена/replay, cleanup/remount/stale replies/fetch abort. Это DOM, не настоящие Chrome/Pixso. Полная Pixso/Triplex/GigaCode приёмка текущей сборки не выполнена; пользовательский запуск E0 потребовал указанного исправления.

Независимый read-only ревьюер после исправлений повторил35/35 и build:check, блокирующих замечаний нет. Источник истины поведения — ui/App.jsx + ui/ui.js; generated ui/ui.built.html не править вручную. README описывает оба режима. Следующий шаг — перезапустить devb, открыть окно плагина заново и повторить health→prepare→реальный CLI E0; затем E1 и две разные задачи E2.

Анализ зависимостей выполнен read-only; разработчик подготовил UI/package/build, ведущий завершил интеграцию и обработал пользовательскую обратную связь. При изменении HEAD извне сохранены новые devb/layout-настройки текущей ветки. Пользовательские копии с суффиксами 2/3 и другие untracked каталоги не изменены. Ветка plugin-v2 не переключалась и не переписывалась. По запросу пользователя правки X03 собраны для локального коммита в codex/experimental; push в эту задачу не входит. В состав входят только выбранные исходники/тесты/документы и автономная сборка, без node_modules и локальных дублей.

## Унаследованное поведение

E0 — CLI skill probe, E1 — read-only FRAME/реальная библиотека без модели, E2 — требования из короткого описания без холста. Ручная приёмка последовательна; изменение входа сбрасывает зависимые результаты. Replay и подготовка запроса не засчитываются как настоящий CLI. E3+ заблокированы.

Минимальный профиль GigaCode normal-mode отключает managed memory/dream/auto-skill/team sync, startup context, native skills/MCP/известные tools. Каждому запросу — временная cwd и локальный settings без изменения user credentials/policies. В прежних реальных E0 на CLI26.11.141:93.8/105.7с против261.5с baseline, main3149 вместо22394токенов, tools0/memory calls0. Это исторические замеры до X03, не повторная проверка текущей сборки. Pixso UI/E2 в тех тестах не проверялись.

Источники продолжения: codex/plugin-v2:docs/development/STATE.md (прочитан через git show), предшествующие X01/X02; актуальные изменения этой ветки хранятся здесь и в BACKLOG.md. Корневые development-документы v2 в эту ветку не переносятся.
