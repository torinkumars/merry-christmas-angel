# A little gift

A small Christmas surprise website for Angelina from Torin. It uses Vite and plain JavaScript, and deploys as a static site through GitHub Actions.

## Local development

Install Node.js 20 or newer, then run:

```sh
npm install
npm run dev
```

The project content lives in `src/config.js`; per-photo categories and captions live in `src/photo-captions.js`. Raw photo originals belong in the gitignored `images/` folder. Run `npm run photos` to make oriented, enhanced, GPS-free WebP copies and refresh `src/photos.json` plus `qa/photos-before-after.jpg`.

Generated raw art is in `art/raw/`; optimized web assets are in `src/assets/img/`. `npm run optimize` refreshes them and the art contact sheet.

## Privacy before publishing

GitHub Pages on a free account uses a public repository. Anyone who finds the repository or link may read its letter and processed photos. The raw `images/` originals are gitignored and the public derivatives have metadata stripped, including GPS. `noindex` and `robots.txt` discourage indexing but do not restrict access. Only publish photos Torin is comfortable sharing publicly. The optional gate word is a casual screen only, not real security.

Check `git status --short --ignored` before pushing and confirm the raw `images/` directory is ignored. Never commit `.env` or other secrets.

## Build and preview

```sh
npm run build
npm run preview
```

## Publish with GitHub Pages

1. Create a GitHub repository named `a-little-gift` (or another neutral name).
2. In this folder, run `git init`, then `git add .`, `git commit -m "christmas gift"`, and `git branch -M main`.
3. Add your repository as the remote: `git remote add origin https://github.com/<your-user>/a-little-gift.git`.
4. Push with `git push -u origin main`.
5. On GitHub, open **Settings → Pages** and set the source to **GitHub Actions**.
6. Wait for the Actions workflow to finish successfully. Your site will be at `https://<your-user>.github.io/a-little-gift/`.
7. Open the link on your phone to check it, then share it with Angelina.

Later pushes to `main` redeploy automatically. This project does not create a repository or push changes for you.
