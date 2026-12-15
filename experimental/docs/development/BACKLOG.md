# Лаборатория: текущие задачи

## X03 — Самостоятельная структура experimental

Статус: код и независимое ревью завершены, полная ручная приёмка Pixso остаётся открытой. Ветка codex/experimental. Папка самостоятельна, с package/lock, JSX/CSS/controller, knowledge и local scripts. По уточнению пользователя сохранён npm run devb: manifest.json → ui/ui.html template; standalone npm build создаёт manifest.built.json → ui/ui.built.html. Исправлен обнаруженный пользователем неочевидный показ E0 health/prepare: отдельный статус связи и prompt рядом с кнопкой. 35/35 тестов, build:check; чистая копия вне repo прошла offline npm ci/build/check/test. Legacy84/84. Полный сценарий Pixso нужно повторить на обновлённом UI.

Критерии: папка устанавливается и собирается независимо от остального репозитория; JSX/CSS действительно используются; generated ui.html автономен для Pixso; E0–E2, gates/replay/export сохраняются; controller имеет cleanup/remount без старых ответов; offline knowledge sync пишет только experimental/main.js; tests и инструкции находятся внутри experimental; node_modules устанавливается локально и игнорируется Git. Не переносить runtime v2, не менять global GigaCode config, не коммитить/удалять локальные копии с суффиксами 2/3. Нужны независимое ревью и ручной сценарий Pixso с честным статусом.

## Следующая зависимость

После проверки структуры повторить E0–E2 в Pixso. Качество реального E2 и остаточная задержка GigaCode не считаются исправленными переносом интерфейса. E3+ подключаются отдельными задачами после приёмки предыдущих этапов.
