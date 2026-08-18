# Барабан призов — FIT SERVICE

Промо-рулетка: бесплатная диагностика, скидки 10% / 15% / 20%.
Стек: Vite + React 18 + TypeScript + Tailwind CSS 4. Полностью статический сайт (без бэкенда).

## Локальная разработка

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production-сборка в dist/
```

## Деплой

### Вариант 1 — Vercel (рекомендуется)

1. Залейте код в репозиторий GitHub/GitLab.
2. На [vercel.com](https://vercel.com) → **Add New → Project** → импорт репозитория.
3. Vercel сам определит Vite. Проверьте настройки:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Deploy** — получите бесплатный домен `*.vercel.app`, свой домен подключается в настройках проекта.

Или через CLI:

```bash
npm i -g vercel
vercel            # первый деплой (следуйте подсказкам)
vercel --prod     # продакшен-деплой
```

### Вариант 2 — Netlify (самый быстрый, без Git)

1. Локально выполните `npm run build`.
2. Откройте [app.netlify.com/drop](https://app.netlify.com/drop) и перетащите папку `dist/` в браузер.
3. Готово — мгновенный URL. Через Git-интеграцию Netlify будет пересобирать сайт при каждом push (те же настройки: build `npm run build`, publish `dist`).

### Вариант 3 — GitHub Pages

1. В `vite.config.ts` добавьте `base: "/имя-репозитория/"` (только для Pages).
2. `npm run build`.
3. Опубликуйте `dist/` (вручную или экшеном `actions/deploy-pages`).
4. В настройках репозитория: Settings → Pages → Source: GitHub Actions / ветка gh-pages.

### Вариант 4 — Cloudflare Pages

Аналогично Netlify: импорт Git-репозитория на [pages.cloudflare.com](https://pages.cloudflare.com), build `npm run build`, output `dist`.

## Домен и HTTPS

Все перечисленные платформы дают бесплатный поддомен и автоматический SSL.
Свой домен подключается в настройках проекта (A/AAAA-запись или CNAME у регистратора).

## Заметки на будущее (продакшен-режим акции)

Сейчас розыгрыш и промокоды генерируются на клиенте. Для боевой акции стоит:

- Хранить коды и лимиты в базе (в проекте уже подключён `@supabase/supabase-js`)
  — заранее сгенерированный пул кодов, выдача по одному на пользователя.
- Ограничить число вращений на устройство/аккаунт на сервере.
- Вести журнал выдачи для бухгалтерии и отчётов.
