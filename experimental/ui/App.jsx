import productKnowledge from '../knowledge/product-context.json';
import React, {useEffect} from 'react';
import controller from './ui.js';

export default function App() {
  useEffect(() => {
    const dispose = controller.mountLabUI();
    return () => dispose();
  }, []);
  return <>
    <h1>ChatToDesign · лаборатория</h1>
    <p>E0–E3 — требования и план; E4–E7 — макет, проверка, адресные правки и описание сценария.</p>
    <label>Код подключения экспериментального моста<input id="token" type="password" autoComplete="off" placeholder="Из терминала моста на порту 43128" /></label>
    <p className="hint">Результаты и приёмка хранятся до закрытия окна. Экспорт — последние 20 записей со снимками принятых результатов. Код подключения в экспорт не включается.</p>
    <label>Продукт<select id="product" defaultValue=""><option value="">Без продуктового контекста</option>{productKnowledge.profiles.map(p=><option key={p.id} value={p.id}>{p.name}{p.scenarios.length?'':' — нет подробного исследования'}</option>)}</select></label>
    <p id="productStatus" className="hint">В запрос уйдёт только выбранный профиль: термины, сценарии и текстовые рекомендации. Исследование выборочное; полный официальный текстовый стандарт не получен.</p>
    <section><h2>E0 · Связь и контрольный ответ</h2>
      <button id="health">Проверить мост</button><button id="prepare0">Показать запрос E0</button><button id="run0" className="primary">Вызвать GigaCode</button>
      <p id="connectionStatus" role="status" aria-live="polite" />
      <details id="prompt0Preview" hidden><summary>Подготовленный запрос E0</summary><pre id="prompt0Text" /></details>
      <p id="status0" /><button id="accept0">Я проверила E0 — принять</button>
    </section>
    <section><h2>E1 · Выбор фрейма</h2>
      <p>Выделите FRAME на холсте и нажмите кнопку. Подключение библиотеки не требуется.</p>
      <button id="selectFrame" className="primary">Использовать выбранный FRAME</button><p id="frameStatus" role="status" />
      <details><summary>Дополнительно: диагностика библиотек (не нужна для E2/E3)</summary>
      <button id="loadLibraries">Загрузить библиотеки</button>
      <p id="libraryStatus" role="status" aria-live="polite" />
      <label id="libraryChoice">Библиотека компонентов для E1<select id="library" defaultValue=""><option value="">Библиотеки ещё не загружены</option></select></label>
      <button id="inspect">Прочитать выделенный фрейм</button><p id="status1" /><button id="accept1">Я сверила с Pixso — принять E1</button>
      </details>
    </section>
    <section><h2>E2 · Понимание короткой задачи</h2>
      <label>Задача<textarea id="task" maxLength={12000} placeholder="Опишите поля, правила и ветки конкретной задачи" /></label>
      <button id="prepare2">Показать запрос E2</button><button id="run2" className="primary">Извлечь требования</button>
      <p id="status2" /><label>Результат ручной сверки<textarea id="review" maxLength={3000} placeholder="Что проверили: полнота, лишние правила, неизвестное" /></label>
      <button id="accept2">Принять E2 для этой задачи</button>
    </section>
    <section><h2>E3 · План формы</h2>
      <p>Группы, компоненты, тексты и правила по принятым требованиям. Привязка к библиотеке и рисование выполняются позже.</p>
      <label>Уточнение плана<textarea id="formFeedback" maxLength={6000} /></label>
      <button id="prepare3">Показать запрос E3</button><button id="run3" className="primary">Спроектировать форму</button>
      <p id="status3" role="status" /><pre id="formPlan" />
      <button id="accept3">Принять план формы</button>
    </section>
    <section><h2>E4 · Компоненты и применение</h2>
      <p>Создаётся отдельный результат рядом с исходным FRAME. Тексты заполняются внутри распознанных слотов компонентов, пустые шаблонные элементы скрываются. Неизвестная структура отмечается предупреждением и внешним текстом. Варианты подбираются по плану, бизнес-правила не исполняются. Island заполняется после отсоединения экземпляра. Форма, проверка и подпись разделяются по принятому плану. Финальные статусы — отдельные экраны.</p>
      <p id="canvasRuntimeStatus" className="hint" role="status" />
      <button id="canvasLibraries">1. Загрузить список библиотек E4</button>
      <p id="canvasLibraryStatus" role="status" />
      <fieldset><legend>2. Отметьте все нужные библиотеки</legend><div id="canvasLibrary" />
        <button id="canvasSelectAll">Отметить все</button><button id="canvasSelectNone">Снять выбор</button>
      </fieldset>
      <p className="hint">Без отмеченных библиотек E4 не запускается. Читаются только выбранные каталоги. Дерево страницы и содержимое исходного FRAME не сканируются. Применение использует FRAME, сохранённый в E1; держать его выделенным не нужно.</p>
      <label><input id="mockData4" type="checkbox" defaultChecked /> Заполнить моковыми данными (вымышленные примеры)</label>
      <button id="prepare4">3. Подобрать компоненты</button>
      <p className="hint">Для каждого элемента плагин предлагает компонент и вариант по плану. Проверьте готовые предложения; при необходимости откройте «Изменить компонент». Поиск по всем выбранным библиотекам и страницы по 100 сохранены.</p><div id="bindings4" />
      <button id="apply4" className="primary">Применить предложенный вариант</button><button id="rollback4">Откатить результат E4</button>
      <p id="status4" role="status" /><pre id="preview4" />
    </section>
    <section><h2>E5 · Проверка результата</h2>
      <p>Прочитайте фактический результат, проверьте подписи, блоки, все финальные экраны и ограничения. Закрепление сохраняет текущие ручные правки. Условия и переходы здесь не исполняются.</p>
      <button id="audit5">Прочитать результат на холсте</button><pre id="auditPreview5" />
      <label>Что проверено<textarea id="review5" maxLength={3000} /></label>
      <button id="accept5">Я проверила макет — закрепить E5</button><p id="status5" role="status" />
    </section>
    <section><h2>E6 · Адресная правка</h2>
      <p>В этом шаге поддержана замена подписи одного выбранного элемента. Сначала получите предложение, затем примените его. После применения повторно закрепите E5.</p>
      <label>Область правки<select id="revisionTarget" /></label>
      <label>Изменение<textarea id="revisionText" maxLength={6000} /></label>
      <button id="prepare6">Показать запрос E6</button><button id="run6">Предложить правку</button>
      <pre id="revisionPreview6" /><button id="apply6" className="primary">Применить показанную правку</button><p id="status6" role="status" />
    </section>
    <section><h2>E7 · Описание и userflow</h2>
      <p>Граф состояний и переходов по закреплённому макету. Результат — документы Markdown, Mermaid и JSON; прототип на холсте не создаётся.</p>
      <button id="prepare7">Показать запрос E7</button><button id="run7">Построить userflow</button>
      <pre id="flowPreview7" /><button id="accept7">Я проверила граф — принять E7</button>
      <button id="download7">Скачать описание и граф</button><p id="status7" role="status" />
    </section>
    <p id="notice" role="status" aria-live="polite" />
    <details open><summary>Диагностика последнего действия</summary>
      <p id="identity" className="hint" /><h3 id="promptTitle" /><pre id="prompt" />
      <h3>Сырой stdout CLI / ответ для повторной проверки</h3><textarea id="raw" className="code" maxLength={524288} placeholder="Можно вставить сохранённый stdout CLI" />
      <label>Стадия повторной проверки<select id="replayStage" defaultValue="E0"><option value="E0">E0</option><option value="E2">E2</option><option value="E3">E3</option><option value="E6">E6</option><option value="E7">E7</option></select></label>
      <button id="replay">Проверить ответ без вызова модели</button>
      <h3>Результат проверки / чтения</h3><pre id="result" /><button id="export">Скачать диагностику</button>
    </details>
  </>;
}
