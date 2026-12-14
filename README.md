# Portfolio — Jinhyeok Kim

Minimal, right-angled, bold/light portfolio. Plain HTML/CSS/JS, deployed with GitHub Pages.

## Structure

```
index.html        Home (hero + selected projects + about teaser)
about.html        About
projects.html     Project index + archive (with filters)
project.html      Project detail — project.html?id=<project id>
resume.html       Education, experience, certifications, skills
contact.html      Contact
assets/css/style.css
assets/js/core.js  Header, footer, data loading, motion, cursor label
assets/js/app.js   Page renderers
assets/img/        Profile photo, project covers
assets/files/      Resume PDF
data/*.json        All content
```

## Editing content

Everything on the site comes from `data/`. No HTML changes are needed to add content.

| File | What it holds |
|---|---|
| `profile.json` | Name, tagline, intro, strengths, contact, photo and resume PDF paths |
| `projects.json` | Projects. Add an object to add a project and its detail page. `featured: true` puts it on Home |
| `resume.json` | Education, experience, certifications, skills |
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
