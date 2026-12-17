// BEGIN GENERATED LAB TRIPLEX KNOWLEDGE
// Source: knowledge/triplex-components.json; run npm run sync:knowledge.
const labTriplexKnowledge = {
  "version": "2026-11-21-v2.1",
  "libraryVersion": "1.55.0",
  "source": "https://triplex-design.ru/next/ru/Web",
  "description": "Краткие описания назначения и отличий, составленные по официальному Storybook и AI-документации. Имена в Pixso сопоставляются отдельно; наличие в справочнике не означает наличие экземпляра в библиотеке.",
  "components": [
    {
      "name": "AlertContext",
      "aliases": [],
      "use": "Короткое пояснение или предупреждение рядом с конкретным элементом, без отдельного блока.",
      "avoid": "Для заметного сообщения процесса нужен AlertProcess.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Alert/AlertContext-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-alerts-alertcontext--docs"
    },
    {
      "name": "AlertProcess",
      "aliases": [],
      "use": "Выделенный блок сообщения о процессе с подробностями; может содержать раскрываемый текст.",
      "avoid": "Для короткой подписи — AlertContext; всплывающего уведомления — Notification.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Alert/AlertProcess-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-alerts-alertprocess--docs"
    },
    {
      "name": "Amount",
      "aliases": [],
      "use": "Показ готовой денежной суммы с валютой и разделением разрядов: баланс, итог, сумма в таблице.",
      "avoid": "Не ввод. Для редактирования суммы нужен AmountField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Amount/Amount-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-amount--docs"
    },
    {
      "name": "Avatar",
      "aliases": [],
      "use": "Изображение, инициалы или символ пользователя либо организации в стандартном контейнере.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Avatar/Avatar-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-avatar--docs"
    },
    {
      "name": "Badge",
      "aliases": [],
      "use": "Небольшая метка или счётчик рядом с объектом; также индикатор-точка.",
      "avoid": "Для семантического статуса процесса — MarkerStatus.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Badge/Badge-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-badge--docs"
    },
    {
      "name": "Body",
      "aliases": [],
      "use": "Нейтральный контейнер основного содержимого без оформления страницы.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Body/Body-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-body--docs"
    },
    {
      "name": "Button",
      "aliases": [],
      "use": "Запуск одиночного действия.",
      "avoid": "Использовать для действия, а не для перехода к другому ресурсу; текст должен называть действие.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Button/Button-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-buttons-button--docs"
    },
    {
      "name": "ButtonDropdown",
      "aliases": [],
      "use": "Кнопка с раскрывающимся списком действий.",
      "avoid": "Для нескольких связанных действий; не заменять выбор значения поля формы.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Button/ButtonDropdown-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-buttons-buttondropdown--docs"
    },
    {
      "name": "ButtonDropdownExtended",
      "aliases": [],
      "use": "Основа кнопки с произвольным раскрывающимся содержимым.",
      "avoid": "Для произвольного состава связанных действий; доступное содержимое проверить по библиотеке Pixso.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Button/ButtonDropdownExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-buttons-buttondropdownextended--docs"
    },
    {
      "name": "ButtonIcon",
      "aliases": [],
      "use": "Кнопка действия, обозначенного иконкой.",
      "avoid": "Только для понятного действия с подходящей иконкой; не обещать отсутствующие свойства доступности.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Button/ButtonIcon-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-buttons-buttonicon--docs"
    },
    {
      "name": "CardAction",
      "aliases": [],
      "use": "Карточка, которую выбирают или нажимают: тариф, продукт, способ оплаты.",
      "avoid": "Для выбора карточки или действия над ней; обычное действие формы оформлять Button, информацию — CardStatic.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Card/CardAction-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-cards-cardaction--docs"
    },
    {
      "name": "CardStatic",
      "aliases": [],
      "use": "Неинтерактивная карточка для группировки сведений об объекте.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Card/CardStatic-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-cards-cardstatic--docs"
    },
    {
      "name": "Carousel",
      "aliases": [],
      "use": "Прокручиваемая последовательность слайдов, в том числе разного размера.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Carousel/Carousel-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-carousel--docs"
    },
    {
      "name": "CarouselExtended",
      "aliases": [],
      "use": "Основа горизонтальной карусели с настраиваемыми элементами управления.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/CarouselExtended/CarouselExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-carouselextended--docs"
    },
    {
      "name": "Checkbox",
      "aliases": [
        "чекбокс"
      ],
      "use": "Независимый выбор да/нет, согласие или отдельная опция.",
      "avoid": "Для одного взаимоисключающего выбора — Radio.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Checkbox/Checkbox-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-checkboxes-checkbox--docs"
    },
    {
      "name": "CheckboxXGroup",
      "aliases": [],
      "use": "Группа связанных чекбоксов по горизонтали.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Checkbox/CheckboxXGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-checkboxes-checkboxxgroup--docs"
    },
    {
      "name": "CheckboxYGroup",
      "aliases": [],
      "use": "Группа связанных чекбоксов по вертикали.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Checkbox/CheckboxYGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-checkboxes-checkboxygroup--docs"
    },
    {
      "name": "CheckboxTree",
      "aliases": [],
      "use": "Множественный выбор в иерархии с согласованным выбором родителей и потомков.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/CheckboxTree/CheckboxTree-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-checkboxtree--docs"
    },
    {
      "name": "CheckboxTreeExtended",
      "aliases": [],
      "use": "Настраиваемое дерево чекбоксов для своей логики выбора и содержимого узлов.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/CheckboxTreeExtended/CheckboxTreeExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-checkboxtreeextended--docs"
    },
    {
      "name": "Chip",
      "aliases": [],
      "use": "Компактный элемент фильтра или выбора в ряду чипсов.",
      "avoid": "Для компактного выбора или фильтра; основное действие формы оформлять Button.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/Chip-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chip--docs"
    },
    {
      "name": "ChipDatePicker",
      "aliases": [],
      "use": "Компактный фильтр по конкретной дате; выбор отображается на чипсе.",
      "avoid": "Для поля даты в форме — DateField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipDatePicker-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipdatepicker--docs"
    },
    {
      "name": "ChipGroup",
      "aliases": [],
      "use": "Группа чипсов с общими отступами и переносом.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ChipGroup/ChipGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipgroup--docs"
    },
    {
      "name": "ChipIcon",
      "aliases": [],
      "use": "Чип с иконкой вместо обычного текстового содержимого.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/stories/Chips/ChipIcon.stories.tsx",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipicon--docs"
    },
    {
      "name": "ChipMonthYearPicker",
      "aliases": [],
      "use": "Фильтр по месяцу и году, без выбора дня.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipMonthYearPicker-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipmonthyearpicker--docs"
    },
    {
      "name": "ChipMultiselect",
      "aliases": [],
      "use": "Компактный фильтр с выбором нескольких значений и счётчиком выбранного.",
      "avoid": "Для полноценного поля формы — MultiselectField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipMultiselect-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipmultiselect--docs"
    },
    {
      "name": "ChipOptions",
      "aliases": [],
      "use": "Чип настроек фильтра с количеством выбранных опций и сбросом.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipOptions-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipoptions--docs"
    },
    {
      "name": "ChipSelect",
      "aliases": [],
      "use": "Компактный фильтр с выбором одного значения.",
      "avoid": "Для поля формы — SelectField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipSelect-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipselect--docs"
    },
    {
      "name": "ChipSort",
      "aliases": [],
      "use": "Компактный выбор сортировки с обозначением иконкой.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipSort-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipsort--docs"
    },
    {
      "name": "ChipSuggest",
      "aliases": [],
      "use": "Фильтр с поиском по длинному списку вариантов.",
      "avoid": "Для поля формы с подсказками — SuggestField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Chip/ChipSuggest-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-chips-chipsuggest--docs"
    },
    {
      "name": "Col",
      "aliases": [],
      "use": "Колонка адаптивной сетки; используется вместе с Row.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Col/Col-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-col--docs"
    },
    {
      "name": "CollapsibleTree",
      "aliases": [],
      "use": "Готовое дерево с раскрываемыми ветками и стандартным оформлением узлов.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/CollapsibleTree/CollapsibleTree-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-collapsibletree--docs"
    },
    {
      "name": "CollapsibleTreeExtended",
      "aliases": [],
      "use": "Дерево с настраиваемым содержимым и логикой раскрытия узлов.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/CollapsibleTreeExtended/CollapsibleTreeExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-collapsibletreeextended--docs"
    },
    {
      "name": "ComposedKeyDownListener",
      "aliases": [],
      "use": "Служебная обработка нескольких сочетаний клавиш; визуального компонента нет.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/KeyDownListener/ComposedKeyDownListener-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-composedkeydownlistener--docs"
    },
    {
      "name": "Confirm",
      "aliases": [],
      "use": "Подтверждение потенциальной потери данных поверх текущего содержимого.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Confirm/Confirm-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-confirm--docs"
    },
    {
      "name": "Calendar",
      "aliases": [],
      "use": "Встроенная календарная сетка для выбора даты.",
      "avoid": "Для обычного поля даты — DateField, а не отдельный Calendar.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Calendar/Calendar-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-date-components-calendar--docs"
    },
    {
      "name": "DateField",
      "aliases": [
        "DatePicker",
        "Date Picker",
        "поле даты"
      ],
      "use": "Поле конкретной даты: ввод с клавиатуры и выбор в календаре.",
      "avoid": "Не для месяца без дня или периода — MonthYearField / DateRange.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/DateField/DateField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-date-components-datefield--docs"
    },
    {
      "name": "DatePickerExtended",
      "aliases": [],
      "use": "Основа выбора даты с собственным триггером и календарным выпадающим блоком.",
      "avoid": "Для готового поля — DateField; это не универсальная замена ему.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/DatePickerExtended/DatePickerExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-date-components-datepickerextended--docs"
    },
    {
      "name": "DateRange",
      "aliases": [],
      "use": "Период из начальной и конечной дат с возможностью сдвигать период.",
      "avoid": "Не заменять одним TextField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/DateRange/DateRange-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-date-components-daterange--docs"
    },
    {
      "name": "MonthYearField",
      "aliases": [],
      "use": "Выбор месяца и года через календарь без конкретного дня.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MonthYearField/MonthYearField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-date-components-monthyearfield--docs"
    },
    {
      "name": "MonthYearRange",
      "aliases": [],
      "use": "Начало и конец периода с точностью до месяца.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MonthYearRange/MonthYearRange-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-date-components-monthyearrange--docs"
    },
    {
      "name": "Divider",
      "aliases": [],
      "use": "Видимая линия между смысловыми частями интерфейса.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Divider/Divider-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-divider--docs"
    },
    {
      "name": "DocumentNumberEdit",
      "aliases": [],
      "use": "Компактное редактирование номера документа на месте, например в заголовке.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/DocumentNumberEdit/DocumentNumberEdit-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-documentnumberedit--docs"
    },
    {
      "name": "Dropdown",
      "aliases": [],
      "use": "Всплывающий блок, связанный с триггером; основа для разных видов содержимого.",
      "avoid": "Для готового выбора одного значения — SelectField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Dropdown/Dropdown-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-dropdown--docs"
    },
    {
      "name": "Ellipsis",
      "aliases": [],
      "use": "Ограничение длинного текста заданным количеством строк с многоточием.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Ellipsis/Ellipsis-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-ellipsis--docs"
    },
    {
      "name": "EmptyView",
      "aliases": [],
      "use": "Заглушка для области, в которой нет данных.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/EmptyView/EmptyView-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-emptyview--docs"
    },
    {
      "name": "ExpandAnimation",
      "aliases": [],
      "use": "Служебная анимация раскрытия блока, не самостоятельный контент.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ExpandAnimation/ExpandAnimation-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-expandanimation--docs"
    },
    {
      "name": "Footer",
      "aliases": [],
      "use": "Нижняя область контейнера с информацией и действиями.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Footer/Footer-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-footer--docs"
    },
    {
      "name": "FormField",
      "aliases": [],
      "use": "Основа для сборки собственного поля из подписи, ввода и дополнительных частей.",
      "avoid": "Сначала искать готовый специализированный Field.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/FormField/FormField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-formfield--docs"
    },
    {
      "name": "FormGroup",
      "aliases": [],
      "use": "Объединение поля, подсказок и описания в одну смысловую группу.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/FormGroup/FormGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-formgroup--docs"
    },
    {
      "name": "Gap",
      "aliases": [],
      "use": "Вертикальный промежуток между блоками.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Gap/Gap-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-gap--docs"
    },
    {
      "name": "Header",
      "aliases": [],
      "use": "Верхняя область контейнера с заголовком и дополнительным содержимым.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Header/Header-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-header--docs"
    },
    {
      "name": "HelpBox",
      "aliases": [],
      "use": "Контекстная справка по иконке вопроса возле элемента.",
      "avoid": "Не для сложной формы во всплывающем окне.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/HelpBox/HelpBox-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-helpbox--docs"
    },
    {
      "name": "ImageGallery",
      "aliases": [],
      "use": "Готовый просмотр набора изображений.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ImageGallery/ImageGallery-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-imagegallery--docs"
    },
    {
      "name": "ImageGalleryExtended",
      "aliases": [],
      "use": "Галерея изображений с настраиваемой композицией.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ImageGalleryExtended/ImageGalleryExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-imagegalleryextended--docs"
    },
    {
      "name": "Island",
      "aliases": [],
      "use": "Контейнер-карточка для смыслового блока страницы.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Island/Island-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-island--docs"
    },
    {
      "name": "IslandAccordion",
      "aliases": [],
      "use": "Набор раскрываемых секций, в том числе для последовательных шагов.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/IslandAccordion/IslandAccordion-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-islandaccordion--docs"
    },
    {
      "name": "IslandWidget",
      "aliases": [],
      "use": "Виджет с шапкой, содержимым и подвалом; в адаптиве содержимое сворачивается.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/IslandWidget/IslandWidget-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-islandwidget--docs"
    },
    {
      "name": "KeyDownListener",
      "aliases": [],
      "use": "Служебный обработчик клавиатуры без собственного интерфейса.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/KeyDownListener/KeyDownListener-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-keydownlistener--docs"
    },
    {
      "name": "LightBox",
      "aliases": [],
      "use": "Контейнер отдельного экрана поверх приложения.",
      "avoid": "Плагин уже ставит LightBox; не вставлять второй внутрь его BodyPage.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/LightBox/LightBox-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-lightbox-lightbox--docs"
    },
    {
      "name": "Link",
      "aliases": [],
      "use": "Переход к другому ресурсу или разделу.",
      "avoid": "Для навигации к ресурсу или разделу; действие в текущей форме оформлять Button.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Link/Link-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-link--docs"
    },
    {
      "name": "List",
      "aliases": [],
      "use": "Список объектов с оформлением строк.",
      "avoid": "Для колонок и сравнения записей — TableBasic.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/List/List-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-list-list--docs"
    },
    {
      "name": "ListItem",
      "aliases": [],
      "use": "Одна строка списка с содержимым и дополнительными элементами.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/List/ListItem-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-list-listitem--docs"
    },
    {
      "name": "ListItemControls",
      "aliases": [],
      "use": "Область действий строки списка.",
      "avoid": "Действия относятся к конкретной строке; использовать только доступные библиотечные элементы.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/stories/List/ListItemControls.stories.tsx",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-list-listitemcontrols--docs"
    },
    {
      "name": "ListMaster",
      "aliases": [],
      "use": "Компоновка списка с фильтрами, выбором записей, шапкой и подвалом.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ListMaster/ListMaster-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-list-listmaster--docs"
    },
    {
      "name": "ListTableItem",
      "aliases": [],
      "use": "Строка списка с табличным расположением содержимого.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/List/ListTableItem-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-list-listtableitem--docs"
    },
    {
      "name": "LoaderMiddle",
      "aliases": [],
      "use": "Индикатор ожидания среднего размера внутри области.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Loader/LoaderMiddle-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-loaders-loadermiddle--docs"
    },
    {
      "name": "LoaderScreen",
      "aliases": [],
      "use": "Индикатор загрузки для целого экрана.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/LoaderScreen/LoaderScreen-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-loaders-loaderscreen--docs"
    },
    {
      "name": "LoaderSmall",
      "aliases": [],
      "use": "Небольшой индикатор ожидания рядом с локальным элементом.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Loader/LoaderSmall-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-loaders-loadersmall--docs"
    },
    {
      "name": "Skeleton",
      "aliases": [],
      "use": "Временные контуры содержимого на время загрузки.",
      "avoid": "Не заменяет готовые данные.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Skeleton/Skeleton-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-loaders-skeleton--docs"
    },
    {
      "name": "Marker",
      "aliases": [],
      "use": "Цветная точка, обозначающая статус объекта.",
      "avoid": "Для статуса с текстом — MarkerStatus.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Marker/Marker-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-marker--docs"
    },
    {
      "name": "MarkerStatus",
      "aliases": [],
      "use": "Статус объекта с цветным маркером и текстовым пояснением.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MarkerStatus/MarkerStatus-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-markerstatus--docs"
    },
    {
      "name": "MasterTable",
      "aliases": [],
      "use": "Общая компоновка таблицы с фильтрами, настройками, подвалом и пагинацией.",
      "avoid": "Сами строки и колонки — TableBasic; не обычное поле ввода.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Table/MasterTable-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-mastertable--docs"
    },
    {
      "name": "MediaWidth",
      "aliases": [],
      "use": "Служебное переключение содержимого по ширине; нет самостоятельного визуального элемента.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MediaWidth/MediaWidth-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-mediawidth--docs"
    },
    {
      "name": "MobileView",
      "aliases": [],
      "use": "Служебный выбор мобильного представления, не компонент макета.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MobileView/MobileView-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-mobileview--docs"
    },
    {
      "name": "ModalWindow",
      "aliases": [],
      "use": "Модальное окно для отдельной краткой задачи или сообщения.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ModalWindow/ModalWindow-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-modalwindow--docs"
    },
    {
      "name": "MultiselectField",
      "aliases": [
        "Multiselect",
        "Multi Select"
      ],
      "use": "Поле выбора нескольких значений из списка с отображением выбранных тегами.",
      "avoid": "SelectField выбирает одно; SuggestField нужен для поиска с подсказками.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MultiselectField/MultiselectField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-multiselectfield--docs"
    },
    {
      "name": "Notification",
      "aliases": [],
      "use": "Всплывающее уведомление поверх основного интерфейса.",
      "avoid": "Для сообщения в содержимом — AlertProcess.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Notification/Notification-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-notification--docs"
    },
    {
      "name": "NotificationGrouped",
      "aliases": [],
      "use": "Визуальное объединение нескольких уведомлений в стопку.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Notification/NotificationGrouped-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-notificationgrouped--docs"
    },
    {
      "name": "NumberField",
      "aliases": [
        "Number Input"
      ],
      "use": "Ввод целого или дробного числа: количество, срок, числовой параметр.",
      "avoid": "Для денег — AmountField; идентификатор с маской — MaskedField; не применять форматирование суммы к количеству.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/NumberField/NumberField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-numberfield--docs"
    },
    {
      "name": "OrderedList",
      "aliases": [],
      "use": "Нумерованный текстовый список: последовательность или инструкция.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/OrderedList/OrderedList-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-orderedlist--docs"
    },
    {
      "name": "Overlay",
      "aliases": [],
      "use": "Слой, перекрывающий содержимое интерфейса.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Overlay/Overlay-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-overlay--docs"
    },
    {
      "name": "Page",
      "aliases": [],
      "use": "Компоновка страницы из шапки, тела и подвала.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Page/Page-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-page--docs"
    },
    {
      "name": "BodyPage",
      "aliases": [],
      "use": "Основная область страницы с оформлением и отступами.",
      "avoid": "Внутри установленного LightBox уже есть BodyPage — не дублировать.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Page/BodyPage-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-page-bodypage--docs"
    },
    {
      "name": "FooterPage",
      "aliases": [],
      "use": "Подвал страницы; не отдельное поле формы.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Page/FooterPage-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-page-footerpage--docs"
    },
    {
      "name": "HeaderPage",
      "aliases": [],
      "use": "Шапка страницы; не отдельное поле формы.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Page/HeaderPage-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-page-headerpage--docs"
    },
    {
      "name": "PageIndicators",
      "aliases": [],
      "use": "Компактные индикаторы текущей страницы или слайда.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/PageIndicators/PageIndicators-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-pageindicators--docs"
    },
    {
      "name": "Pagination",
      "aliases": [],
      "use": "Готовое переключение страниц набора данных с настройкой размера страницы.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Pagination/Pagination-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-pagination--docs"
    },
    {
      "name": "PaginationExtended",
      "aliases": [],
      "use": "Настраиваемая композиция элементов пагинации.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Pagination/PaginationExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-pagination-paginationextended--docs"
    },
    {
      "name": "PaginationNavigationExtended",
      "aliases": [],
      "use": "Контейнер для собственного набора элементов навигации пагинации.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/stories/Pagination/PaginationNavigationExtended.stories.tsx",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-pagination-paginationnavigationextended--docs"
    },
    {
      "name": "Portal",
      "aliases": [],
      "use": "Служебный перенос содержимого в другую часть DOM; не визуальный элемент макета.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Portal/Portal-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-portal--docs"
    },
    {
      "name": "Puller",
      "aliases": [],
      "use": "Выдвижная панель-шторка для отдельного содержимого.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Puller/Puller-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-puller--docs"
    },
    {
      "name": "Radio",
      "aliases": [
        "радиокнопка"
      ],
      "use": "Один выбор из нескольких видимых взаимоисключающих вариантов.",
      "avoid": "Для независимых вариантов — Checkbox; для длинного списка — SelectField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Radio/Radio-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-radio--docs"
    },
    {
      "name": "RadioXGroup",
      "aliases": [],
      "use": "Горизонтальная группа вариантов одного выбора.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Radio/RadioXGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-radioxgroup--docs"
    },
    {
      "name": "RadioYGroup",
      "aliases": [],
      "use": "Вертикальная группа вариантов одного выбора.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Radio/RadioYGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-radioygroup--docs"
    },
    {
      "name": "Row",
      "aliases": [],
      "use": "Строка адаптивной сетки для размещения Col.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Row/Row-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-row--docs"
    },
    {
      "name": "SegmentedControl",
      "aliases": [],
      "use": "Несколько видимых переключателей режима: период, вид списка, способ представления.",
      "avoid": "Не подменять им обычный текстовый ввод или длинный список.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SegmentedControl/SegmentedControl-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-segmentedcontrol--docs"
    },
    {
      "name": "SelectExtendedField",
      "aliases": [],
      "use": "Поле выбора с нестандартным выпадающим содержимым: сложные пункты, дерево, фильтр.",
      "avoid": "Обычный плоский список — SelectField; несколько значений — MultiselectField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SelectExtendedField/SelectExtendedField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-selectextendedfield--docs"
    },
    {
      "name": "SelectField",
      "aliases": [
        "Select",
        "ComboBox"
      ],
      "use": "Готовое поле выбора одного значения из плоского списка.",
      "avoid": "Поиск по вводу — SuggestField; сложное содержимое — SelectExtendedField; несколько значений — MultiselectField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SelectField/SelectField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-selectfield--docs"
    },
    {
      "name": "Slider",
      "aliases": [],
      "use": "Приблизительный выбор одного числа на шкале.",
      "avoid": "Для точного ввода — NumberField или AmountField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Slider/Slider-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-slider-slider--docs"
    },
    {
      "name": "SliderExtended",
      "aliases": [],
      "use": "Основа слайдера с настраиваемыми частями и оформлением.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SliderExtended/SliderExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-slider-sliderextended--docs"
    },
    {
      "name": "SliderRange",
      "aliases": [],
      "use": "Выбор двух границ числового диапазона на шкале.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SliderRange/SliderRange-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-slider-sliderrange--docs"
    },
    {
      "name": "SmartSpot",
      "aliases": [],
      "use": "Выразительный фон итогового экрана или карточки результата операции.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SmartSpot/SmartSpot-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-smartspot--docs"
    },
    {
      "name": "SMSField",
      "aliases": [],
      "use": "Ввод цифрового кода подтверждения с повторным запросом кода.",
      "avoid": "Не номер телефона: для него подходит MaskedField с подтверждённой маской.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SMSField/SMSField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-smsfield--docs"
    },
    {
      "name": "Spoiler",
      "aliases": [],
      "use": "Скрываемые подробности внутри основного содержимого.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Spoiler/Spoiler-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-spoiler--docs"
    },
    {
      "name": "StatusTracker",
      "aliases": [],
      "use": "Крупный экран статуса одного объекта или операции с пояснением.",
      "avoid": "Для компактного статуса строки — MarkerStatus.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/StatusTracker/StatusTracker-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-statustracker--docs"
    },
    {
      "name": "Step",
      "aliases": [],
      "use": "Номер и статус отдельного шага процесса.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Step/Step-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-step--docs"
    },
    {
      "name": "Stepper",
      "aliases": [],
      "use": "Готовая последовательность шагов с индикацией прохождения и переключением.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Stepper/Stepper-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-stepper--docs"
    },
    {
      "name": "StepperExtended",
      "aliases": [],
      "use": "Настраиваемая композиция шагов для нестандартного сценария.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Stepper/StepperExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-stepperextended--docs"
    },
    {
      "name": "Suggest",
      "aliases": [],
      "use": "Основа подсказок с собственным управляющим элементом и списком.",
      "avoid": "Для готового поля — SuggestField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Suggest/Suggest-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-suggest--docs"
    },
    {
      "name": "SwipeableArea",
      "aliases": [],
      "use": "Область мобильного свайпа для раскрытия действий над содержимым.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SwipeableArea/SwipeableArea-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-swipeablearea--docs"
    },
    {
      "name": "TableBasic",
      "aliases": [],
      "use": "Таблица записей в строках и колонках: операции, документы, реестр.",
      "avoid": "Для обвязки фильтрами и пагинацией — MasterTable.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Table/TableBasic-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tablebasic--docs"
    },
    {
      "name": "Tabs",
      "aliases": [],
      "use": "Готовое переключение разделов через вкладки.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Tabs/Tabs-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tabs--docs"
    },
    {
      "name": "TabsExtended",
      "aliases": [],
      "use": "Вкладки с нестандартным содержимым и составом.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TabsExtended/TabsExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tabsextended--docs"
    },
    {
      "name": "TabsLine",
      "aliases": [],
      "use": "Вкладки с подчёркиванием, например над таблицей.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TabsLine/TabsLine-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tabsline--docs"
    },
    {
      "name": "Tag",
      "aliases": [],
      "use": "Выбранное значение, которое можно убрать или изменить.",
      "avoid": "Неинтерактивная цветная метка — TagColor.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Tag/Tag-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tag--docs"
    },
    {
      "name": "TagColor",
      "aliases": [],
      "use": "Неинтерактивная цветная метка категории или статуса.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TagColor/TagColor-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tagcolor--docs"
    },
    {
      "name": "TagGroup",
      "aliases": [],
      "use": "Группа выбранных значений с едиными отступами.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TagGroup/TagGroup-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-taggroup--docs"
    },
    {
      "name": "AmountField",
      "aliases": [
        "Amount Input"
      ],
      "use": "Ввод денежной суммы с валютой и форматированием разрядов.",
      "avoid": "Для количества — NumberField; для показа баланса или итога без ввода — Amount.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/AmountField/AmountField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-textfields-amountfield--docs"
    },
    {
      "name": "MaskedField",
      "aliases": [],
      "use": "Ввод по фиксированному формату: телефон, ИНН, реквизиты, идентификатор.",
      "avoid": "Маска должна быть задана требованиями или доступными свойствами; не выдумывать ограничения.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/MaskedField/MaskedField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-textfields-maskedfield--docs"
    },
    {
      "name": "SmallInput",
      "aliases": [],
      "use": "Компактное редактирование короткого значения прямо в плотной верстке.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SmallInput/SmallInput-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-textfields-smallinput--docs"
    },
    {
      "name": "SuggestField",
      "aliases": [],
      "use": "Поле ввода с поиском и подсказками из вариантов: контрагент, адрес, счёт.",
      "avoid": "Не обычный текст без справочника; для сложной композиции — Suggest.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/SuggestField/SuggestField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-textfields-suggestfield--docs"
    },
    {
      "name": "TextareaField",
      "aliases": [
        "TextArea",
        "Text Area",
        "многострочное поле"
      ],
      "use": "Ввод нескольких строк: комментарий, назначение платежа, описание.",
      "avoid": "Не однострочные реквизиты.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TextareaField/TextareaField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-textfields-textareafield--docs"
    },
    {
      "name": "TextField",
      "aliases": [
        "Text Field",
        "поле ввода"
      ],
      "use": "Свободный однострочный текст без специального формата.",
      "avoid": "Деньги — AmountField; число — NumberField; маска — MaskedField; дата — DateField; справочник — SelectField / SuggestField; несколько строк — TextareaField.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TextField/TextField-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-textfields-textfield--docs"
    },
    {
      "name": "ThemeProvider",
      "aliases": [],
      "use": "Служебная настройка темы и токенов; не визуальный элемент макета.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/ThemeProvider/ThemeProvider-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-themeprovider--docs"
    },
    {
      "name": "Tooltip",
      "aliases": [],
      "use": "Всплывающее пояснение элемента коротким текстом.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Tooltip/Tooltip-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-tooltip--docs"
    },
    {
      "name": "TopOverlay",
      "aliases": [],
      "use": "Перекрывающая панель внутри LightBox, например для подтверждения выхода.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TopOverlay/TopOverlay-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-topoverlay--docs"
    },
    {
      "name": "TreeView",
      "aliases": [],
      "use": "Основа дерева с навигацией и своей отрисовкой узлов.",
      "avoid": "Для готового дерева — CollapsibleTree; выбора значений — CheckboxTree.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/TreeView/TreeView-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-treeview--docs"
    },
    {
      "name": "TriggerClickOnKeyDownEvent",
      "aliases": [],
      "use": "Служебный вызов действия по клавише, не визуальный элемент.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Triggers/TriggerClickOnKeyDownEvent-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-triggerclickonkeydownevent--docs"
    },
    {
      "name": "Typography",
      "aliases": [],
      "use": "Семейство отображения текста: Title, Text, Caption, CodeText.",
      "avoid": "Не TextField: текст отображается, а не вводится.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/stories/Typography/Typography.mdx",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-typography--docs"
    },
    {
      "name": "Caption",
      "aliases": [],
      "use": "Очень мелкая подпись либо крупный акцентный показатель.",
      "avoid": "Обычный текст — Text, семантический заголовок — Title.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Typography/Caption-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-typography-caption--docs"
    },
    {
      "name": "CodeText",
      "aliases": [],
      "use": "Моноширинное отображение кодов, реквизитов и идентификаторов.",
      "avoid": "Не поле ввода.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Typography/CodeText-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-typography-codetext--docs"
    },
    {
      "name": "Text",
      "aliases": [],
      "use": "Отображение основного текста, пояснения или готового значения.",
      "avoid": "Не TextField: не предназначен для ввода.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Typography/Text-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-typography-text--docs"
    },
    {
      "name": "Title",
      "aliases": [],
      "use": "Заголовок страницы, секции, карточки или окна.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/Typography/Title-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-typography-title--docs"
    },
    {
      "name": "UnorderedList",
      "aliases": [],
      "use": "Маркированный текстовый список с обычным содержимым пунктов.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/UnorderedList/UnorderedList-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-unorderedlist--docs"
    },
    {
      "name": "UnorderedListExtended",
      "aliases": [],
      "use": "Маркированный список с произвольным составом и маркерами пунктов.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/UnorderedListExtended/UnorderedListExtended-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-unorderedlistextended--docs"
    },
    {
      "name": "UploadZone",
      "aliases": [],
      "use": "Область выбора и перетаскивания файлов.",
      "avoid": "Не текстовое поле пути к файлу; список загруженных файлов оформляется отдельно.",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/UploadZone/UploadZone-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-uploadzone--docs"
    },
    {
      "name": "WindowResizeListener",
      "aliases": [],
      "use": "Служебная реакция на изменение окна; не компонент дизайна.",
      "avoid": "",
      "source": "https://github.com/SberBusiness/triplex-next/blob/main/src/components/WindowResizeListener/WindowResizeListener-ai.md",
      "storybook": "https://triplex-design.ru/storybook/main/?path=/docs/components-windowresizelistener--docs"
    }
  ],
  "snapshotSource": {
    "baseVersion": "2026-11-21",
    "overridesVersion": "2026-11-21-v2.1",
    "description": "Local experimental snapshot with accepted v2 component rules; sync edits only this folder."
  }
};
// END GENERATED LAB TRIPLEX KNOWLEDGE

// Independent, read-only Pixso surface. No canvas/storage mutation in E0–E2.
function labText(value, max = 500) { return typeof value === 'string' ? value.slice(0, max) : ''; }
const labLibraryProtocol='libraries-v2';
function labSelectFrame(api){
  const selection=api.currentPage.selection||[];
  if(selection.length!==1||selection[0].type!=='FRAME'||selection[0].removed)throw new Error('Выделите один FRAME на текущей странице. Библиотека для этого шага не нужна.');
  const frame=selection[0];return {id:frame.id,name:labText(frame.name),width:frame.width,height:frame.height};
}
async function labLibraries(api,diagnostics){
  if(typeof api.getLibraryListAsync!=='function')throw new Error('Pixso API не предоставляет чтение подключённых библиотек.');
  const listed=await api.getLibraryListAsync();
  const entries=Array.isArray(listed)?listed:[listed];
  const libraries=[...new Map(entries
    .filter(item=>item?.subscribed&&typeof item.key==='string'&&item.key.trim())
    .map(item=>[item.key,{key:item.key,name:labText(item.name)||item.key}])).values()];
  if(diagnostics)Object.assign(diagnostics,{responseType:Array.isArray(listed)?'array':typeof listed,listedCount:entries.filter(Boolean).length,subscribedCount:entries.filter(item=>item?.subscribed).length,usableCount:libraries.length});
  return libraries;
}
function labKnowledge(name){
  const normalize=value=>String(value||'').trim().toLowerCase().replace(/[\s_-]+/g,'');
  const wanted=normalize(name);
  if(!wanted)return null;
  return labTriplexKnowledge.components.find(entry=>[entry.name,...(entry.aliases||[])].some(alias=>normalize(alias)===wanted))||null;
}
function labCatalog(assets, libraryKey) {
  const out = [], seen = new Set(), visited = new Set();
  function visit(list, parent, depth = 0, parentKnowledge = null) {
    if(depth>100)throw new Error('Вложенность каталога превышает 100 уровней.');
    for (const asset of list || []) {
      if (!asset || typeof asset !== 'object') continue;
      if(visited.has(asset))continue;
      visited.add(asset);
      const knowledge=labKnowledge(asset.name)||parentKnowledge;
      if (typeof asset.key === 'string' && !seen.has(asset.key)) {
        if (out.length >= 10000) throw new Error('В каталоге больше 10000 записей. Сузьте выбор библиотеки; данные не обрезаны.');
        seen.add(asset.key);
        out.push({ key: asset.key, name: labText(asset.name), type: labText(asset.type, 80), libraryKey, ...(parent ? {parentKey: parent} : {}),...(knowledge?{knowledgeName:knowledge.name,purpose:knowledge.use,knowledgeSource:knowledge.source}:{}) });
      }
      if (Array.isArray(asset.variants)) visit(asset.variants, asset.key || parent, depth+1, knowledge);
    }
  }
  visit(assets);
  return out;
}
async function labInspect(api, {libraryKey} = {}) {
  const selection = api.currentPage.selection || [];
  if (selection.length !== 1 || selection[0].type !== 'FRAME') throw new Error('Выделите один FRAME на текущей странице. GROUP и INSTANCE не подходят.');
  const root = selection[0];
  const nodes = [], seen = new Set(), mainComponents = new Map();
  function visit(node, parentId, depth) {
    if (depth > 100 || nodes.length >= 2000) throw new Error('Фрейм слишком большой для E1: до 2000 узлов и 100 уровней. Данные не обрезаны.');
    if (seen.has(node.id)) throw new Error('Обнаружена повторная ссылка узла.');
    seen.add(node.id);
    const record = {id:node.id,type:node.type,name:labText(node.name),parentId,width:node.width,height:node.height};
    if (node.type === 'TEXT') {
      if (typeof node.characters === 'string' && node.characters.length > 12000) throw new Error('Текстовый слой больше 12000 символов; выберите меньший фрейм.');
      record.text = node.characters;
    }
    if (node.type === 'INSTANCE') {
      if(node.mainComponent){const component=node.mainComponent;mainComponents.set(component.id?'id:'+component.id:component.key?'key:'+component.key:component,component);}
      record.componentKey = node.mainComponent?.key || null;
      record.componentName = labText(node.mainComponent?.name);
      const properties = node.componentProperties;
      if (properties && typeof properties === 'object') {
        record.properties = {};
        for (const [key, property] of Object.entries(properties)) {
          if (!property || typeof property !== 'object') continue;
          if (typeof property.value === 'string' && property.value.length > 12000) throw new Error('Свойство компонента больше 12000 символов.');
          if (['string','number','boolean'].includes(typeof property.value)) record.properties[key] = {type: property.type, value: property.value};
        }
      }
    }
    nodes.push(record);
    for (const child of node.children || []) visit(child, node.id, depth + 1);
  }
  visit(root, null, 0);
  if (typeof api.getLibraryListAsync !== 'function' || typeof api.getLibraryByKeyAsync !== 'function') throw new Error('Pixso API не предоставляет чтение подключённых библиотек.');
  const libraries=await labLibraries(api);
  const libraryError = (message,code) => {
    const error = new Error(message);
    error.code=code;error.libraries=libraries.map(item=>({...item}));
    return error;
  };
  const selectionRequired = reason => libraryError('Неоднозначная библиотека: '+reason+'. Выберите нужную библиотеку в списке E1 и повторите чтение.','LIBRARY_SELECTION_REQUIRED');
  const readCatalog = async library => {
    let data;
    try {data=await api.getLibraryByKeyAsync(library.key);}
    catch {throw libraryError('Не удалось прочитать библиотеку «'+library.name+'». Проверьте её доступность в Pixso и повторите E1.','LIBRARY_CATALOG_UNAVAILABLE');}
    if(data?.componentList!==undefined&&!Array.isArray(data.componentList))throw libraryError('Библиотека «'+library.name+'» вернула некорректный каталог компонентов.','LIBRARY_CATALOG_UNAVAILABLE');
    const components=labCatalog(data?.componentList,library.key);
    if(!components.length)throw libraryError('Библиотека «'+library.name+'» вернула пустой каталог. Выберите библиотеку с компонентами формы.','LIBRARY_CATALOG_EMPTY');
    return {key:library.key,name:library.name || labText(data?.name),components};
  };
  let catalog, selectionMethod;
  if(libraryKey !== undefined) {
    if(typeof libraryKey !== 'string'||!libraryKey.trim())throw libraryError('Выберите непустой ключ подключённой библиотеки.','LIBRARY_SELECTION_REQUIRED');
    const library=libraries.find(item=>item.key===libraryKey);
    if(!library)throw libraryError('Выбранная библиотека больше не подключена или недоступна. Выберите её заново.','LIBRARY_SELECTION_REQUIRED');
    catalog=await readCatalog(library);selectionMethod='explicit';
  } else {
    const ownerKeys=new Set();let unresolvedOwners=0;
    for(const component of mainComponents.values()) {
      if(typeof component.getLibraryInfoAsync!=='function'){unresolvedOwners++;continue;}
      try {const info=await component.getLibraryInfoAsync();if(typeof info?.key==='string'&&info.key.trim())ownerKeys.add(info.key);else unresolvedOwners++;}
      catch {unresolvedOwners++; /* Partial owner data is not a unique source. */ }
    }
    if(ownerKeys.size>1)throw selectionRequired('компоненты выбранного фрейма принадлежат нескольким библиотекам');
    if(ownerKeys.size===1&&unresolvedOwners===0) {
      const owner=libraries.find(item=>ownerKeys.has(item.key));
      if(owner){catalog=await readCatalog(owner);selectionMethod='instance-library';}
    }
    if(!catalog) {
      const catalogs=[],failures=[];
      for(const library of libraries) {
        try {catalogs.push(await readCatalog(library));}
        catch(error){failures.push(error);}
      }
      if(!catalogs.length) {
        if(failures.length)throw failures[0];
        throw new Error('Подключённые библиотеки не вернули каталог. Подключите Triplex в Pixso и повторите E1.');
      }
      const instanceKeys=new Set(nodes.map(node=>node.componentKey).filter(Boolean));
      const exact=catalogs.filter(item=>item.components.some(component=>instanceKeys.has(component.key)));
      if(exact.length>1)throw selectionRequired('ключи компонентов найдены в нескольких каталогах');
      if(exact.length===1){catalog=exact[0];selectionMethod='component-key';}
      else {
        if(failures.length)throw selectionRequired('часть каталогов недоступна или пуста, принадлежность компонентов не установлена');
        const triplex=catalogs.filter(item=>/triplex/i.test(item.name));
        if(triplex.length>1)throw selectionRequired('подключено несколько библиотек Triplex');
        if(triplex.length===1){catalog=triplex[0];selectionMethod='unique-triplex-name';}
        else if(catalogs.length===1){catalog=catalogs[0];selectionMethod='only-catalog';}
        else throw selectionRequired(catalogs.map(item=>item.name).join(', '));
      }
    }
  }
  if (api.currentPage.selection?.length !== 1 || api.currentPage.selection[0].id !== root.id || root.removed) throw new Error('Выделение изменилось во время чтения. Повторите E1.');
  const result = {stage:'E1',frame:{id:root.id,name:labText(root.name)},nodes,catalog,libraries:libraries.map(item=>({...item})),librarySelection:{key:catalog.key,name:catalog.name,method:selectionMethod},knowledgeVersion:labTriplexKnowledge.version,readOnly:true,limitations:['E1 читает каталог и текущие свойства. Импорт, проверка всех вариантов и рисование здесь не выполняются. Справочник описывает назначение, а не доступность в библиотеке.']};
  if (JSON.stringify(result).length > 500000) throw new Error('Результат E1 превышает 500000 символов. Выберите меньший фрейм/каталог; данные не обрезаны.');
  return result;
}
// E4–E6 canvas runtime. All mutable state belongs to this plugin session.
// Semantic presentation contract shared with the bridge via the CommonJS export.
function labValidatePresentation(plan){
  const roles=['page-title','section-title','readonly','field','paragraph','primary-action','secondary-action','signature-code','content'];
  const templates=['stacked-form','form-with-signature-panel','investment-application'];
  const v2=plan.schemaVersion===2;
  if(plan.schemaVersion!==undefined&&!v2)throw new Error('Неизвестная версия плана E3. Пересоздайте E3.');
  if(v2&&!templates.includes(plan.composition)||plan.composition!==undefined&&!templates.includes(plan.composition))throw new Error('Неизвестная композиция E3.');
  if(plan.composition==='investment-application'&&!v2)throw new Error('Композиция investment-application требует schemaVersion 2. Пересоздайте E3.');
  const groups=new Map(plan.groups.map(g=>[g.id,g]));
  function screen(e,seen=new Set()){
    if(seen.has(e.id))throw new Error('Цикл групп E3.');seen.add(e.id);
    const p=groups.get(e.parentId);return e.screen||(p?screen(p,seen):'form');
  }
  const pageTitles=new Set();
  for(const e of [...plan.groups,...plan.items]){
    if(e.order!==undefined&&(!Number.isSafeInteger(e.order)||e.order<0||e.order>10000)||v2&&e.order===undefined)throw new Error('Нужен корректный order E3: '+e.id+'.');
    if(v2&&e.parentId===null&&!e.screen)throw new Error('Укажите screen для верхнего блока E3: '+e.id+'.');
    if(e.layout!==undefined&&!['stack','readonly-grid','form-grid'].includes(e.layout))throw new Error('Неизвестная раскладка группы E3.');
  }
  for(const i of plan.items){
    if(i.role!==undefined&&!roles.includes(i.role)||v2&&i.component!=='StatusTracker'&&!roles.includes(i.role))throw new Error('Неизвестная или отсутствующая роль E3: '+i.id+'.');
    const stage=screen(i),role=i.role;
    if(i.component==='SMSField'&&stage!=='signature')throw new Error('СМС-код требует отдельного screen: signature. Пересоздайте E3.');
    if(role==='signature-code'&&i.component!=='SMSField'||i.component==='SMSField'&&v2&&role!=='signature-code')throw new Error('Роль signature-code требует SMSField.');
    if(['primary-action','secondary-action'].includes(role)&&i.component!=='Button'||role==='field'&&!(/Field$/.test(i.component)||/^(Checkbox|Radio|Slider|SegmentedControl|DateRange|MonthYearRange|UploadZone)/.test(i.component)))throw new Error('Роль не соответствует компоненту E3: '+i.id+'.');
    if(['page-title','section-title','readonly','paragraph'].includes(role)&&!['Text','Title','Caption','CodeText',...(role==='readonly'?['Amount']:[])].includes(i.component))throw new Error('Текстовая роль не соответствует компоненту E3: '+i.id+'.');
    if(role==='page-title'){
      if(i.parentId!==null||pageTitles.has(stage))throw new Error('Нужен один заголовок страницы вне карточек на этап.');
      pageTitles.add(stage);
    }
  }
  if(plan.composition==='investment-application'&&!pageTitles.has('form'))throw new Error('Для заявления нужен page-title на form. Пересоздайте E3.');
  for(const g of plan.groups)if(g.layout==='form-grid'&&plan.groups.some(c=>c.parentId===g.id))throw new Error('form-grid допускает элементы без вложенных групп.');
  for(const g of plan.groups)if(g.layout==='readonly-grid'){
    if(plan.groups.some(c=>c.parentId===g.id)||plan.items.some(i=>i.parentId===g.id&&i.role!=='readonly'))throw new Error('readonly-grid допускает только readonly-строки.');
  }
}
function labValidateCanvasPlan(plan){
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const allowed=(v,ks)=>obj(v)&&Object.keys(v).every(k=>ks.includes(k));
  const txt=(v,n=3000)=>typeof v==='string'&&v.trim()&&v.length<=n;
  if(!allowed(plan,['schemaVersion','composition','groups','items','rules','questions','limitations']))throw new Error('Повреждён план E3.');
  for(const k of ['groups','items','rules'])if(!Array.isArray(plan[k])||plan[k].length>256)throw new Error('План E3 превышает лимит или повреждён.');
  for(const k of ['questions','limitations'])if(!Array.isArray(plan[k])||plan[k].length>256||plan[k].some(v=>!txt(v,12000)))throw new Error('Некорректные вопросы/ограничения E3.');
  if(!plan.items.length)throw new Error('План E3 пуст.');
  const ids=new Set(),parents=new Map(),types=new Set(labTriplexKnowledge.components.map(c=>c.name));
  for(const [list,ks] of [[plan.groups,['id','parentId','title','component','screen','order','layout','requirementIds']],[plan.items,['id','parentId','label','component','description','required','options','value','screen','role','order','requirementIds']]])for(const e of list){
    if(!allowed(e,ks)||!txt(e.id,128)||ids.has(e.id)||!(e.parentId===null||txt(e.parentId,128))||!Array.isArray(e.requirementIds)||!e.requirementIds.length||e.requirementIds.some(id=>!txt(id,128)))throw new Error('Неверные ID/ссылки/поля E3.');
    if(e.screen!==undefined&&!['form','review','signature'].includes(e.screen))throw new Error('Неизвестный экран E3.');
    ids.add(e.id);
  }
  for(const g of plan.groups){if(!txt(g.title)||g.component!==undefined&&g.component!=='Island')throw new Error('Неверная группа E3.');parents.set(g.id,g.parentId);}
  for(const [id,parent] of parents){const seen=new Set([id]);let next=parent;while(next!==null){if(!parents.has(next)||seen.has(next))throw new Error('Цикл или отсутствующий родитель E3.');seen.add(next);next=parents.get(next);}}
  for(const i of plan.items){
    if(!txt(i.label)||!types.has(i.component)||i.parentId!==null&&!parents.has(i.parentId)||i.description!==undefined&&!txt(i.description,6000)||i.required!==undefined&&typeof i.required!=='boolean')throw new Error('Неверный элемент E3.');
    if(i.value!==undefined&&(!txt(i.value,3000)||i.component!=='Amount'))throw new Error('value поддержан только для суммы Amount.');
    if(i.options!==undefined&&(!Array.isArray(i.options)||i.options.length>256||i.options.some(o=>!allowed(o,['value','label'])||!txt(o.value,500)||!txt(o.label,1000))))throw new Error('Неверные варианты E3.');
  }
  const groupRecords=new Map(plan.groups.map(g=>[g.id,g]));
  function screenOf(e){const parent=groupRecords.get(e.parentId),inherited=parent?screenOf(parent):'form';if(parent&&e.screen&&e.screen!==inherited)throw new Error('Вложенный элемент меняет экран E3.');return e.screen||inherited;}
  [...plan.groups,...plan.items].forEach(screenOf);
  labValidatePresentation(plan);
  for(const r of plan.rules){
    if(!allowed(r,['id','kind','text','targets','requirementIds'])||!txt(r.id,128)||ids.has(r.id)||!txt(r.text,12000)||!['visibility','validation','outcome','other'].includes(r.kind)||!Array.isArray(r.targets)||r.targets.some(id=>!ids.has(id))||!Array.isArray(r.requirementIds)||!r.requirementIds.length)throw new Error('Неверное правило E3.');
    ids.add(r.id);
  }
  if(JSON.stringify(plan).length>250000)throw new Error('План слишком велик для E4.');
}
function labCanvasTree(node){
  let count=0;
  const seen=new Set();
  function visit(n,depth){
    if(!n||n.removed||depth>100||++count>5000||seen.has(n.id))throw new Error('Макет удалён или превышает лимит снимка E4 (5000 узлов/100 уровней).');
    seen.add(n.id);
    const out={id:n.id,type:n.type};
    for(const k of ['name','x','y','width','height','visible','locked','rotation','opacity','fills','strokes','effects','cornerRadius','characters','fontName','fontSize','textAlignHorizontal','componentProperties','layoutMode','itemSpacing','paddingTop','paddingBottom','paddingLeft','paddingRight','relativeTransform','constraints','primaryAxisSizingMode','counterAxisSizingMode','primaryAxisAlignItems','counterAxisAlignItems','layoutAlign','layoutGrow','layoutPositioning','blendMode','strokeWeight','strokeAlign','dashPattern','topLeftRadius','topRightRadius','bottomLeftRadius','bottomRightRadius','isMask','fillStyleId','strokeStyleId','effectStyleId','textStyleId','textStyles','letterSpacing','lineHeight','textCase','textDecoration','paragraphSpacing','textAutoResize','hyperlink']){
      const v=n[k];if(v!==undefined)out[k]=typeof v==='symbol'?String(v):v;
    }
    if(n.children)out.children=n.children.map(c=>visit(c,depth+1));
    return out;
  }
  const result=JSON.stringify(visit(node,0));
  if(result.length>1000000)throw new Error('Снимок холста превышает 1 МБ.');
  return result;
}
// Local recommendations use catalog names and the accepted plan; no model call or import.
const labBindingAliases={
  Island:['остров','смысловой блок','карточка формы'],
  StatusTracker:['экран статуса','экран результата','финальный статус'],
  TextField:['текстовое поле','поле ввода текста','text input','input text'],
  NumberField:['числовое поле','числовой ввод','numeric input','number input'],
  AmountField:['поле суммы','ввод суммы','amount input','currency input'],
  Amount:['денежная сумма','итоговая сумма'],
  SelectField:['выбор из списка','выпадающий список','single select'],
  MultiselectField:['множественный выбор','multi select','multiple select'],
  DateField:['поле даты','date input'],
  SMSField:['смс код','код смс','sms code','код подтверждения'],
  TextareaField:['многострочное поле','многострочный ввод','text area'],
  Button:['кнопка'],Checkbox:['чекбокс','флажок'],Radio:['радиокнопка'],Tooltip:['подсказка'],
  Text:['текст для чтения','простой текст'],Title:['заголовок'],Caption:['подпись текста']
};
function labBindingWords(value){return String(value||'').replace(/([a-z0-9])([A-Z])/g,'$1 $2').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9=]+/g,' ').trim();}
const labBindingTerms=labTriplexKnowledge.components.map(entry=>({type:entry.name,terms:[...new Set([entry.name,...(entry.aliases||[]),...(labBindingAliases[entry.name]||[])])].map(alias=>{const term=labBindingWords(alias);return {term,flat:term.replace(/[^a-zа-я0-9]/g,'')};})}));
function labBindingType(path){
  const words=' '+labBindingWords(path)+' ',compact=words.replace(/[^a-zа-я0-9]/g,'');
  if(/(?: input | поле | ввод )/.test(words)){
    const kind=words.match(/(?:type|тип)\s*=\s*(multi select|multiselect|textarea|number|numeric|amount|currency|date|select|text|текст|число|сумма|дата)(?= |$)/)?.[1];
    const fields={'multi select':'MultiselectField',multiselect:'MultiselectField',textarea:'TextareaField',number:'NumberField',numeric:'NumberField',amount:'AmountField',currency:'AmountField',date:'DateField',select:'SelectField',text:'TextField','текст':'TextField','число':'NumberField','сумма':'AmountField','дата':'DateField'};
    if(kind)return fields[kind];
  }
  const matches=[];
  for(const entry of labBindingTerms){
    let score=0;
    for(const {term,flat} of entry.terms)if(words.includes(' '+term+' ')||(flat.length>=5&&compact.includes(flat)))score=Math.max(score,flat.length);
    if(score)matches.push({type:entry.type,score});
  }
  matches.sort((a,b)=>b.score-a.score);
  return matches.length&&(!matches[1]||matches[0].score>matches[1].score)?matches[0].type:null;
}
function labBindingCatalog(assets,libraryKey){
  const paths=new Map(),seen=new Set();
  function visit(list,parents=[],depth=0){
    if(depth>100)throw new Error('Вложенность каталога превышает 100 уровней.');
    for(const asset of list||[]){
      if(!asset||typeof asset!=='object'||seen.has(asset))continue;seen.add(asset);
      const path=parents.concat(labText(asset.name)).filter(Boolean);
      if(asset.key&&!paths.has(asset.key))paths.set(asset.key,path.join(' / '));
      if(Array.isArray(asset.variants))visit(asset.variants,path,depth+1);
    }
  }
  const flat=labCatalog(assets,libraryKey);visit(assets);
  return flat.filter(c=>c.type!=='COMPONENT_SET').map(c=>{const path=paths.get(c.key)||c.name;return {...c,path,bindingType:c.knowledgeName||labBindingType(path)};});
}
function labBindingStatus(value){
  let words=labBindingWords(value);
  const negative=/(?:не исполн|не выполн|не отправ|неуспеш|не удалось)/.test(words);
  if(negative)return 'failure';
  words=words.replace(/без ошиб\S*/g,'');
  const states=[];
  if(/(?:error|failure|failed|reject|declin|ошиб|отклон|отказ)/.test(words))states.push('failure');
  if(/(?:success|complete|executed|\bdone\b|успех|успеш|исполн|выполн|заверш|подтвержден|confirmed)/.test(words))states.push('success');
  if(/(?:\bsent\b|отправлен|отправлено)/.test(words))states.push('sent');
  if(/(?:created|draft|создан|черновик)/.test(words))states.push('created');
  if(/(?:pending|process|waiting|progress|ожидан|обработ|в процессе|на подписи)/.test(words))states.push('pending');
  if(states.length===2&&states.includes('sent')&&states.includes('success'))return 'sent';
  return states.length===1?states[0]:null;
}
function labBindingVariantWords(path){
  return labBindingWords(path).replace(/\b(?:disabled|hover|focused|focus|pressed|loading|readonly|read only|error|invalid|required|checked|selected|success)(?:\s*=\s*|\s+)(?:false|off|no|0|нет|ложь)\b/g,'').replace(/(?:no error|без ошиб\S*)/g,'');
}
function labDeferredStatuses(plan){
  return (plan.items||[]).filter(i=>i.component==='StatusTracker').map(i=>({id:i.id,component:i.component,label:i.label,reason:'Финальные экраны отложены до отдельного шага после приёмки формы и подписи.'}));
}
// StatusTracker stays in the E3 plan, but this pass of E4 does not bind or place final result screens.
function labBindingEntries(plan){return [...plan.groups.filter(g=>g.component).map(g=>({...g,label:g.title})),...plan.items.filter(i=>i.component!=='StatusTracker'&&!['page-title','section-title','paragraph','readonly'].includes(i.role))];}
function labPickTypographyKey(candidates,type,role){
  const ranked=[];
  for(const c of candidates.values()){
    if((c.knowledgeName||c.bindingType)!==type)continue;
    const words=labBindingVariantWords(c.path||c.label);let score=1000;
    if(/(?:default|normal|enabled|\brest\b|\bidle\b|по умолчанию|обычн|базов)/.test(words))score+=100;
    if(/(?:disabled|hover|focus|pressed|inverse|error|invalid|недоступ|неактив)/.test(words))score-=1800;
    if(role==='page-title'&&/(?:h1|page|large|display)/.test(words))score+=300;
    if(role==='page-title'&&/\b28\b/.test(words))score+=100;
    if(role==='section-title'&&/(?:h2|h3|section|medium)/.test(words))score+=300;
    if(role==='section-title'&&/\b(?:h3|20)\b/.test(words))score+=100;
    if(['body','readonly','paragraph'].includes(role)&&/(?:body|regular|primary)/.test(words))score+=200;
    if(['label','caption'].includes(role)&&/(?:caption|label|secondary)/.test(words))score+=200;
    ranked.push({key:c.key,score,path:c.path||c.label});
  }
  ranked.sort((a,b)=>b.score-a.score||a.path.localeCompare(b.path)||a.key.localeCompare(b.key));
  return ranked[0]?.score>0?ranked[0].key:null;
}
function labRecommendBinding(entry,plan,candidates){
  const type=entry.component,context=[entry.label,entry.description||''].join(' '),rules=plan.rules.filter(r=>r.targets.includes(entry.id));
  const ruleStates=[...new Set(rules.map(r=>labBindingStatus(r.text)).filter(Boolean))];
  const intent=type==='StatusTracker'?(labBindingStatus(entry.label)||labBindingStatus(entry.description)||(ruleStates.length===1?ruleStates[0]:null)):null;
  const wantsReadonly=entry.role==='readonly'||/(?:read only|readonly|только (?:для )?чтени|нередактируем)/.test(labBindingWords(entry.description));
  const destructive=type==='Button'&&/(?:удал|отозв|аннулир|delete|destroy|revoke)/.test(labBindingWords(entry.label));
  const secondary=type==='Button'&&(entry.role==='secondary-action'||/(?:отмен|назад|cancel|back)/.test(labBindingWords(entry.label)));
  const primary=type==='Button'&&!secondary&&(entry.role==='primary-action'||/(?:отправ|продолж|подпис|сохран|инвест|submit|continue|save)/.test(labBindingWords(entry.label)));
  const ranked=[];
  for(const c of candidates.values()){
    if((c.knowledgeName||c.bindingType)!==type)continue;
    const words=labBindingVariantWords(c.path||c.label),candidateState=type==='StatusTracker'?labBindingStatus(words):null;
    let score=1000;const notes=[];
    if(type==='Button'&&!destructive&&/(?:danger|destructive|negative|critical|критич|опасн|красн|удален)/.test(words))continue;
    if(/(?:illustration only|icon only|только иллюстрация|только иконка)/.test(words)&&type==='StatusTracker')continue;
    if(/(?:default|normal|enabled|\brest\b|\bidle\b|по умолчанию|обычн|базов)/.test(words)){score+=100;notes.push('обычное состояние');}
    if(/(?:disabled|недоступ|неактив|отключен)/.test(words))score-=800;
    if(/(?:hover|focus|pressed|наведен|нажат|фокус)/.test(words))score-=600;
    if(/(?:inverse|inverted|on dark|dark background|инверс)/.test(words))score-=600;
    if(type==='StatusTracker'){
      if(intent&&candidateState===intent){score+=450;notes.push('статус соответствует плану');}
      else if(intent&&candidateState){
        if(intent==='sent'&&candidateState==='success'||intent==='created'&&candidateState==='pending'){score+=160;notes.push('близкое визуальное состояние, проверьте');}
        else score-=1600;
      }else if(candidateState&&!intent)score-=450;
    }else{
      if(/(?:\berror\b|invalid|\bloading\b|ошиб|загруз)/.test(words))score-=800;
      const readonly=/(?:readonly|read only|только (?:для )?чтени)/.test(words);
      if(readonly){score+=wantsReadonly?200:-300;if(wantsReadonly)notes.push('только для чтения');}
      if(/(?:\bchecked\b|\bselected\b|заполнен)/.test(words))score-=180;
      if(entry.required===true&&/(?:required|обязательн)/.test(words)){score+=60;notes.push('обязательное поле');}
      if(primary&&/(?:primary|основн)/.test(words)||secondary&&/(?:secondary|вторичн)/.test(words)){score+=180;notes.push(secondary?'действие возврата/отмены':'основное действие');}
      if(primary&&/(?:secondary|вторичн)/.test(words)||secondary&&/(?:primary|основн)/.test(words))score-=100;
    }
    const overlap=[...new Set(labBindingWords(context).split(' ').filter(t=>t.length>=5))].filter(t=>words.includes(t)).length;
    score+=Math.min(30,overlap*5);
    if(score>=500)ranked.push({candidate:c,score,notes,candidateState});
  }
  ranked.sort((a,b)=>b.score-a.score||(a.candidate.path||a.candidate.label).localeCompare(b.candidate.path||b.candidate.label)||a.candidate.key.localeCompare(b.candidate.key));
  const best=ranked[0];
  if(!best)return {candidate:null,confidence:'missing',reason:'Не найден подходящий '+type+(intent?' для «'+entry.label+'»':'')+'. Можно исправить через ручной поиск.'};
  const tied=ranked[1]?.score===best.score,stateUnclear=type==='StatusTracker'&&(!intent||best.candidateState!==intent);
  const inferred=!best.candidate.knowledgeName;
  const confidence=tied||stateUnclear?'low':inferred||ranked[1]&&best.score-ranked[1].score<30?'medium':'high';
  const reason=['Тип '+type+(inferred?' распознан по названию в каталоге':' совпадает с планом'),...best.notes];
  if(tied)reason.push('есть равноценные варианты: предложен один, можно заменить');
  if(stateUnclear)reason.push(intent?'в каталоге нет точного состояния, проверьте оформление':'статус в плане не определён однозначно');
  return {candidate:best.candidate,confidence,reason:reason.join('; ')};
}

// Actions, controls and state components are not data to retain on signature/result screens.
const labContextExcluded=['Button','ButtonIcon','ButtonDropdown','ButtonDropdownExtended','StatusTracker','SMSField','Title','Tooltip','AlertContext','AlertProcess','Checkbox','Radio','Link','Divider','Gap','HelpBox','UploadZone'];
// Synthetic presentation data is generated locally, independently of product and model output.
// Patterns are matched at word starts of the normalized label. Order matters: the kind of value
// (requisite, date, rate, count, money) wins over the subject it belongs to ("ИНН эмитента" is a number).
const labMockComponents=['Text','TextField','NumberField','AmountField','Amount','DateField','DateRange','MonthYearField','SelectField','SelectExtendedField','MultiselectField','SuggestField','MaskedField','TextareaField'];
const labMockExamples=[
  ['инн(?: |$)','0000000000'],['кпп(?: |$)','000000000'],['огрн','0000000000000'],['бик(?: |$)','000000000'],['снилс','000-000-000 00'],
  ['телефон','+7 900 000-00-00'],['email|e mail|электронн[а-я]* почт','user@example.test'],
  ['время','15.01.2027 12:00'],
  ['дата|срок|погашен|действует до|окончани','15.01.2027'],
  ['ставк|процент|дол[яи](?: |$)','12,5 %'],
  ['количеств|кол во','10'],
  ['цена|стоимост|номинал|тариф','1 000,00 ₽'],
  ['сумма|итого|баланс|остаток|лимит','10 000,00 ₽'],
  ['периодичн|частота|выплат','Ежемесячно'],
  ['доход|комисси|вознагражден|налог','1 250,00 ₽'],
  ['счет','40702810000000000000'],['кошел','Демо-кошелёк'],
  ['идентификатор|номер|код(?:а|у|ом)?(?: |$)','DEMO-001'],
  ['ф и о|фио|подписант|руководител|представител|сотрудник|владел|фамили|имя(?: |$)','Примеров Алексей Иванович'],
  ['должност','Генеральный директор'],
  ['адрес','г. Москва, ул. Примерная, д. 1'],['почт','user@example.test'],
  ['валют','RUB'],['страна|гражданств','Россия'],['город','Москва'],
  ['назначени','Оплата по договору DEMO-001'],
  ['описани|комментари|примечани','Пример текста описания'],
  ['услови|документ|договор|файл|оферт|ссылк','Смотреть']
].map(([words,value])=>[new RegExp('(?:^| )(?:'+words+')'),value]);
function labMockParty(words){
  if(/(?:^| )банк/.test(words))return 'АО «Демо Банк»';
  return /(?:^| )(?:эмитент|организац|компани|предприяти|юридическ|получател|отправител|плательщик|поставщик|покупател|продав|контрагент|заявител|клиент|заемщик|кредитор)/.test(words)?'ООО «Демо Компания»':null;
}
// Instructional or legal copy is not a field: it has no value to illustrate.
function labMockSentence(value){
  const label=String(value||'').trim();
  return label.length>60||/[!?;]/.test(label)||/[a-zа-яё]{4,}\.(?:\s|$)/i.test(label)||label.split(/\s+/).length>6;
}
function labMockValue(item,context=''){
  if(item.value!==undefined)return {value:item.value,source:'plan'};
  if(!labMockComponents.includes(item.component))return null;
  const mock=value=>({value,source:'mock'});
  const fallback={NumberField:'10',AmountField:'10 000,00 ₽',Amount:'10 000,00 ₽',DateField:'15.01.2027',DateRange:'15.01.2027 — 15.02.2027',MonthYearField:'01.2027'}[item.component];
  const typed={NumberField:/^\d+(?:,\d+)?$/,AmountField:/₽/,Amount:/₽/,DateField:/^\d{2}\.\d{2}\.\d{4}$/}[item.component];
  if(item.options?.length&&!fallback)return mock(item.options[0].label);
  if(!labMockSentence(item.label)){
    const label=labBindingWords(item.label);
    let value=null;
    if(/(?:^| )(?:наименован|назван)/.test(label))value=labMockParty(label)||labMockParty(labBindingWords(context))||'Пример наименования';
    for(const [pattern,example] of labMockExamples){if(value)break;if(pattern.test(label)&&(example!=='Смотреть'||item.component==='Text'))value=example;}
    value=value||labMockParty(label);
    if(value&&item.component==='NumberField')value=value.replace(/ %$/,'');
    if(value&&(!typed||typed.test(value))&&!['DateRange','MonthYearField'].includes(item.component))return mock(value);
  }
  if(fallback)return mock(fallback);
  if(item.component==='Text')return !item.description&&labBindingWords(item.label).split(' ').length<=4&&!labMockSentence(item.label)?mock('Пример значения'):null;
  return mock({TextareaField:'Пример текста',SelectField:'Пример варианта',SelectExtendedField:'Пример варианта',MultiselectField:'Пример варианта'}[item.component]||'Пример значения');
}

// Local adapter: inspect only a newly created instance, never the source page.
// This contract deliberately contains no product research or model instructions.
async function labFillComponent(api, instance, item, sample=null) {
  const nodes=[],seen=new Set();
  function visit(n,depth){
    if(depth>60||nodes.length>=1500||seen.has(n.id))throw new Error('Экземпляр слишком сложен для безопасного заполнения E4.');
    seen.add(n.id);nodes.push(n);for(const child of n.children||[])visit(child,depth+1);
  }
  visit(instance,0);
  const normalize=s=>String(s||'').trim().toLowerCase().replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').replace(/\s+/g,' ');
  const aliases={label:['label','field label','подпись'],title:['title','title text','heading','заголовок','an informative title that captures the main idea of this section or feature'],button:['button text','button label','текст кнопки'],description:['description','helper text','описание'],value:['typed value','value','amount','сумма','значение'],link:['link text'],message:['contextual message','context message','alert context','alertcontext'],tooltip:['tooltip','help tooltip','help icon','hint icon','tooltip icon']};
  const texts=nodes.filter(n=>n.type==='TEXT');
  const matches=role=>texts.filter(n=>aliases[role].includes(normalize(n.name))||aliases[role].includes(normalize(n.characters)));
  const typography=['Text','Title','Caption','CodeText'].includes(item.component);
  const primaryRoles=item.component==='Amount'?[]:item.component==='Button'?['button','label']:item.component==='StatusTracker'?['title','label']:['label','title'];
  let primary=null;
  for(const role of primaryRoles){const found=matches(role);if(found.length){if(found.length===1)primary=found[0];break;}}
  if(!primary&&typography&&texts.length===1)primary=texts[0];
  const descriptions=matches('description'),description=descriptions.length===1?descriptions[0]:null;
  async function write(n,value){
    const fonts=typeof n.getRangeAllFontNames==='function'&&n.characters.length?n.getRangeAllFontNames(0,n.characters.length):[n.fontName];
    for(const font of fonts){if(!font||typeof font.family!=='string')throw new Error('Не удалось определить шрифт внутреннего текста E4.');await api.loadFontAsync(font);}
    n.characters=value;n.visible=true;
  }
  // Keep library typography: write characters only, never overwrite fontSize/fills/styles of recognized slots.
  if(primary)await write(primary,item.label);
  if(description&&item.description)await write(description,item.description);
  const amountTexts=item.component==='Amount'?texts.filter(n=>matches('value').includes(n)||/\d/.test(n.characters)&&/^[\d\s.,₽$€ррубRUB—–-]+$/i.test(n.characters)):[];
  if(amountTexts.length===1)await write(amountTexts[0],item.value||sample?.value||'—');
  const placeholderTexts=texts.filter(n=>['type code','placeholder','введите код'].includes(normalize(n.characters))||normalize(n.name)==='placeholder');
  if(item.component==='SMSField'&&placeholderTexts.length===1)await write(placeholderTexts[0],'Введите код');
  let sampleSlot=amountTexts.length===1?amountTexts[0]:null;
  if(sample&&!sampleSlot){
    const values=matches('value').filter(n=>n!==primary);
    if(values.length===1){sampleSlot=values[0];await write(sampleSlot,sample.value);
      let current=sampleSlot;while(current&&current!==instance){current.visible=true;current=current.parent;}
      for(const placeholder of placeholderTexts)if(placeholder!==sampleSlot&&placeholder!==primary)placeholder.visible=false;
    }
  }


  if(typography&&primary){
    const keep=new Set([instance]);
    for(const slot of [primary,sampleSlot,description&&item.description?description:null].filter(Boolean)){
      let current=slot;while(current&&current!==instance){keep.add(current);current=current.parent;}
    }
    for(const n of nodes)if(!keep.has(n))n.visible=false;
  }
  if(item.component==='SelectField'){const values=matches('value');if(values.length===1&&['value','typed value'].includes(normalize(values[0].characters)))await write(values[0],'Выберите');}
  // Hide only explicitly identified optional slots or exact demo text. Never blanket-hide icons.
  const demo=/^(?:label|value|typed value|tab name|type code|an explanatory[^\n]*|description|(?:\(\d+\) )?description\.?|link text|button text|this message provides (?:additional )?context or highlights important information to note\.)$/i;
  for(const n of texts){
    if(n===primary||n===sampleSlot||n===description&&item.description||amountTexts.includes(n)||item.component==='SMSField'&&placeholderTexts.includes(n))continue;
    if(demo.test(String(n.characters||'').trim().replace(/\s+/g,' ')))n.visible=false;
  }
  for(const role of ['description','link','message','tooltip','button']){
    const supplied=role==='description'&&Boolean(item.description);
    if(supplied)continue;
    for(const n of nodes){
      if(n===instance||n.type==='TEXT'||![...aliases[role],...(role==='button'?['button']:[])].includes(normalize(n.name)))continue;
      // A wrapper is optional only if it contains no substantive text or functional instance.
      const descendants=[];function collect(x){for(const c of x.children||[]){descendants.push(c);collect(c);}}collect(n);
      const visibleText=descendants.some(c=>c.type==='TEXT'&&c.visible!==false&&String(c.characters||'').trim());
      const hiddenDemo=descendants.some(c=>c.type==='TEXT'&&c.visible===false&&demo.test(String(c.characters||'').trim().replace(/\s+/g,' ')));
      if(!visibleText&&(hiddenDemo||role==='tooltip'||role!=='button'&&!descendants.some(c=>c.type==='INSTANCE')))n.visible=false;
    }
  }
  return {label:primary,value:sampleSlot,description:description&&item.description?description:null,warnings:[...(!primary&&item.component!=='Amount'?['Внутренняя подпись не определена однозначно; использован внешний текст.']:[]),...(item.description&&!description?['Внутреннее пояснение не определено однозначно; использован внешний текст.']:[])]};
}

const labCanvasProtocol='e4-reference-v14';
function labCanvasReference(node){
  // E4 uses the FRAME as a position/size reference, never as a tree to inspect.
  return JSON.stringify({id:node.id,type:node.type,name:node.name,parentId:node.parent?.id,removed:node.removed,locked:node.locked,x:node.x,y:node.y,width:node.width,height:node.height,absoluteTransform:node.absoluteTransform});
}
function labCreateCanvasRuntime(api){
  let busy=false,sequence=0,draft=null,active=null;
  const session=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const uid=kind=>kind+'-'+session+'-'+(++sequence);
  const find=id=>api.getNodeById(id);
  function target(id){const n=find(id);if(!n||n.type!=='FRAME'||n.removed)throw new Error('Исходный FRAME не найден или удалён. Выберите другой FRAME в E1.');return n;}
  function referencePage(node){
    const seen=new Set();let parent=node;
    while(parent&&parent.type!=='PAGE'){
      if(seen.has(parent.id)||seen.size>=500)throw new Error('Не удалось определить страницу исходного FRAME.');
      seen.add(parent.id);parent=parent.parent;
    }
    return parent?.id;
  }
  function sourceCurrent(d){
    if(api.currentPage.id!==d.pageId)throw new Error(d.ready?'Открыта другая страница. Вернитесь на страницу исходного FRAME и повторите применение E4. Повторный подбор не нужен.':'Открыта другая страница. Вернитесь на страницу FRAME, сохранённого в E1, и повторите подбор E4.');
    const frame=target(d.frameId);
    if(referencePage(frame)!==d.pageId)throw new Error('Исходный FRAME перемещён на другую страницу. Выберите его заново в E1.');
    return frame;
  }
  function activeCurrent(snapshotId,requirePinned=true){
    if(!active||active.root.removed||active.root.parent?.id!==active.pageId||api.currentPage.id!==active.pageId)throw new Error('Результат E4 недоступен на текущей странице.');
    if(snapshotId!==undefined&&(active.snapshot?.snapshotId!==snapshotId||requirePinned&&!active.snapshot.pinned))throw new Error('Снимок E5 устарел или не закреплён.');
    if(snapshotId!==undefined&&labCanvasTree(active.root)!==active.snapshotStamp)throw new Error('Макет изменён после снимка E5. Прочитайте и закрепите его заново.');
    return active;
  }
  function snapshotCurrent(id,pinned=true){if(typeof id!=='string'||!id.trim())throw new Error('Нужен ID актуального снимка E5.');return activeCurrent(id,pinned);}
  // The designer owns the result after E4. Deleting or moving out a generated node is an edit, not an error:
  // the element leaves the registry (and returns with undo), the rest stays managed. Nothing is recreated.
  function liveNode(a,id,ancestorId=a.root.id){
    const node=find(id);if(!node||node.removed)return null;
    for(let current=node,depth=0;current&&depth<=100;depth++,current=current.parent)if(current.id===ancestorId)return node;
    return null;
  }
  function registry(a){
    const live=(id,ancestorId)=>liveNode(a,id,ancestorId);
    const elements=[],removed=[];
    for(const e of a.entries){
      const node=live(e.nodeId),label=live(e.labelId);
      if(label)e.lastLabel=label.characters;
      const text=e.lastLabel||e.id;
      if(!node){removed.push({id:e.id,component:e.component,label:text});continue;}
      // A deleted outer caption leaves the component in place: it is still part of the layout, just not editable by E6.
      elements.push({id:e.id,nodeId:node.id,labelId:label?label.id:undefined,component:e.component,label:text,editable:Boolean(label)&&label.type==='TEXT',visible:node.visible!==false||Boolean(label)&&label.parent?.id===node.parent?.id&&label.visible!==false,screen:e.screen||'form'});
    }
    if(!elements.length)throw new Error('В результате не осталось элементов, созданных E4. Удалите результат с холста, нажмите «Откат» и создайте его заново.');
    const present=new Set(elements.map(e=>e.id));
    const views=a.views.filter(view=>live(view.id)).map(view=>({id:view.id,screen:view.screen,contextIds:view.contextIds.filter(id=>present.has(id)&&(a.mirrors.get(id)||[]).some(copy=>live(copy,view.id))),panelIds:view.panelIds.filter(id=>present.has(id))}));
    return {elements,removed,views};
  }
  function audit(){
    const a=activeCurrent();
    const {elements,removed,views}=registry(a),stamp=labCanvasTree(a.root);
    const manualChanges=stamp!==a.writeStamp;
    a.hasManualChanges=Boolean(a.hasManualChanges||manualChanges);
    const limitations=[...(removed.length?['Удалены вручную после E4 и исключены из реестра: '+removed.map(e=>'«'+e.label+'» ['+e.component+']').join(', ')+'.']:[]),...a.limitations];
    a.snapshot={snapshotId:uid('snapshot'),rootId:a.root.id,pinned:false,elements,views,removed,deferred:a.deferred||[],limitations};
    a.snapshotStamp=stamp;
    return {snapshot:a.snapshot,manualChanges,rootId:a.root.id,checks:{elementsPresent:!removed.length,treeReadable:true,sourceReferenceUnchanged:Boolean(find(a.frameId)&&labCanvasReference(find(a.frameId))===a.sourceStamp)},warnings:limitations};
  }
  async function prepare(input){
    draft=null;
    labValidateCanvasPlan(input.plan);
    if(input.mockData!==undefined&&typeof input.mockData!=='boolean')throw new Error('mockData должен быть boolean.');
    const frame=target(input.frameId),pageId=referencePage(frame);
    if(!pageId)throw new Error('У исходного FRAME нет доступной страницы. Выберите другой FRAME в E1.');
    const requested=input.libraryKeys===undefined?(input.libraryKey===undefined?[]:[input.libraryKey]):input.libraryKeys;
    if(!Array.isArray(requested)||!requested.length||requested.length>256||requested.some(k=>typeof k!=='string'||!k.trim())||new Set(requested).size!==requested.length||input.libraryKeys!==undefined&&input.libraryKey!==undefined)throw new Error('Сначала отметьте нужные библиотеки в E4. Без явного выбора каталоги не читаются.');
    const d={id:uid('draft'),frameId:frame.id,pageId,sourceStamp:labCanvasReference(frame),plan:JSON.parse(JSON.stringify(input.plan)),mockData:input.mockData===true};
    sourceCurrent(d);
    const candidates=new Map(),warnings=[],catalogs=[];
    if(typeof api.getLibraryByKeyAsync!=='function')throw new Error('API библиотеки недоступен.');
    const libraries=await labLibraries(api);
    if(requested.some(key=>!libraries.some(l=>l.key===key)))throw new Error('Одна из выбранных библиотек больше не подключена.');
    d.textStyles=[];
    for(const lib of libraries.filter(l=>requested.includes(l.key))){
      try{
        const data=await api.getLibraryByKeyAsync(lib.key);
        if(!Array.isArray(data?.componentList))throw new Error('Некорректный каталог компонентов.');
        const components=labBindingCatalog(data.componentList,lib.key);
        for(const c of components){
          if(!candidates.has(c.key))candidates.set(c.key,{key:c.key,label:c.name||c.key,source:'library',knowledgeName:c.knowledgeName,bindingType:c.bindingType,path:c.path,libraries:[]});
          candidates.get(c.key).libraries.push({key:lib.key,name:lib.name});
        }
        catalogs.push({key:lib.key,name:lib.name,componentCount:components.length});
        if(!components.length)warnings.push('Библиотека «'+lib.name+'» не содержит доступных компонентов.');
        for(const style of Array.isArray(data?.styleList)?data.styleList:[]){
          if(!style||typeof style!=='object'||!style.key)continue;
          const kind=String(style.styleType||style.type||'').toUpperCase();
          if(kind&&!kind.includes('TEXT'))continue;
          d.textStyles.push({key:style.key,name:labText(style.name||style.key),libraryKey:lib.key,libraryName:lib.name});
        }
      }catch(error){throw new Error('Не удалось прочитать выбранную библиотеку «'+lib.name+'»: '+error.message);}
      sourceCurrent(d);
    }
    sourceCurrent(d);
    const types=[...new Set(labBindingEntries(d.plan).map(e=>e.component))];
    d.candidates=candidates;d.types=types;d.ready=true;draft=d;
    const unknownCount=[...candidates.values()].filter(c=>!c.knowledgeName).length;
    if(!d.plan.schemaVersion)warnings.push('План E3 без ролей композиции: используется совместимая раскладка. Для точного порядка пересоздайте E3.');
    const choices=labBindingEntries(d.plan).map(entry=>{
      const exact=[...candidates.values()].filter(c=>(c.knowledgeName||c.bindingType)===entry.component);
      const recommendation=labRecommendBinding(entry,d.plan,candidates);
      return {id:entry.id,label:entry.label,component:entry.component,selectedKey:recommendation.candidate?.key||'',selectedCandidate:recommendation.candidate?candidateSummary(recommendation.candidate):null,confidence:recommendation.confidence,reason:recommendation.reason,exactCount:exact.length,candidateCount:[...candidates.values()].filter(c=>c.knowledgeName===entry.component).length+unknownCount};
    });
    d.typographyKeys={Title:labPickTypographyKey(candidates,'Title'),Text:labPickTypographyKey(candidates,'Text'),Caption:labPickTypographyKey(candidates,'Caption')};
    d.typographyRoles=Object.fromEntries(['page-title','section-title','body','label','caption'].map(role=>{
      const type=role.endsWith('title')?'Title':['label','caption'].includes(role)?'Caption':'Text';
      return [role,{type,key:labPickTypographyKey(candidates,type,role)}];
    }));
    d.deferred=labDeferredStatuses(d.plan);
    const recommendationSummary={total:choices.length,proposed:choices.filter(c=>c.selectedKey).length,review:choices.filter(c=>c.selectedKey&&c.confidence!=='high').length,missing:choices.filter(c=>!c.selectedKey).length};
    const deferredNote=d.deferred.length?'Финальные экраны StatusTracker ('+d.deferred.map(e=>'«'+e.label+'»').join(', ')+') отложены: на холст ставятся form/review/signature; исходы остаются в плане для позднего шага.':'';
    return {draftId:d.id,frameId:frame.id,mockData:d.mockData,choices,recommendationSummary,deferred:d.deferred,typographyKeys:d.typographyKeys,typographyRoles:d.typographyRoles,warnings:[...warnings,...(deferredNote?[deferredNote]:[])],catalogs,runtimeRevision:labCanvasProtocol,scanScope:'libraries-only',scannedNodes:0,limitations:['Island создаётся из выбранного компонента с отсоединением экземпляра и заменой его содержимого.','Однозначные текстовые слоты заполняются внутри экземпляров без перезаписи fontSize/fills; при неизвестной структуре используется текст из библиотечной типографики или стиль, иначе внешний текст с предупреждением. Required, options и значения полей не устанавливаются автоматически.','Экраны StatusTracker в этом прогоне не создаются. Review и signature сохраняются; сведения формы зеркалятся на них слева от панели. Исходный FRAME сохраняется.','Заголовки и абзацы с явной role получают типографику по роли; отдельный binding для них не требуется.','Откат и реестр доступны в текущем сеансе плагина.',...(deferredNote?[deferredNote]:[])]};
  }
  function candidateSummary(c){return {key:c.key,label:c.label,knowledgeName:c.knowledgeName||c.bindingType,variant:c.path||c.label,libraryKeys:c.libraries.map(l=>l.key)};}
  function candidatePage(input){
    const d=draft;
    if(!d||input.draftId!==d.id)throw new Error('Сопоставление устарело. Подготовьте E4 заново.');
    const query=input.query===undefined?'':input.query,offset=input.offset===undefined?0:input.offset;
    if(!d.types.includes(input.component)||typeof query!=='string'||query.length>200||!Number.isSafeInteger(offset)||offset<0)throw new Error('Неверные параметры поиска компонентов E4.');
    const needle=query.trim().toLowerCase(),exact=[],unknown=[];
    for(const c of d.candidates.values()){
      const type=c.knowledgeName||c.bindingType;
      if(c.knowledgeName&&c.knowledgeName!==input.component)continue;
      if(needle&&![c.label,c.path||'',c.key,type||'',...c.libraries.flatMap(l=>[l.name,l.key])].some(v=>v.toLowerCase().includes(needle)))continue;
      (type===input.component?exact:unknown).push(c);
    }
    const matching=exact.concat(unknown),pageSize=100;
    return {draftId:d.id,component:input.component,query,offset,pageSize,total:matching.length,nextOffset:offset+pageSize<matching.length?offset+pageSize:null,items:matching.slice(offset,offset+pageSize).map(candidateSummary)};
  }
  async function apply(input){
    const d=draft;
    if(!d||input.draftId!==d.id)throw new Error('Сначала подготовьте актуальное сопоставление E4.');
    if(active?.root.removed)active=null;
    if(active)throw new Error('В сеансе уже есть результат E4. Для новой генерации сначала откатите его.');
    if(!input.bindings||typeof input.bindings!=='object'||Array.isArray(input.bindings))throw new Error('Нет сопоставлений E4.');
    sourceCurrent(d);
    const entriesToBind=labBindingEntries(d.plan),ids=new Set(entriesToBind.map(e=>e.id));
    if(Object.keys(input.bindings).some(id=>!ids.has(id)))throw new Error('Неизвестный элемент сопоставления E4.');
    const deferred=d.deferred||labDeferredStatuses(d.plan);
    const dataCount=d.plan.items.filter(i=>i.component!=='StatusTracker'&&!labContextExcluded.includes(i.component)).length;
    const contextScreenCount=2; // form companions only: review/signature — StatusTracker screens are deferred
    if((dataCount*2+d.plan.groups.length*2)*contextScreenCount>3800)throw new Error('Слишком много данных и экранов для одного результата E4. Разделите сценарий на несколько прогонов.');
    const components=new Map(),imports=new Map(),typography=new Map();
    async function importKey(key,label){
      let c=imports.get(key);
      if(!c){c=await api.importComponentByKeyAsync(key);imports.set(key,c);sourceCurrent(d);}
      if(c?.type!=='COMPONENT'||typeof c.createInstance!=='function')throw new Error('Не удалось импортировать '+(label||key)+'.');
      return c;
    }
    for(const entry of entriesToBind){
      const key=input.bindings[entry.id];if(!d.candidates.has(key))throw new Error('Не выбран реальный компонент для «'+entry.label+'».');
      const candidate=d.candidates.get(key),known=candidate.knowledgeName;
      if(known&&known!==entry.component)throw new Error('Компонент '+known+' не соответствует типу '+entry.component+'.');
      components.set(entry.id,await importKey(key,entry.component));
    }
    for(const [type,key] of Object.entries(d.typographyKeys||{})){
      if(!key)continue;
      try{typography.set(type,await importKey(key,type));}
      catch(error){/* role/style fallback is reported in placeText */}
    }
    for(const [role,choice] of Object.entries(d.typographyRoles||{})){
      if(choice.key)try{typography.set(role,await importKey(choice.key,role));}catch{}
    }
    const styleImports=new Map();
    async function importStyle(key){
      if(styleImports.has(key))return styleImports.get(key);
      if(typeof api.importStyleByKeyAsync!=='function')return null;
      try{const style=await api.importStyleByKeyAsync(key);styleImports.set(key,style||null);sourceCurrent(d);return style||null;}
      catch{styleImports.set(key,null);return null;}
    }
    function pickTextStyle(role){
      const styles=d.textStyles||[];
      if(!styles.length)return null;
      const words=s=>labBindingWords(s);
      const prefer={...{'page-title':/(?:h1|page|display|заголов)/,'section-title':/(?:h2|h3|section|заголов)/},title:/(?:title|заголов)/,label:/(?:label|caption|подп|мелк|secondary)/,body:/(?:body|text|основн|paragraph)/,caption:/(?:caption|hint|helper|мелк)/}[role]||null;
      const ranked=styles.map(style=>{
        const w=words(style.name);let score=0;
        if(prefer&&prefer.test(w))score+=50;
        if(role==='title'&&/(?:h1|h2|display)/.test(w))score+=40;
        if(role==='body'&&/(?:body|paragraph|text)/.test(w))score+=30;
        if(role==='caption'&&/(?:caption|hint|small)/.test(w))score+=40;
        if(/(?:disabled|error|inverse|link)/.test(w))score-=20;
        return {style,score};
      }).sort((a,b)=>b.score-a.score||a.style.name.localeCompare(b.style.name));
      return ranked[0]?.score>0?ranked[0].style:null;
    }
    const fonts=await api.listAvailableFontsAsync();sourceCurrent(d);
    const font=fonts.map(f=>f.fontName).find(f=>f.family==='Inter'&&f.style==='Regular')||fonts.map(f=>f.fontName).find(f=>f.style==='Regular');
    if(!font)throw new Error('Нет доступного обычного шрифта для подписей E4.');
    await api.loadFontAsync(font);sourceCurrent(d);
    let root;
    const created=[];
    function own(node){created.push(node);return node;}
    try{
      root=own(api.createFrame());root.name='ChatToDesign · E4';root.fills=[];root.clipsContent=false;
      const frame=sourceCurrent(d),referenceStamp=labCanvasReference(frame),width=Math.max(360,frame.width||800);
      root.x=(frame.absoluteTransform?.[0]?.[2]??frame.x??0)+(frame.width||800)+64;root.y=frame.absoluteTransform?.[1]?.[2]??frame.y??0;
      api.currentPage.appendChild(root);
      const entries=[],groups=new Map(),cursors=new Map(),layoutRanks=new Map(),mirrors=new Map(),warnings=[];
      const layoutOrders=new Map(),blocks=new Map(),groupPlans=new Map(),nodeTypes=new Map(),readonlyPairs=new Map(),chromeKinds=new Map(),fillWidth=new Set();
      const investment=d.plan.composition==='investment-application',contentWidth=investment?Math.min(800,width-48):width-48;
      function innerWidth(parent){return Array.from(screens.values()).includes(parent)?contentWidth:parent.width-48;}
      function leftInset(parent){return Array.from(screens.values()).includes(parent)?(width-contentWidth)/2:24;}
      function registerBlock(parent,nodes,entry,rank=0){
        if(!blocks.has(parent.id))blocks.set(parent.id,[]);
        blocks.get(parent.id).push({nodes,order:entry.order??10000,rank,role:entry.role});
        for(const node of nodes){layoutOrders.set(node.id,entry.order??10000);layoutRanks.set(node.id,rank);}
      }
      const tight=new Set();
      let usedPlainText=false;
      function groupContext(e,depth=0){const g=depth<64&&d.plan.groups.find(g=>g.id===e.parentId);return g?g.title+' '+groupContext(g,depth+1):'';}
      const samples=new Map(d.plan.items.map(item=>{
        const sample=['page-title','section-title','paragraph'].includes(item.role)?null:d.mockData?labMockValue(item,groupContext(item)):item.value!==undefined?{value:item.value,source:'plan'}:null;
        return [item.id,sample||(item.role==='readonly'?{value:'—',source:'unknown'}:null)];
      }));
      function makeFrame(parent,name,x=0){const n=own(api.createFrame());n.name=name;n.fills=[];n.clipsContent=false;n.layoutMode='NONE';parent.appendChild(n);n.x=x;n.y=0;n.resize(width,120);cursors.set(n.id,24);return n;}
      // Resize text only in recognized typographic slots; preserve library fonts and fills.
      // Respect the component's native minimum size and grow clipped wrappers bottom-up.
      function fitNode(node,available,component){
        const pair=readonlyPairs.get(node.id);
        if(pair){
          node.resize(available,node.height);
          fitNode(pair.label.node,available,nodeTypes.get(pair.label.node.id));
          fitNode(pair.value.node,available,nodeTypes.get(pair.value.node.id));
          pair.label.node.x=0;pair.label.node.y=0;pair.value.node.x=0;pair.value.node.y=pair.label.node.height+4;
          node.resize(available,pair.value.node.y+pair.value.node.height);return node;
        }
        const typographyType=['Title','Text','Caption','CodeText'].includes(component);
        const stretch=fillWidth.has(node.id)||typographyType||/Field$/.test(component)&&!['NumberField','SMSField'].includes(component);
        const minimum=Number.isFinite(node.minWidth)?node.minWidth:0;
        let target=stretch?Math.max(available,minimum):Math.max(minimum,Math.min(node.width,available));
        if(node.layoutMode==='HORIZONTAL'){node.primaryAxisSizingMode='FIXED';node.counterAxisSizingMode='AUTO';}
        if(node.layoutMode==='VERTICAL'){node.counterAxisSizingMode='FIXED';node.primaryAxisSizingMode='AUTO';}
        const oldRects=new Map();
        function remember(n){oldRects.set(n.id,{width:n.width,x:n.x});for(const child of n.children||[])remember(child);}
        remember(node);
        node.resize(target,Math.max(node.height,Number.isFinite(node.minHeight)?node.minHeight:0));
        function fitChildren(parent,depth=0){
          if(depth>60)return;
          const manualTypography=typographyType&&(!parent.layoutMode||parent.layoutMode==='NONE');
          let textY=Number.isFinite(parent.paddingTop)?parent.paddingTop:0;
          for(const child of parent.children||[]){
            if(child.visible===false)continue;
            const contentWrapper=typographyType&&child.type!=='TEXT'&&(child.children||[]).length>0;
            const fieldSlot=/Field$/.test(component)&&child.type==='TEXT'&&/^(label|field label|description|helper text|placeholder|value|typed value)$/i.test(child.name);
            const stretchChild=typographyType&&child.type==='TEXT'||contentWrapper||fieldSlot||['STRETCH','SCALE'].includes(child.constraints?.horizontal)||child.layoutAlign==='STRETCH';
            if(stretchChild&&Number.isFinite(child.x)){
              if(typographyType)child.x=Number.isFinite(parent.paddingLeft)?parent.paddingLeft:0;
              const previous=oldRects.get(child.id);
              // Typography specimens contain arbitrary demo margins. They are not content constraints.
              const right=typographyType?(Number.isFinite(parent.paddingRight)?parent.paddingRight:0):Math.max(0,(oldRects.get(parent.id)?.width||parent.width)-(previous?.x??child.x)-(previous?.width??child.width));
              const w=Math.max(1,parent.width-child.x-right);
              if(contentWrapper){
                if(child.layoutMode==='HORIZONTAL'){child.primaryAxisSizingMode='FIXED';child.counterAxisSizingMode='AUTO';}
                if(child.layoutMode==='VERTICAL'){child.counterAxisSizingMode='FIXED';child.primaryAxisSizingMode='AUTO';}
              }
              if(child.type==='TEXT')child.textAutoResize='HEIGHT';
              child.resize(w,child.height);
            }
            fitChildren(child,depth+1);
            if(manualTypography){child.y=textY;textY+=child.height+4;}
          }
          // Growing ancestors exposes content cropped by a fixed imported wrapper.
          const bottom=Math.max(0,...(parent.children||[]).filter(c=>c.visible!==false).map(c=>c.y+c.height));
          const minimum=Number.isFinite(parent.minHeight)?parent.minHeight:0;
          if(parent.type!=='TEXT'){
            const measured=Math.max(1,bottom+(Number.isFinite(parent.paddingBottom)?parent.paddingBottom:0),minimum);
            if(typographyType&&bottom>0&&(!parent.layoutMode||parent.layoutMode==='NONE')||measured>parent.height)parent.resize(parent.width,measured);
          }
        }
        fitChildren(node);
        if(node.width>available){const message=node.name+': минимальная ширина компонента превышает колонку. Выберите более компактный вариант или расширьте экран.';if(d.plan.schemaVersion===2)throw new Error(message);warnings.push(message);}
        return node;
      }
      async function placeText(parent,value,y,role='body',name,available=Math.max(100,innerWidth(parent))){
        const title=role==='title'||role.endsWith('title');
        const order=title?[role,'Title']:role==='caption'||role==='label'?[role,'Caption','Text']:['body','Text'];
        for(const key of [...new Set(order)]){
          const component=typography.get(key);if(!component)continue;
          const type=d.typographyRoles?.[key]?.type||key;
          const instance=own(component.createInstance());parent.appendChild(instance);instance.name=(name||type)+' · '+String(value).slice(0,40);
          const content=await labFillComponent(api,instance,{component:type,label:value},null);sourceCurrent(d);
          instance.x=24;instance.y=y;
          fitNode(instance,available,type);
          if(content.label){nodeTypes.set(instance.id,type);return {node:instance,labelId:content.label.id,source:'component:'+type};}
          instance.remove();
        }
        const styleMeta=pickTextStyle(role);
        const n=own(api.createText());n.fontName=font;n.characters=value;parent.appendChild(n);n.x=24;n.y=y;
        if(name)n.name=name;
        let styled=false;
        if(styleMeta){
          const style=await importStyle(styleMeta.key);
          if(style&&typeof n.setTextStyleIdAsync==='function'){try{await n.setTextStyleIdAsync(style.id||style);styled=true;}catch{}}
          if(!styled&&style&&('textStyleId' in n)){try{n.textStyleId=style.id||style;styled=true;}catch{}}
        }
        if(!styled){
          n.fontSize=role==='page-title'?28:title?(investment?20:24):investment?14:role==='caption'||role==='label'?14:16;
          n.fills=[{type:'SOLID',color:role==='label'||role==='caption'?{r:.45,g:.47,b:.49}:{r:0.12,g:0.14,b:0.16}}];
          usedPlainText=true;
        }
        n.textAutoResize='HEIGHT';n.resize(available,Math.max(24,n.height||24));
        nodeTypes.set(n.id,'Text');
        return {node:n,labelId:n.id,source:styled?'style:'+styleMeta.name:'plain'};
      }
      const form=makeFrame(root,'Исходная форма'),screens=new Map([['form',form]]);
      let screenIndex=0;
      function screenFor(name){if(!screens.has(name))screens.set(name,makeFrame(root,name==='review'?'Проверка данных':'Подпись',++screenIndex*(width+64)));return screens.get(name);}
      function screenOf(e){return e.screen||(e.parentId===null?'form':screenOf(d.plan.groups.find(g=>g.id===e.parentId)));}

      if(d.mockData&&!investment){const mark=await placeText(form,'Моковые данные · пример заполнения',24,'caption','Моковые данные');layoutRanks.set(mark.node.id,-2);cursors.set(form.id,mark.node.y+mark.node.height+16);}
      function cursor(n){return cursors.get(n.id)||24;}
      function finish(n,y){cursors.set(n.id,y);if(n.height<y+24)n.resize(n.width,y+24);}
      async function group(g){
        if(groups.has(g.id))return groups.get(g.id);
        const parent=g.parentId===null?screenFor(screenOf(g)):await group(d.plan.groups.find(p=>p.id===g.parentId));
        let n;
        if(g.component){const instance=own(components.get(g.id).createInstance());n=own(instance.detachInstance());for(const child of [...n.children])child.remove();}
        else n=own(api.createFrame());
        n.layoutMode='NONE';n.primaryAxisSizingMode='FIXED';n.counterAxisSizingMode='FIXED';n.paddingTop=24;n.paddingBottom=24;n.paddingLeft=24;n.paddingRight=24;n.itemSpacing=16;
        parent.appendChild(n);n.name=g.title;n.x=24;n.y=cursor(parent);n.clipsContent=false;n.resize(Math.max(200,innerWidth(parent)),80);cursors.set(n.id,24);groups.set(g.id,n);groupPlans.set(n.id,g);registerBlock(parent,[n],g);
        const title=await placeText(n,g.title,24,'section-title','Заголовок группы');registerBlock(n,[title.node],{order:0},-1);entries.push({id:g.id,nodeId:n.id,labelId:title.labelId,component:g.component||'Group',screen:screenOf(g)});finish(n,24+title.node.height+16);finish(parent,n.y+n.height+24);return n;
      }
      for(const g of d.plan.groups)await group(g);
      for(const item of d.plan.items){
        if(item.component==='StatusTracker')continue; // deferred: kept in plan/snapshot.deferred, not placed
        const parent=item.parentId===null?screenFor(screenOf(item)):groups.get(item.parentId);
        const roleText=['page-title','section-title','paragraph'].includes(item.role);
        let instance,content;
        if(item.role==='readonly'){
          instance=own(api.createFrame());parent.appendChild(instance);instance.fills=[];instance.clipsContent=false;instance.layoutMode='NONE';instance.resize(Math.max(100,innerWidth(parent)),48);
          const label=await placeText(instance,item.label,0,'label','Сведения: подпись · '+item.id,instance.width);
          const value=await placeText(instance,samples.get(item.id)?.value||'—',0,'body','Сведения: значение · '+item.id,instance.width);
          readonlyPairs.set(instance.id,{label,value});nodeTypes.set(instance.id,'ReadonlyPair');
          content={label:find(label.labelId),value:find(value.labelId),description:null,warnings:[]};
        }
        else if(roleText){const placed=await placeText(parent,item.label,cursor(parent),item.role==='paragraph'?'body':item.role,item.role);instance=placed.node;content={label:find(placed.labelId),value:null,description:null,warnings:[]};}
        else {instance=own(components.get(item.id).createInstance());parent.appendChild(instance);content=await labFillComponent(api,instance,item,samples.get(item.id));}
        instance.name=item.component+' · '+item.label;if(!roleText&&item.role!=='readonly')nodeTypes.set(instance.id,item.component);sourceCurrent(d);
        const itemNodes=[];
        for(const warning of content.warnings)warnings.push(item.label+': '+warning);
        let label=content.label,labelId=content.label?.id;
        if(!label){const placed=await placeText(parent,item.label,cursor(parent),'label','Подпись · '+item.id);label=placed.node;labelId=placed.labelId;itemNodes.push(label);}
        const rank=item.role==='page-title'||!item.role&&item.component==='Title'?-1:['primary-action','secondary-action'].includes(item.role)||item.component==='Button'?1:0;
        if(item.parentId===null){layoutRanks.set(label.id,rank);layoutRanks.set(instance.id,rank);}
        instance.x=24;instance.y=content.label?cursor(parent):label.y+label.height+8;
        const available=Math.max(100,innerWidth(parent));
        if(groupPlans.get(parent.id)?.layout==='form-grid'&&item.role==='field')fillWidth.add(instance.id);
        fitNode(instance,available,nodeTypes.get(instance.id)||item.component);itemNodes.push(instance);
        if(!content.label&&!content.value&&['Text','Title','Caption','CodeText','Amount'].includes(item.component)&&instance.children?.length){
          // Unknown populated templates must not leak arbitrary demo content into the result.
          instance.visible=false;
          warnings.push(item.label+': шаблон скрыт, так как его текстовые слоты не распознаны. Нужен контракт этого компонента.');
        }

        entries.push({id:item.id,nodeId:instance.id,labelId:labelId||label.id,component:item.component,screen:screenOf(item)});
        let next=Math.max(label.parent===parent?label.y+label.height:0,instance.visible===false?0:instance.y+instance.height)+16;
        const sample=roleText?null:samples.get(item.id);
        if(sample&&!content.value){const value=await placeText(parent,sample.value,next-12,'body','Пример значения · '+item.id);tight.add(value.node.id);itemNodes.push(value.node);next=value.node.y+value.node.height+16;if(item.parentId===null)layoutRanks.set(value.node.id,rank);}
        if(item.description&&!content.description){const note=await placeText(parent,item.description,next,'body','Пояснение · '+item.id);if(item.parentId===null)layoutRanks.set(note.node.id,rank);itemNodes.push(note.node);next=note.node.y+note.node.height+16;}
        if(item.options?.length)warnings.push(item.label+': варианты выбора сохранены в плане, но не установлены в экземпляре.');
        registerBlock(parent,itemNodes,item,rank);finish(parent,next);
      }
      function chromeCard(screen,name,kind){
        const sourceGroup=d.plan.groups.find(g=>g.component==='Island');
        let card;
        if(sourceGroup){const original=own(components.get(sourceGroup.id).createInstance());card=own(original.detachInstance());for(const child of [...card.children])child.remove();}
        else {card=own(api.createFrame());card.fills=[{type:'SOLID',color:{r:1,g:1,b:1}}];card.cornerRadius=24;}
        screen.appendChild(card);card.name=name;card.layoutMode='NONE';card.primaryAxisSizingMode='FIXED';card.counterAxisSizingMode='FIXED';card.clipsContent=false;card.resize(contentWidth,80);chromeKinds.set(card.id,kind);return card;
      }
      if(investment){
        const screen=form,screenBlocks=blocks.get(screen.id)||[];
        const titleBlocks=screenBlocks.filter(b=>b.role==='page-title'),actionBlocks=screenBlocks.filter(b=>['primary-action','secondary-action'].includes(b.role));
        for(const [selected,name,kind,rank] of [[titleBlocks,'Шапка заявления','header',-1],[actionBlocks,'Действия заявления','actions',1]]){
          if(!selected.length)continue;
          const card=chromeCard(screen,name,kind);
          for(const b of selected)for(const node of b.nodes)card.appendChild(node);
          blocks.set(card.id,selected.map(b=>({...b,rank:0})));
          const retained=(blocks.get(screen.id)||[]).filter(b=>!selected.includes(b));blocks.set(screen.id,retained);
          registerBlock(screen,[card],{order:0},rank);
        }
      }
      // Grow and reflow nested groups after their contents are placed.
      function reflow(parent){
        const layout=groupPlans.get(parent.id)?.layout,grid=['readonly-grid','form-grid'].includes(layout);
        const columns=grid&&parent.width>=648?2:1,gap=investment?0:24,available=innerWidth(parent),cellWidth=(available-(columns-1)*gap)/columns,inset=leftInset(parent);
        let y=24;
        const registered=blocks.get(parent.id)||[],known=new Set(registered.flatMap(b=>b.nodes.map(n=>n.id)));
        const all=[...registered,...(parent.children||[]).filter(n=>!known.has(n.id)).map(n=>({nodes:[n],order:layoutOrders.get(n.id)??10000,rank:layoutRanks.get(n.id)||0}))];
        all.sort((a,b)=>a.rank-b.rank||a.order-b.order);
        if(chromeKinds.get(parent.id)==='actions'){
          all.sort((a,b)=>(a.role==='primary-action')-(b.role==='primary-action')||a.order-b.order);
          const measured=all.map(block=>{
            let bottom=0,w=0;
            for(const node of block.nodes){fitNode(node,available,nodeTypes.get(node.id)||'Button');node.y=24+bottom;bottom+=node.height+8;w=Math.max(w,node.width);}
            return {block,width:w,height:Math.max(0,bottom-8)};
          });
          const total=measured.reduce((sum,b)=>sum+b.width,0)+Math.max(0,measured.length-1)*12;
          let x=parent.width-24-total,bottom=24;
          for(const m of measured){if(total>available){x=parent.width-24-m.width;for(const node of m.block.nodes)node.y+=bottom-24;}
            for(const node of m.block.nodes)node.x=x;x+=m.width+12;bottom=total>available?bottom+m.height+12:Math.max(bottom,24+m.height);}
          parent.resize(parent.width,Math.max(80,bottom+24));return;
        }
        let col=0,rowHeight=0;
        for(const block of all){
          const nodes=block.nodes.filter(n=>!n.removed&&n.parent===parent&&n.visible!==false);if(!nodes.length)continue;
          const full=block.rank<0||layout==='form-grid'&&block.role!=='readonly';
          if(full&&col){y+=rowHeight+16;col=0;rowHeight=0;}
          const w=full?available:cellWidth;
          let bottom=y;
          for(let index=0;index<nodes.length;index++){
            const child=nodes[index];
            if(groupsHas(child)){child.resize(w,child.height);reflow(child);}
            else fitNode(child,w,nodeTypes.get(child.id)||child.name.split(' · ')[0]);
            if(index)bottom+=tight.has(child.id)?4:8;
            child.x=inset+(full?0:col*(cellWidth+gap));child.y=bottom;bottom+=child.height;
          }
          if(full){y=bottom+(nodes.some(n=>chromeKinds.get(n.id)==='header')?24:16);continue;}
          rowHeight=Math.max(rowHeight,bottom-y);
          if(++col===columns){y+=rowHeight+16;col=0;rowHeight=0;}
        }
        if(col)y+=rowHeight+16;
        parent.resize(parent.width,Math.max(80,y-16+24));
      }
      function groupsHas(node){return groupPlans.has(node.id)||chromeKinds.has(node.id);}
      for(const screen of screens.values())reflow(screen);
      for(const screen of root.children.filter(n=>!Array.from(screens.values()).includes(n))){let bottom=24;for(const child of screen.children||[])if(child.visible!==false)bottom=Math.max(bottom,child.y+child.height+24);screen.resize(screen.width,Math.max(320,bottom));}
      // Signature/result states retain read-only data on the left, while their panel changes.
      // These are view mirrors of accepted fields, not new requirements or editable copies.
      const contextItems=d.plan.items.filter(item=>screenOf(item)==='form'&&!['page-title','section-title','paragraph'].includes(item.role)&&!labContextExcluded.includes(item.component)&&!(['Text','Caption','CodeText'].includes(item.component)&&!samples.get(item.id)&&labMockSentence(item.label)));
      if(d.plan.schemaVersion===2){
        function orderPath(item){const parent=d.plan.groups.find(g=>g.id===item.parentId);return [...(parent?orderPath(parent):[]),item.order];}
        contextItems.sort((a,b)=>{const ap=orderPath(a),bp=orderPath(b);for(let i=0;i<Math.max(ap.length,bp.length);i++){const delta=(ap[i]??-1)-(bp[i]??-1);if(delta)return delta;}return 0;});
      }
      function mirror(id,node){if(!mirrors.has(id))mirrors.set(id,[]);mirrors.get(id).push(node.id);}
      async function summaryCard(screen,title,groupId,items,x,y,cardWidth){
        let card;
        if(groupId&&components.has(groupId)){
          const original=own(components.get(groupId).createInstance());card=own(original.detachInstance());for(const child of [...card.children])child.remove();
        }else {card=own(api.createFrame());card.fills=[{type:'SOLID',color:{r:1,g:1,b:1}}];card.cornerRadius=24;}
        screen.appendChild(card);card.name='Сведения · '+title;card.layoutMode='NONE';card.primaryAxisSizingMode='FIXED';card.counterAxisSizingMode='FIXED';card.clipsContent=false;card.x=x;card.y=y;card.resize(cardWidth,80);
        const heading=await placeText(card,title,24,'section-title','Сведения: заголовок');
        if(groupId){const labelNode=find(heading.labelId);if(labelNode)mirror(groupId,labelNode);}
        let cy=heading.node.y+heading.node.height+20,col=0,rowHeight=0;
        const columns=cardWidth>=520?2:1,cellWidth=(cardWidth-48-(columns-1)*24)/columns;
        for(const item of items){
          const sample=samples.get(item.id),paragraph=item.label.length>80||Boolean(item.description&&!sample);
          if(paragraph&&col){cy+=rowHeight+16;col=0;rowHeight=0;}
          const label=await placeText(card,item.label,cy,paragraph?'body':'label','Сведения: подпись · '+item.id,paragraph?cardWidth-48:cellWidth);label.node.x=24+col*(cellWidth+24);label.node.resize(paragraph?cardWidth-48:cellWidth,label.node.height);const mirrorNode=find(label.labelId)||label.node;mirror(item.id,mirrorNode);
          let bottom=label.node.y+label.node.height;
          const value=sample?.value||(paragraph?item.description:'—');
          if(value){const text=await placeText(card,value,bottom+4,'body','Сведения: значение · '+item.id,paragraph?cardWidth-48:cellWidth);text.node.x=label.node.x;text.node.resize(paragraph?cardWidth-48:cellWidth,text.node.height);bottom=text.node.y+text.node.height;}
          rowHeight=Math.max(rowHeight,bottom-cy);
          if(paragraph||++col===columns){cy+=rowHeight+16;col=0;rowHeight=0;}
        }
        if(col)cy+=rowHeight+16;
        card.resize(cardWidth,Math.max(100,cy-16+24));return card;
      }
      async function contextScreen(screen){
        if(!contextItems.length)return;
        const stage=[...screens].find(([,node])=>node===screen)?.[0];
        const ownTitle=d.plan.items.find(i=>i.role==='page-title'&&screenOf(i)===stage);
        const ownEntry=ownTitle&&entries.find(e=>e.id===ownTitle.id),ownNode=ownEntry&&find(ownEntry.nodeId);
        const panelNodes=[...screen.children].filter(n=>n!==ownNode).sort((a,b)=>a.y-b.y),wide=d.plan.composition!=='stacked-form'&&width>=Math.max(880,320+320+72),panelWidth=wide?Math.min(400,Math.max(320,Math.round(width*.32))):width-48,leftWidth=wide?width-72-panelWidth:width-48;
        let headerTop=24;
        if(d.mockData){const mark=await placeText(screen,'Моковые данные · пример заполнения',16,'caption','Моковые данные');headerTop=mark.node.y+mark.node.height+8;}
        const header=own(api.createFrame());screen.appendChild(header);header.name='Шапка заявления';header.layoutMode='NONE';header.fills=[{type:'SOLID',color:{r:1,g:1,b:1}}];header.cornerRadius=24;header.x=24;header.y=headerTop;header.resize(width-48,80);
        const titleItem=ownTitle||d.plan.items.find(i=>i.role==='page-title'&&screenOf(i)==='form')||d.plan.items.find(i=>i.component==='Title'&&screenOf(i)==='form')||d.plan.items.find(i=>i.component==='Title');
        let heading;
        if(ownNode){header.appendChild(ownNode);ownNode.x=24;ownNode.y=24;fitNode(ownNode,header.width-48,'Title');heading={node:ownNode,labelId:ownEntry.labelId};}
        else {heading=await placeText(header,titleItem?.label||frame.name||'Данные операции',24,'page-title','Шапка: заголовок');if(titleItem){const labelNode=find(heading.labelId);if(labelNode)mirror(titleItem.id,labelNode);}}
        let headerBottom=heading.node.y+heading.node.height;
        header.resize(header.width,headerBottom+24);
        const top=header.y+header.height+24;
        let cy=top;
        const buckets=new Map();
        for(const item of contextItems){const key=item.parentId||'';if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(item);}
        for(const [groupId,items] of buckets){
          const groupPlan=d.plan.groups.find(g=>g.id===groupId);
          const card=await summaryCard(screen,groupPlan?.title||'Данные',groupId,items,24,cy,leftWidth);cy+=card.height+24;
        }
        // The state panel is a card of its own. A semantic Island already is one, loose content gets a white card.
        const managed=new Set(groups.values()),loose=panelNodes.some(node=>node.visible!==false&&!managed.has(node)),pad=loose?24:0,inner=panelWidth-pad*2;
        const pane=own(api.createFrame());screen.appendChild(pane);pane.name='Панель состояния';pane.fills=loose?[{type:'SOLID',color:{r:1,g:1,b:1}}]:[];if(loose)pane.cornerRadius=24;pane.clipsContent=false;pane.layoutMode='NONE';pane.x=wide?48+leftWidth:24;pane.y=wide?top:cy;pane.resize(panelWidth,80);
        function fitManaged(node,w){node.resize(w,node.height);for(const child of node.children||[]){if(managed.has(child))fitManaged(child,Math.max(100,w-48));else fitNode(child,Math.max(100,w-48),nodeTypes.get(child.id)||child.name.split(' · ')[0]);}reflow(node);}
        let py=pad;
        for(const node of panelNodes){
          pane.appendChild(node);if(node.visible===false)continue;
          if(managed.has(node))fitManaged(node,inner);
          else {fitNode(node,inner,nodeTypes.get(node.id)||node.name.split(' · ')[0]);if(wide&&node.type==='TEXT')node.textAlignHorizontal='LEFT';}
          // Beside the data the panel reads from its left edge; stacked full-width content stays centred.
          node.x=wide?pad:Math.max(pad,(panelWidth-node.width)/2);node.y=py;py+=node.height+16;
        }
        pane.resize(panelWidth,Math.max(loose?160:80,py-16+pad));screen.resize(width,Math.max(cy,pane.y+pane.height+24));
      }
      for(const screen of root.children.filter(node=>node!==form&&node.type==='FRAME'))await contextScreen(screen);
      const geometryIssues=[];
      function inspectGeometry(parent,insideInstance=false){
        const children=(parent.children||[]).filter(n=>n.visible!==false);
        const hasContent=n=>n.type==='TEXT'||n.type==='INSTANCE'||(n.children||[]).some(c=>c.visible!==false&&hasContent(c));
        const managed=children.filter(n=>!insideInstance||hasContent(n));
        for(const child of managed){
          if((!insideInstance||parent.clipsContent)&& (child.x<-.5||child.y<-.5||child.x+child.width>parent.width+.5||child.y+child.height>parent.height+.5))geometryIssues.push('Выход за границы: '+parent.name+' / '+child.name);
        }
        if(!insideInstance)for(let i=0;i<children.length;i++)for(let j=i+1;j<children.length;j++){
          const a=children[i],b=children[j];
          if(a.x<b.x+b.width-.5&&b.x<a.x+a.width-.5&&a.y<b.y+b.height-.5&&b.y<a.y+a.height-.5)geometryIssues.push('Наложение: '+a.name+' / '+b.name);
        }
        for(const child of children)inspectGeometry(child,insideInstance||child.type==='INSTANCE');
      }
      for(const screen of screens.values())inspectGeometry(screen);
      if(d.plan.schemaVersion===2&&geometryIssues.length)throw new Error('Композиция E4 не помещается: '+[...new Set(geometryIssues)].slice(0,5).join('; ')+'. Выберите другой вариант компонента или ширину.');
      warnings.push(...[...new Set(geometryIssues)].slice(0,30));
      const layoutChecks={geometryValid:geometryIssues.length===0,issues:[...new Set(geometryIssues)],visualAcceptance:'pending-pixso-reference-comparison'};
      if(usedPlainText)warnings.push('Часть служебных текстов создана обычным текстовым блоком: в выбранных библиотеках не нашлись компоненты Title/Text/Caption или текстовые стили.');
      const maxHeight=Math.max(...root.children.map(n=>n.height));root.resize((screenIndex+1)*(width+64)-64,maxHeight);
      sourceCurrent(d);
      function belongs(node,screen){let current=node;for(let depth=0;current&&depth<=100;depth++,current=current.parent)if(current.id===screen.id)return true;return false;}
      const views=root.children.map(screen=>{
        const panelEntries=entries.filter(entry=>belongs(find(entry.nodeId),screen));
        return {id:screen.id,screen:panelEntries[0]?.screen||'form',contextIds:screen!==form&&contextItems.length?contextItems.map(item=>item.id):[],panelIds:panelEntries.map(entry=>entry.id)};
      });
      const deferredNote=deferred.length?'Финальные экраны StatusTracker отложены: '+deferred.map(e=>'«'+e.label+'»').join(', ')+'. Постройте их отдельным шагом после приёмки формы и подписи.':'';
      active={root,frameId:d.frameId,pageId:d.pageId,sourceStamp:referenceStamp,entries,mirrors,views,deferred,limitations:[...warnings,'Геометрия проверяется автоматически; совпадение с эталоном и реальный рендеринг шрифтов требуют проверки в Pixso.',...(d.mockData?['Макет содержит синтетические моковые данные. Примеры не являются требованиями или результатом бизнес-расчёта.']:[]),'Тексты заполняются внутри однозначно распознанных слотов без перезаписи стилей библиотеки. Неизвестные слоты используют типографику библиотеки или стиль; иначе внешний текст с предупреждением. Options, required и бизнес-условия не исполняются автоматически.',...(deferredNote?[deferredNote]:[]),'Подпись и проверка данных используют общий контекст формы слева от панели.','Реестр описывает управляемые внутренние или внешние подписи; остальные внутренние правки проверяются человеком.','Реестр и откат доступны до закрытия плагина.']};
      active.writeStamp=labCanvasTree(root);draft=null;
      return {rootId:root.id,created:true,layoutChecks,mockData:d.mockData,deferred,mockValues:[...samples].filter(([,sample])=>sample?.source==='mock').map(([id,sample])=>({id,value:sample.value,source:'mock'})),sourceFrame:{id:frame.id,name:frame.name,pageId:d.pageId,width:frame.width,height:frame.height},referenceUpdated:referenceStamp!==d.sourceStamp,appliedBindings:entriesToBind.map(e=>({id:e.id,component:e.component,...candidateSummary(d.candidates.get(input.bindings[e.id]))})),...audit()};
    }catch(error){for(const node of created.reverse())if(!node.removed)try{node.remove();}catch{}active=null;throw error;}
  }
  function pin(input){const a=snapshotCurrent(input.snapshotId,false);a.snapshot={...a.snapshot,pinned:true};return {snapshot:a.snapshot,rootId:a.root.id};}
  function current(input){const a=snapshotCurrent(input.snapshotId);registry(a);return {snapshot:a.snapshot,rootId:a.root.id};}
  function rollback(){
    if(active?.root.removed){active=null;draft=null;return {rolledBack:true,alreadyRemoved:true};}
    const a=activeCurrent();
    if(a.hasManualChanges||labCanvasTree(a.root)!==a.writeStamp)throw new Error('В результате есть ручные изменения. Откат не удалит их: сохраните нужное и удалите результат вручную.');
    a.root.remove();active=null;draft=null;return {rolledBack:true};
  }
  async function revise(input){
    const a=snapshotCurrent(input.snapshotId);
    if(!Array.isArray(input.changes)||!input.changes.length||input.changes.length>32||!Array.isArray(input.targetIds)||!input.targetIds.length||new Set(input.targetIds).size!==input.targetIds.length)throw new Error('Пустая или неверная правка E6.');
    const updates=[],ids=new Set();
    for(const c of input.changes){
      const entry=a.entries.find(e=>e.id===c.id);
      if(!c||Object.keys(c).some(k=>!['op','id','text'].includes(k))||c.op!=='setText'||!input.targetIds.includes(c.id)||ids.has(c.id)||!entry||typeof c.text!=='string'||!c.text.trim()||c.text.length>3000)throw new Error('Операция E6 вне подтверждённой области.');
      ids.add(c.id);const node=liveNode(a,entry.labelId);if(node?.type!=='TEXT'||!liveNode(a,entry.nodeId))throw new Error('Подпись E6 больше недоступна: элемент удалён или вынесен из результата.');updates.push({node,before:node.characters,after:c.text,beforeHeight:node.height});
      for(const id of a.mirrors.get(c.id)||[]){const copy=liveNode(a,id);if(!copy)continue;if(copy.type!=='TEXT'||copy.characters!==node.characters)throw new Error('Копия данных на экране состояния изменена вручную. Сверьте её перед правкой E6.');updates.push({node:copy,before:copy.characters,after:c.text,beforeHeight:copy.height});}
    }
    for(const u of updates){const fonts=typeof u.node.getRangeAllFontNames==='function'&&u.node.characters.length?u.node.getRangeAllFontNames(0,u.node.characters.length):[u.node.fontName];for(const font of fonts){if(!font||typeof font.family!=='string')throw new Error('Не удалось определить шрифт подписи E6.');await api.loadFontAsync(font);}}
    snapshotCurrent(input.snapshotId);
    try{for(const u of updates){u.node.characters=u.after;const next=(u.node.parent?.children||[]).filter(n=>n.id!==u.node.id&&n.visible!==false&&n.y>=u.node.y+u.beforeHeight).sort((a,b)=>a.y-b.y)[0];if(next&&u.node.y+u.node.height+4>next.y)throw new Error('Новая подпись не помещается без изменения макета. Сократите текст или измените расположение вручную.');}}
    catch(error){for(const u of updates)try{u.node.characters=u.before;}catch{}throw error;}
    a.writeStamp=labCanvasTree(a.root);return {revised:true,...audit()};
  }
  return {async run(command,input={}){
    if(busy)throw new Error('Операция с холстом уже выполняется.');busy=true;
    try{if(command==='version')return {runtimeRevision:labCanvasProtocol,librarySelection:'explicit-multiple',scanScope:'libraries-only'};if(command==='prepare')return await prepare(input);if(command==='candidates')return candidatePage(input);if(command==='apply')return await apply(input);if(command==='audit')return audit();if(command==='pin')return pin(input);if(command==='current')return current(input);if(command==='rollback')return rollback();if(command==='revise')return await revise(input);throw new Error('Неизвестная операция холста.');}
    finally{busy=false;}
  }};
}

if (typeof pixso !== 'undefined') {
  pixso.showUI(__html__, {width:620,height:900,title:'ChatToDesign · лаборатория E0–E7'});
  let labBusy = false;
  const labCanvas=labCreateCanvasRuntime(pixso);
  pixso.ui.onmessage = async message => {
    if(message?.type==='labCanvas'){
      try{const result=await labCanvas.run(message.command,message.input);pixso.ui.postMessage({type:'labCanvasResult',runtimeRevision:labCanvasProtocol,requestId:message.requestId,command:message.command,result});}
      catch(error){pixso.ui.postMessage({type:'labCanvasResult',runtimeRevision:labCanvasProtocol,requestId:message.requestId,command:message.command,error:error.message});}
      return;
    }
    if(message?.type==='labSelectFrame'){
      try{pixso.ui.postMessage({type:'labFrameSelected',requestId:message.requestId,frame:labSelectFrame(pixso)});}
      catch(error){pixso.ui.postMessage({type:'labFrameSelected',requestId:message.requestId,error:error.message});}
      return;
    }
    if(message?.type==='labListLibraries'){
      try{const diagnostics={};const libraries=await labLibraries(pixso,diagnostics);pixso.ui.postMessage({type:'labLibraries',requestId:message.requestId,runtimeRevision:labLibraryProtocol,libraries,librariesJson:JSON.stringify(libraries),libraryDiagnostics:diagnostics});}
      catch(error){pixso.ui.postMessage({type:'labLibraries',requestId:message.requestId,runtimeRevision:labLibraryProtocol,error:error.message});}
      return;
    }
    if (message?.type !== 'labInspect') return;
    if (labBusy) return;
    labBusy = true;
    try { const result=await labInspect(pixso,{libraryKey:message.libraryKey});pixso.ui.postMessage({type:'labInspection',requestId:message.requestId,runtimeRevision:labLibraryProtocol,result,librariesJson:JSON.stringify(result.libraries)}); }
    catch (error) { pixso.ui.postMessage({type:'labInspection',requestId:message.requestId,runtimeRevision:labLibraryProtocol,error:error.message,...(typeof error.code==='string'?{code:error.code}:{}),...(Array.isArray(error.libraries)?{libraries:error.libraries,librariesJson:JSON.stringify(error.libraries)}:{})}); }
    finally { labBusy = false; }
  };
}
if (typeof module !== 'undefined') module.exports = {labCatalog,labInspect,labLibraries,labSelectFrame,labCreateCanvasRuntime,labCanvasTree,labCanvasReference,labFillComponent,labMockValue,labCanvasProtocol,labValidateCanvasPlan,labBindingCatalog,labRecommendBinding,labDeferredStatuses,labPickTypographyKey,labBindingEntries,labValidatePresentation};
