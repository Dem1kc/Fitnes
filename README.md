# Fitness Coach 2.0

PWA для iPhone: каталог упражнений, тренировки, программы, прогресс, календарь и локальные рекомендации наставника.

## Публикация
Загрузи все файлы из архива непосредственно в корень репозитория GitHub Pages. Вложенных папок нет.

## Важно перед обновлением
Сделай экспорт резервной копии в разделе «Профиль». Приложение использует прежнее имя IndexedDB `fitness-coach-db`, чтобы сохранить данные версии 1.x. Версия схемы повышена до 2 без удаления существующих хранилищ.

## Возможности 2.0
- Расширенный каталог упражнений и фильтры.
- Подробные карточки с техникой, типичными ошибками, безопасностью и вариантами упрощения.
- Активная тренировка: подходы, повторения, вес, отметки, порядок упражнений, заметки и таймер отдыха.
- Автосохранение и восстановление незавершённой тренировки.
- Готовые программы и конструктор пользовательской программы.
- Календарь завершённых и запланированных занятий.
- Аналитика и история.
- Экспорт и импорт локальной резервной копии.
- Офлайн-кэш PWA.

## Ограничения
Наставник формирует общие рекомендации по локальной истории и не является медицинским или персональным тренерским заключением. Иллюстрации упражнений не включены в эту автономную сборку; карточки содержат текстовые инструкции.


## Fitness Coach 3.0

- Added Wellness page with water, sleep and meal journaling (no calorie targets or restrictive tracking).
- Added offline educational articles about vitamins, minerals, supplements, hormones, sleep, hydration and balanced nutrition.
- Added beginner technical programs for powerlifting foundations and functional circuit training.
- IndexedDB schema upgraded to v3 with new stores: waterLogs, sleepLogs, mealLogs, performanceLogs. Existing stores are preserved.
- Service worker cache bumped to fitness-coach-v3.
- Health content is educational, not medical advice; no supplement or hormone dosing guidance.


## Fitness Coach 3.1 — расширение домашнего каталога

Добавлены упражнения с резинками, гантелями, дисками и низкоударные функциональные варианты. Добавлены отдельные домашние программы. Интенсивность подбирается по самочувствию и технике; приложение не ранжирует тренировки по «сжиганию калорий».
