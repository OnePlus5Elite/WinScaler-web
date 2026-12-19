# WinScaler

Архив реальных тестов Windows-игр на Android через WinScaler. Сайт показывает
FPS, 1% low, температуры, версии компонентов, настройки контейнера и скриншоты
запусков. У отчётов есть просмотры и оценки «нравится / не нравится».

Сейчас опубликованы два реальных отчёта: **171** и **Road to Vostok**, оба на
OnePlus CPH2749. Новые отчёты добавляются автоматически после теста в
WinScaler.

- Демо: https://oneplus5elite.github.io/WinScaler-web/
- Репозиторий: https://github.com/OnePlus5Elite/WinScaler-web
- Приёмник тестов: https://game-test.oneplus15-8gen5.workers.dev

## Публикация отчётов

Ручной формы на сайте нет. После теста WinScaler отправляет отчёт в Cloudflare
Worker. Воркер проверяет JSON и JPEG-скриншоты и коммитит их в `main`:

- `datos/tests/<id>.json` — полный отчёт;
- `datos/tests/index.json` — список отчётов;
- `imagenes/tests/<id>/1..3.jpg` — скриншоты.

Пуш запускает GitHub Pages. Во время сборки `scripts/sync-tests.mjs` читает
`datos/tests/index.json`, копирует скриншоты в `public/` и создаёт
`lib/generated-tests.json`. После деплоя отчёт появляется в каталоге.

GitHub-токен хранится только в секретах Worker. В APK и на сайте его нет.

## Просмотры и оценки

Счётчик просмотров увеличивается при открытии карточки отчёта один раз за
сессию браузера. Лайк или дизлайк можно поставить после входа в профиль; оценка
привязана к пользователю и показывается в профиле. Для входа указывается имя,
e-mail или ID аккаунта WinScaler из эмулятора, а при регистрации этот ID нужно
заполнить в поле «ID аккаунта WinScaler».

Просмотры и реакции хранятся в `localStorage` текущего браузера. У статического
GitHub Pages нет API для общих счётчиков, поэтому между устройствами эти данные
не синхронизируются. Серверной проверки, что ID действительно принадлежит
аккаунту эмулятора, пока нет.

## Единый аккаунт сайта и эмулятора

ID из поля «ID аккаунта WinScaler» — общий ключ профиля и отчётов. Он сохраняется
в аккаунте браузера, поэтому после выхода и повторного входа профиль,
реакции и список своих отчётов восстанавливаются.

Чтобы отчёт был привязан, WinScaler должен отправлять в `PerfReport` поле
`account_id` с тем же ID. Worker публикует его в `datos/tests/index.json`, а
`scripts/sync-tests.mjs` переносит в `accountId` итогового отчёта. В профиле
появляется блок «Мои отчёты», в каталоге — фильтр «Мои отчёты», а в карточке
отчёта — пометка «Ваш отчёт». Отчёты без `account_id` остаются общими.

## Вход через Google

Кнопка «Войти через Google» использует Supabase Auth. Включите провайдер
Google в Supabase, добавьте `<адрес сайта>/profile/` в разрешённые redirect URL
и заполните `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
Без этих переменных кнопка показывает сообщение о настройке, а демо-профиль и
локальный вход продолжают работать.

После входа имя и e-mail берутся из Google-профиля. В блоке «Привязать ID из
эмулятора» можно указать тот же ID, что используется в WinScaler: он сохраняется
в Supabase `user_metadata.emulator_id` и в локальной сессии, поэтому фильтр
«Мои отчёты» и пометка «Ваш отчёт» работают и для Google-профиля.

## Стек

- Next.js 16 (App Router) со статическим экспортом
- React 19 и TypeScript
- Tailwind CSS 4 и собственные стили в `app/globals.css`
- Cloudflare Worker для приёма отчётов от WinScaler
- Supabase — опционально; без него работает локальная демо-авторизация
- GitHub Pages для публикации

## Запуск

Нужен Node.js 22 и npm.

```bash
npm ci
npm run dev
```

Сайт откроется на `http://localhost:3000`.

Проверка и сборка:

```bash
npm run typecheck
npm run build
npm run preview
```

`npm run build` сначала синхронизирует отчёты из `datos/tests`, затем создаёт
статический сайт в `out/`. Отдельно синхронизацию можно запустить командой
`npm run sync:tests`. `npm run preview` запускает локальный сервер для `out/`.

## Деплой

Пуш в `main` запускает workflow
`.github/workflows/pages.yml`. Он собирает проект с
`WINSCALER_BASE_PATH=/WinScaler-web`, добавляет `.nojekyll` и публикует `out/`
на GitHub Pages.

Для локальной сборки переменную не задавай: сайт получит корневые пути и его
проще проверять из `out/`. Для ручной сборки под GitHub Pages:

```bash
WINSCALER_BASE_PATH=/WinScaler-web npm run build
```

## Структура

```text
app/                         маршруты Next.js
  page.tsx                   главная
  tests/page.tsx             список отчётов и правила
  tests/[id]/page.tsx        карточка отчёта
  profile/page.tsx           профиль
components/                  интерфейс и провайдеры
  providers.tsx              авторизация, профиль, просмотры и реакции
  test-social.tsx            счётчики просмотров и оценок в карточке
  profile-client.tsx         профиль с ID аккаунта, оценками и своими отчётами
  tests-explorer.tsx         каталог с поиском и фильтром «Мои отчёты»
lib/
  winscaler-tests.ts         два стартовых отчёта с ручными описаниями
  generated-tests.json       отчёты, созданные из данных Worker
  data.ts                    игры, демо-данные, общие экспорты
  types.ts                   типы данных
  asset.ts                   пути с учётом basePath
scripts/sync-tests.mjs       синхронизация отчётов Worker с сайтом
datos/tests/                 JSON-отчёты и index.json от Worker
imagenes/tests/              скриншоты от Worker
public/imagenes/steam/       обложки Steam
public/imagenes/tests/       копия скриншотов для статического экспорта
supabase/schema.sql          схема для опционального Supabase
.github/workflows/pages.yml  сборка и деплой на GitHub Pages
```

Маршруты: `/`, `/tests`, `/tests/[id]`, `/profile` и страница 404.

## Данные тестов

Два стартовых отчёта с ручными русскими описаниями лежат в
`lib/winscaler-tests.ts`. Отчёты Worker попадают в `datos/tests/index.json`,
превращаются в `lib/generated-tests.json` и объединяются с ручными в
`lib/data.ts` как `tests`.

Если отчёт с одинаковым `id` есть в обоих источниках, побеждает ручная версия
из `winscaler-tests.ts`. Демо-отчёты оставлены в `archivedDemoTests` и не
показываются.

После нового отчёта Worker локальную копию можно обновить так:

```bash
git pull
npm run sync:tests
```

Ручное добавление отчёта разработчиком:

1. Добавь объект типа `Test` в `winscalerTests`.
2. Укажи существующий `gameSlug` из `games`.
3. Положи обложку в `public/imagenes/steam/`, скриншоты — в
   `public/imagenes/tests/<id>/`.
4. Проверь `npm run typecheck` и `npm run build`.

`fpsMax` необязателен. `fpsAvg`, `fpsMin` и `fpsLow1` должны быть реальными
результатами замера.

## Supabase (опционально)

Без переменных окружения сайт работает в демо-режиме и хранит данные в
`localStorage`. Чтобы подключить Supabase:

```bash
cp .env.example .env.local
```

Заполни `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`, затем
выполни `supabase/schema.sql` в SQL-редакторе Supabase.

## Старая статическая версия

Файлы `index.html`, `tests.html`, `css/` и `js/` в корне — прежняя версия
сайта. GitHub Pages публикует только `out/`, поэтому для текущего приложения
их менять не нужно.

При этом `datos/tests/` и `imagenes/tests/` не устарели: именно туда Worker
коммитит новые отчёты, а сборка переносит их в Next-сайт.

## Масштаб и мобильные экраны

В конце `app/globals.css` есть адаптивные правила для узких экранов и
браузерного масштаба 100%: три вкладки в нижней панели, поиск без фиксированной
минимальной ширины, перенос длинных заголовков, одноколоночные сетки и
адаптивная панель оценок.
