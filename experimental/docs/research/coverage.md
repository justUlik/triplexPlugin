# Охват продуктового справочника

Дата: 16.12.2026. Исследование хранится локально; по выбору пользователя краткий профиль продукта включается в prompt E2/E3/E6/E7. Скриншоты и полные статьи не передаются.

Все 38 разделов основного каталога проверены на открытие. Это не означает, что прочитаны все вложенные инструкции. Недоступность каталога не означает недоступность каждой статьи. complete=false сохраняется у всех продуктов: выборочные формы не считаются полным исследованием.

| Раздел | Доступ к каталогу | Разбор | Локальная карточка |
|---|---|---|---|
| Начало работы | available | scenario-reviewed | [start](products/start.json) |
| Мобильное приложение | unavailable | section-open-failed | [mp](products/mp.json) |
| Настройки | available | scenario-partial | [settings](products/settings.json) |
| Сотрудники, пользователи и доверенности | available | scenario-partial | [empl_users_pwratt](products/empl_users_pwratt.json) |
| Тарифы по счёту | unavailable | section-open-failed | [tariff](products/tariff.json) |
| Счета и выписки | available | scenario-reviewed | [bank_statement_report](products/bank_statement_report.json) |
| Цифровой рубль | available | visual-sample-reviewed | [digital_ruble](products/digital_ruble.json) |
| Бизнес-карты | available | visual-sample-reviewed | [cards](products/cards.json) |
| Зарплатный проект | available | scenario-reviewed | [salary](products/salary.json) |
| Кредиты | available | visual-sample-reviewed | [credits](products/credits.json) |
| Эквайринг | available | visual-sample-reviewed | [acquiring](products/acquiring.json) |
| Операции с наличными | available | scenario-reviewed | [cash-operations](products/cash-operations.json) |
| ВЭД | available | section-index | [ved](products/ved.json) |
| Справки | unavailable | scenario-reviewed | [reference](products/reference.json) |
| Платежи и переводы | available | section-index | [scheta-i-platezhy](products/scheta-i-platezhy.json) |
| Документооборот | available | section-index | [vystavlenie_schetov](products/vystavlenie_schetov.json) |
| Контрагенты | unavailable | section-open-failed | [counterparty](products/counterparty.json) |
| Запросы на оплату | unavailable | scenario-reviewed | [requests](products/requests.json) |
| Депозиты и НСО | unavailable | scenario-reviewed | [deposit_nso](products/deposit_nso.json) |
| Самоинкассация | available | scenario-partial | [cash](products/cash.json) |
| Платежи от физлиц | available | section-index | [payments_individuals](products/payments_individuals.json) |
| Продажи в кредит | available | section-index | [posloans](products/posloans.json) |
| Инвестиции | unavailable | section-open-failed | [investments](products/investments.json) |
| Аккредитивы | available | visual-sample-reviewed | [loc](products/loc.json) |
| Продукты и услуги | available | scenario-reviewed | [products](products/products.json) |
| Безопасный бизнес | unavailable | section-open-failed | [sberrating](products/sberrating.json) |
| Инкассация | unavailable | scenario-partial | [inkass](products/inkass.json) |
| Sber API | available | scenario-reviewed | [sberbusinessapi](products/sberbusinessapi.json) |
| Инвестиционные проекты | unavailable | section-open-failed | [spec_eng_acc](products/spec_eng_acc.json) |
| Недвижимость | available | scenario-reviewed | [property](products/property.json) |
| Страхование | available | section-index | [insurance](products/insurance.json) |
| Банковские гарантии | unavailable | scenario-partial | [warranty](products/warranty.json) |
| Кибербезопасность | unavailable | section-open-failed | [cybersecurity](products/cybersecurity.json) |
| Возмещение НДС и акцизов | available | section-index | [compensation](products/compensation.json) |
| Налоги и бухгалтерия | available | section-index | [taxes](products/taxes.json) |
| Эскроу | available | section-index | [escrow](products/escrow.json) |
| Банковское сопровождение | available | scenario-reviewed | [banking_support](products/banking_support.json) |
| Отключение интернет-банка | available | section-index | [disabling](products/disabling.json) |

Дополнительный раздел вне исходных 38: [ЦФА](products/cfa.json).

## Визуальные наблюдения

Изображения просмотрены в браузере, а не восстановлены из текста. Исходные пользовательские данные на официальных примерах не переписывались.

### credits

[Скриншот](https://digital.sber.ru/images/27069/1785915138157.webp) · [Инструкция](https://digital.sber.ru/help/business/sbbol/cred_legal/101152)

Повторяемая карточка запроса: тип, радиовыбор состава задолженности, договор, две даты. Пояснение периода под датами, tooltip возле отдельных полей; добавить запрос отдельно. Отмена/создать — в собственном футере.

### acquiring

[Скриншот](https://digital.sber.ru/images/27801/1787819641451.webp) · [Инструкция](https://digital.sber.ru/help/business/sbbol/acquiring/tradeservice/100781)

Пошаговая навигация; карточки оборудования с иллюстрацией, характеристиками и выбранным состоянием. Количество связано с выбранной карточкой. Ниже параметры тарифа и счёта, навигация назад/далее вынесена в футер.

### cards

[Скриншот](https://digital.sber.ru/images/26001/1782392676077.webp) · [Инструкция](https://digital.sber.ru/help/business/sbbol/cards/gen_info/100047)

Переключатель собственного/другого держателя. Собственные данные показаны как readonly-сведения, а не набор редактируемых полей. Информационное сообщение относится к расхождению данных. Уведомления — самостоятельный блок.

### cards

[Скриншот](https://digital.sber.ru/images/26001/1782392930974.webp) · [Инструкция](https://digital.sber.ru/help/business/sbbol/cards/gen_info/100047)

Карточки выбора носителя с иллюстрацией; ниже стоимость как readonly-пары. Счёт, способ получения, данные на карте и место получения разделены. Подсказки точечные; адрес и карта относятся к получению.

### loc

[Скриншот](https://digital.sber.ru/images/28803/1791744073502.png) · [Инструкция](https://digital.sber.ru/help/business/sbbol/loc/100469)

Отдельные смысловые карточки. Выбор банка, счёт, раскрытие реквизитов и необязательный контакт. В условиях — сумма с валютой, радиовыбор НДС, дата. Это только видимая часть длинной формы; верхние поля не реконструированы.

### digital_ruble

[Скриншот](https://digital.sber.ru/images/27637/1788959993189.webp) · [Инструкция](https://digital.sber.ru/help/business/sbbol/digital_ruble/100955)

Слева readonly-данные организации и отдельное согласие со ссылкой, справа панель ожидающей подписи с действием. Промежуточный статус встроен в экран проверки, а не заменяет весь экран результата.

## Практические выводы для плагина

- Readonly-реквизиты и поля ввода — разные структуры; визуальное сходство не делает статический текст TextField.
- Label/value размещаются внутри компонента. Description/tooltip появляются по содержанию и роли, не как обязательная часть каждого поля.
- Карточка выбора сохраняет функциональную иллюстрацию/состояние выбора; скрывать все icon/image нельзя.
- Статус ожидания подписи может быть боковой панелью на форме. Правило «все финальные статусы в StatusTracker» не распространяется на любую промежуточную подпись о состоянии.
- Согласие и ссылка на условия различаются с ознакомительным юридическим текстом. Не добавлять checkbox автоматически.
- Реестр/коллекция требует добавления и удаления групп, а не копирования одиночного поля.
- Навигационные действия, действия документа и действия готового результата имеют разные роли.

Это проектные выводы по рассмотренным примерам; имена конкретных Pixso-свойств требуют инспекции реальных экземпляров.

## Осталось

Прочитать остальные вложенные статьи каждого раздела, разобрать недоступные направления и дополнительные скриншоты; не использовать незаполненные карточки как подтверждённые паттерны. Ранее собранные семь текстовых сценариев и ЦФА находятся в product-patterns.md; ЦФА не подменяют раздел «Инвестиции», который в этом обходе не открылся.


## Дополнительный проход

Добавлены текстовые сценарии «Защита 360°», выдачи кредита и ошибочных зарплатных поручений. Для кибербезопасности, инвестиционных проектов и «Безопасного бизнеса» доступны только сведения индекса — точные поля не установлены. Подробные актуальные статусы находятся в product-catalog.json и products/*.json. Всего просмотрено 8 изображений в 7 направлениях.

- Продукты и услуги: отдельный экран согласия СберБизнес ID, перечень данных, ссылка на условия и действие согласия.
- Банковское сопровождение: история в боковой панели с последовательностью участников и временем; это история процесса, не финальный экран результата.
