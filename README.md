# Сметни.бг: безплатни калкулатори на български

Статичен сайт без сървър и без база данни. Хоства се безплатно в GitHub Pages или Cloudflare Pages.

**Калкулатори:** заплата бруто ↔ нето (2026, 2027), кредит с погасителен план, лева ↔ евро, ДДС, работни дни и празници, дни между дати.

## Структура
- `src/pages/*.html`: съдържанието на всяка страница. Първият ред е JSON със заглавие и описание за Google.
- `src/assets/`: стилове и JavaScript. Общите функции, включително празниците по Кодекса на труда, са в `common.js`.
- `build.js`: сглобява страниците в папка `docs/`, която се публикува.

## Промяна и публикуване
```bash
SITE_URL=https://smetni.pages.dev node build.js  # основният адрес на сайта
SITE_URL=https://вашият-домейн.bg node build.js  # + sitemap.xml и robots.txt
```
След това качете промените в GitHub. GitHub Pages публикува папката `docs/` от клона `main`.

## Обновяване на ставките за заплатата
В `src/assets/zaplata.js`, обект `PRESETS`: максимален осигурителен доход, минимална заплата, процентите на осигуровките и данъка. Стойностите за 2027 са по проектобюджета: обновете ги след приемането на бюджета и обновете текста в `src/pages/zaplata-bruto-neto.html`.

## Публикуване в Cloudflare Pages
Сайтът е на https://smetni.pages.dev (проект `smetni` в Cloudflare Pages).
```bash
SITE_URL=https://smetni.pages.dev node build.js
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler pages deploy docs --project-name smetni --branch main
```
