import React, {useEffect} from 'react';
import controller from './ui.js';

export default function App() {
  useEffect(() => {
    const dispose = controller.mountLabUI();
    return () => dispose();
  }, []);
  return <>
    <h1>ChatToDesign · лаборатория</h1>
    <p>Проверяем этапы последовательно. E0–E2 ничего не записывают на холст.</p>
    <label>Код подключения экспериментального моста<input id="token" type="password" autoComplete="off" placeholder="Из терминала моста на порту 43128" /></label>
    <p className="hint">Результаты и приёмка хранятся до закрытия окна. Экспорт — последние 20 записей со снимками принятых результатов. Код подключения в экспорт не включается.</p>
    <section><h2>E0 · Связь и контрольный ответ</h2>
      <button id="health">Проверить мост</button><button id="prepare0">Показать запрос E0</button><button id="run0" className="primary">Вызвать GigaCode</button>
      <p id="connectionStatus" role="status" aria-live="polite" />
      <details id="prompt0Preview" hidden><summary>Подготовленный запрос E0</summary><pre id="prompt0Text" /></details>
      <p id="status0" /><button id="accept0">Я проверила E0 — принять</button>
    </section>
    <section><h2>E1 · Чтение Pixso и каталога</h2>
      <p>Выделите один FRAME и подключите Triplex. Читаем узлы, тексты и доступные свойства экземпляров. Модель не вызывается.</p>
      <button id="loadLibraries">Загрузить библиотеки</button>
      <p id="libraryStatus" role="status" aria-live="polite" />
      <label id="libraryChoice">Библиотека компонентов для E1<select id="library" defaultValue=""><option value="">Библиотеки ещё не загружены</option></select></label>
      <button id="inspect">Прочитать выделенный фрейм</button><p id="status1" /><button id="accept1">Я сверила с Pixso — принять E1</button>
    </section>
    <section><h2>E2 · Понимание короткой задачи</h2>
      <label>Задача<textarea id="task" maxLength={12000} placeholder="Опишите поля, правила и ветки конкретной задачи" /></label>
      <button id="prepare2">Показать запрос E2</button><button id="run2" className="primary">Извлечь требования</button>
      <p id="status2" /><label>Результат ручной сверки<textarea id="review" maxLength={3000} placeholder="Что проверили: полнота, лишние правила, неизвестное" /></label>
      <button id="accept2">Принять E2 для этой задачи</button>
    </section>
    <section><h2>Следующие этапы</h2><p>E3 — план формы; E4 — применение сохранённого плана; E5 — полный путь; E6 — доработка; E7 — документы и userflow.</p><button disabled>Будут добавляться отдельными шагами</button></section>
    <p id="notice" role="status" aria-live="polite" />
    <details open><summary>Диагностика последнего действия</summary>
      <p id="identity" className="hint" /><h3 id="promptTitle" /><pre id="prompt" />
      <h3>Сырой stdout CLI / ответ для повторной проверки</h3><textarea id="raw" className="code" maxLength={524288} placeholder="Можно вставить сохранённый stdout CLI" />
      <label>Стадия повторной проверки<select id="replayStage" defaultValue="E0"><option value="E0">E0</option><option value="E2">E2</option></select></label>
      <button id="replay">Проверить ответ без вызова модели</button>
      <h3>Результат проверки / чтения</h3><pre id="result" /><button id="export">Скачать диагностику</button>
    </details>
  </>;
}
