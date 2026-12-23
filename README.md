# Portfolio — Jinhyeok Kim

Minimal, right-angled, bold/light portfolio. Plain HTML/CSS/JS, deployed with GitHub Pages.

## Structure

```
index.html        The whole site, with hash routes:
                  #/profile, #/log, #/log/<post id>, #/stack, #/projects, #/projects/<id>, #/projects/<id>/try
about.html, resume.html, contact.html, projects.html, project.html
                  Redirects from the old page addresses (project.html?id=<id> → #/projects/<id>)
assets/css/site.css     Shared styles and the try-it demo styles (page styles live in index.html)
assets/js/site.js       Data loading, tech icons, router
assets/js/demo-*.js     Try-it demos, loaded by a project's "demo" field
assets/js/figures.js    One small drawing per project (keyed by project id) and project diagrams
isaac/index.html        Mini game, one self-contained file; reached from the small blue square in the footer
assets/img/        Profile photo, project covers
assets/files/      Resume PDF
data/*.json        All content
```

## Editing content

Everything on the site comes from `data/`. Log posts are in `data/posts.json`; write them in the browser with [Pages CMS](https://app.pagescms.org) (settings in `.pages.yml`, uploaded photos go to `assets/img/log/`).

| File | What it holds |
|---|---|
| `profile.json` | Name, tagline, intro, strengths, contact, photo and resume PDF paths |
| `projects.json` | Projects. Add an object to add a project and its detail page. `featured: true` puts it on Home |
| `resume.json` | Education, experience, certifications, skills |
| `posts.json` | Log posts: id, title, date, tag, summary, cover, body (HTML) |
| `archive.json` | Class work and practice repos |

- Profile photo: put the image in `assets/img/` and set `about.photo` to e.g. `"assets/img/profile.jpg"`.
- Resume PDF: put it in `assets/files/` and set `resumePdf` to e.g. `"assets/files/resume.pdf"`.
- Project with no public link: `linkNote` sets the text shown instead (default "공개 링크 없음").
- Project detail sections use the titles `Problem`, `Approach`, `Challenge`, `Result`, in that order.
- `metrics`: `[{"value": "94.9%", "label": "mAP50"}]` shows big result numbers under the overview.
- `demo`: `"booking"` loads `assets/js/demo-booking.js` into a Try it block.
- Project cover: add `"cover": "assets/img/<id>.jpg"` to the project.
- Email: set `contact.email`.
- Project `category` is used by the filters: `web`, `vision`, `app`. `type` is `Team` or `Personal`.
- `profile.statement` accepts `<strong>` for the bold/light mix. Other fields are plain text.

Items marked `[임시]` are placeholders.

## Local preview

The pages load JSON with `fetch`, so open them through a local server, not as files:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Resume PDF

`assets/files/resume.pdf` is printed from `resume/resume.html`. After editing the HTML, regenerate it:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="$PWD/assets/files/resume.pdf" "file://$PWD/resume/resume.html"
```
