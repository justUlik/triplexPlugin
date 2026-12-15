# Состояние лаборатории

Обновлено: 15.12.2026. Ветка codex/experimental.

## X03: структура по папкам пользователя

Папка experimental совпадает с рабочей структурой: package.json, package-lock.json, локальный node_modules (в git не входит), knowledge/triplex-components.json, scripts/sync-triplex-knowledge.mjs, skills и ui/{app.css,App.jsx,index.jsx,ui.html,ui.js}. manifest указывает на ./ui/ui.html. Сборка scripts/build-ui.mjs вшивает React 18.3.1 и app.css в автономный ui/ui.html. Контроллер ui/ui.js при повторном mount снимает прежние слушатели. Синхронизация справочника пишет только experimental/main.js. Тесты и инструкции лежат внутри experimental. Ручной прогон в Pixso этой сборкой ещё не выполнялся.

Анализ зависимостей выполнен read-only; разработчик владеет UI/package/build; ведущий — knowledge/main/tests/docs. Локальные пользовательские копии файлов с суффиксами 2/3 и другие untracked каталоги не изменяются. Ветка plugin-v2 не переключается и не переписывается. Проверки и результат независимого ревью будут добавлены после интеграции.

## Унаследованное поведение

E0 — CLI skill probe, E1 — read-only FRAME/реальная библиотека без модели, E2 — требования из короткого описания без холста. Ручная приёмка последовательна; изменение входа сбрасывает зависимые результаты. Replay и подготовка запроса не засчитываются как настоящий CLI. E3+ заблокированы.

Минимальный профиль GigaCode normal-mode отключает managed memory/dream/auto-skill/team sync, startup context, native skills/MCP/известные tools. Каждому запросу — временная cwd и локальный settings без изменения user credentials/policies. В прежних реальных E0 на CLI26.11.141:93.8/105.7с против261.5с baseline, main3149 вместо22394токенов, tools0/memory calls0. Это исторические замеры до X03, не повторная проверка текущей сборки. Pixso UI/E2 в тех тестах не проверялись.

Источники продолжения: codex/plugin-v2:docs/development/STATE.md (прочитан через git show), предшествующие X01/X02; актуальные изменения этой ветки хранятся здесь и в BACKLOG.md. Корневые development-документы v2 в эту ветку не переносятся.
