# ProKraska.kz - Техническая спецификация

## 1. Обзор проекта

**Домен:** prokraska.kz  
**Тип:** Одностраничный лендинг (SPA)  
**Цель:** Лидогенерация клиентов на малярные услуги  
**Регион:** Алматы, Казахстан

## 2. Стек технологий

| Компонент | Технология | Обоснование |
|-----------|-----------|-------------|
| Разметка | HTML5 | Семантические элементы, SEO |
| Стили | CSS3 | Custom Properties, Grid, Flexbox |
| Интерактив | Vanilla JavaScript | Без зависимостей, максимальная производительность |
| Формы | Telegram Bot API | Бесплатно, моментальные уведомления |
| Карта | Google Maps Embed / 2GIS | Lazy-loading через IntersectionObserver |

**Без фреймворков, без сборщиков.** Деплой как статические файлы.

## 3. Структура файлов

```
prokraska.kz/
├── index.html              # Лендинг (все секции)
├── css/
│   └── style.css           # Стили (~600 строк)
├── js/
│   └── main.js             # Логика (~200 строк)
├── assets/
│   ├── images/             # Фото (WebP, <100KB каждое)
│   │   └── services/       # Фото для карточек услуг
│   └── icons/              # SVG иконки (inline)
├── docs/
│   ├── TECHNICAL_SPEC.md   # Этот файл
│   └── DESIGN_DOC.md       # Дизайн-решения
├── robots.txt              # Директивы для поисковых роботов
├── sitemap.xml             # Карта сайта
└── .gitignore
```

## 4. HTML-структура

### Секции (порядок сверху вниз)

| # | Секция | ID | Тег | Описание |
|---|--------|----|-----|----------|
| 0 | Header | `header` | `<header>` | Фиксированный, лого + навигация + телефон + WhatsApp |
| 1 | Hero | `hero` | `<section>` | Двухколоночный: контент + изображение |
| 2 | Услуги | `services` | `<section>` | Сетка 3x4 карточек услуг |
| 3 | Особенности | `features` | `<section>` | Изображение + 4 пункта с иконками |
| 4 | Преимущества | `advantages` | `<section>` | 6 пунктов + изображение |
| 5 | CTA-форма | `cta` | `<section>` | Inline-форма на градиентном фоне |
| 6 | Контакты | `contacts` | `<section>` | Информация + карта |
| 7 | Footer | - | `<footer>` | 3 колонки: лого, навигация, контакты |
| 8 | Модальное окно | `modal` | `<div>` | Форма заявки (popup) |
| 9 | Плавающая панель | `floating-bar` | `<div>` | WhatsApp + Телефон (fixed) |

### Семантическая иерархия заголовков

```
<h1> Малярные работы любой сложности в Алматы (Hero)
  <h2> Наши услуги (Services)
    <h3> Карточки услуг x11
  <h2> Особенности нашей работы (Features)
    <h3> Feature items x4
  <h2> Почему выбирают нас (Advantages)
  <h2> Оставьте заявку (CTA)
  <h2> Контакты (Contacts)
  <h2> Бесплатная консультация (Modal)
```

## 5. CSS-архитектура

### Naming Convention: BEM-подобная

```
.block
.block__element
.block__element--modifier
```

### CSS Custom Properties

```css
--color-primary: #E8612D      /* Оранжевый — CTA, акценты */
--color-primary-dark: #C44D1E  /* Hover-состояния */
--color-secondary: #2B4C7E     /* Синий — header, заголовки */
--color-text: #1A1A2E          /* Основной текст */
--color-text-light: #6B7280    /* Вторичный текст */
--color-bg-alt: #F3F4F6        /* Чередование фонов секций */
```

### Responsive Breakpoints (Desktop-first)

| Breakpoint | Устройство | Изменения |
|-----------|-----------|-----------|
| Default | Desktop 1200px+ | Полный layout |
| 1024px | Планшет landscape | Сетка услуг 2 колонки |
| 768px | Планшет portrait | Бургер-меню, стекинг секций |
| 480px | Мобильный | 1 колонка, уменьшенные отступы |

## 6. JavaScript-модули

| Функция | Метод | Описание |
|---------|-------|----------|
| Header scroll | `scroll` event | Добавляет `.scrolled` класс (тень) |
| Бургер-меню | Click toggle | Открывает/закрывает мобильную навигацию |
| Smooth scroll | `scrollIntoView()` | Плавная прокрутка к якорям |
| Active nav | `IntersectionObserver` | Подсвечивает текущую секцию в навигации |
| Modal | show/hide functions | Открытие по CTA, закрытие по ESC/overlay/X |
| Phone mask | Input event | Формат `+7 (XXX) XXX-XX-XX` |
| Form submit | `fetch()` + Telegram API | Валидация → отправка → feedback |
| Floating bar | `IntersectionObserver` | Появляется после скролла мимо hero |
| Lazy map | `IntersectionObserver` | Загрузка iframe карты при видимости |

## 7. Формы

### Поля модальной формы

| Поле | Тип | Required | Валидация |
|------|-----|----------|-----------|
| Имя | `text` | Да | min 2 символа |
| Телефон | `tel` | Да | 11 цифр (формат KZ) |
| Тип работ | `radio` | Да | 4 варианта (default: фасады) |
| Комментарий | `textarea` | Нет | - |
| Honeypot | `text` (hidden) | - | Антиспам |

### Поля CTA-формы (inline)

| Поле | Тип | Required |
|------|-----|----------|
| Имя | `text` | Да |
| Телефон | `tel` | Да |
| Honeypot | `text` (hidden) | - |

### Отправка

1. Клиентская валидация
2. Проверка honeypot
3. Сохранение в `localStorage` (backup)
4. POST на Telegram Bot API
5. UI feedback (success/error)

## 8. SEO

### Meta-теги
- `<title>` — до 60 символов, ключевые слова
- `<meta name="description">` — до 155 символов
- `<meta name="keywords">` — основные запросы
- `<link rel="canonical">` — канонический URL

### Open Graph
- og:title, og:description, og:url, og:type, og:locale

### JSON-LD (Schema.org)
- Тип: `LocalBusiness`
- Поля: name, description, address, telephone, url

### Файлы
- `robots.txt` — разрешение индексации + ссылка на sitemap
- `sitemap.xml` — одна URL-запись

## 9. Производительность

| Метрика | Цель | Метод |
|---------|------|-------|
| LCP | < 2.5s | Оптимизация hero-изображения |
| FID | < 100ms | Без тяжёлого JS |
| CLS | < 0.1 | Заданные размеры изображений |
| Размер CSS | < 20KB | Один файл, без фреймворков |
| Размер JS | < 10KB | Vanilla JS |
| Изображения | WebP, < 100KB | Сжатие, lazy loading |

### Оптимизации
- Inline SVG иконки (без icon font)
- `loading="lazy"` для изображений ниже fold
- Lazy-load карты через IntersectionObserver
- Системный шрифтовой стек (без загрузки шрифтов)
- JS загружается с `defer`

## 10. Browser Support

| Браузер | Минимальная версия |
|---------|-------------------|
| Chrome | 90+ |
| Firefox | 90+ |
| Safari | 14+ |
| Edge | 90+ |
| Yandex Browser | Последние 3 версии |
| Samsung Internet | 15+ |

## 11. Деплой

Статический сайт — деплой на любой хостинг:
- Обычный хостинг (cPanel, DirectAdmin)
- Netlify / Vercel (бесплатный tier)
- GitHub Pages

### Чеклист перед деплоем
- [ ] Заменить `YOUR_BOT_TOKEN` и `YOUR_CHAT_ID` в `main.js`
- [ ] Добавить реальные фото вместо placeholder
- [ ] Добавить favicon
- [ ] Проверить карту (координаты Тлендиева 112)
- [ ] Протестировать формы
- [ ] Lighthouse аудит > 90 по всем метрикам
- [ ] Проверить в Yandex Browser

## 12. Интеграции

### Telegram Bot (формы)
1. Создать бота через @BotFather
2. Получить token
3. Создать группу/канал, добавить бота
4. Получить chat_id
5. Заменить константы в `main.js`

### Google Maps / 2GIS
- Embed iframe с координатами Тлендиева 112, Алматы
- Lazy-loaded при приближении к секции контактов