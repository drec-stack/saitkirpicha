# Кирпич&Стройка

Next.js 15 + TS + Tailwind. Локальный запуск: `npm run dev` или `npm run build && npm start` (порт 3000).

## Деплой на GitHub Pages

Сайт опубликован: https://drec-stack.github.io/saitkirpicha/

- `main` — исходники
- `gh-pages` — статический экспорт (GitHub Pages source: gh-pages /)

Обновление сайта:

```bash
BUILD_EXPORT=1 npx next build   # собирает статику в out/
# затем содержимое out/ копируется в корень ветки gh-pages и пушится:
git checkout gh-pages
git rm -rf --cached .
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name out ! -name node_modules -exec rm -rf {} +
printf "node_modules/\n.next/\nout/\n" > .gitignore
cp -R out/. .
git add -A && git commit -m "Deploy" && git push
git checkout main
```

`basePath: "/saitkirpicha"` задан в next.config.ts только при `BUILD_EXPORT=1` — локально не влияет.
