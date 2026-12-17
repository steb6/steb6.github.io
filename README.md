# steb6.github.io

Personal website of **Stefano Berti**: robot learning and computer vision researcher at the
Italian Institute of Technology (IIT). Live at <https://steb6.github.io>.

Plain HTML, CSS and JavaScript, with no build step. GitHub Pages serves the `master` branch as it is.

```
index.html            all content (about, experience, research, publications, projects, Calliope demo)
assets/css/main.css   styles, light/dark theme tokens, print stylesheet
assets/js/main.js     theme toggle, nav, publication filters, lazy-loaded MIDI demo
assets/images/        photos and paper figures
assets/audio/         Calliope MIDI/WAV samples
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Update

- **New paper:** copy a `<li class="pub">` block in `index.html` and set `data-tags` to one or more of
  `robot action vl 3d music`. These tags drive the filter chips.
- **Status pill:** the small "Postdoc at IIT · Genoa, Italy" line at the top of the hero (`<p class="pill">`).
- **CV:** the one-page CV is written in `cv/index.html` and exported to `assets/cv/StefanoBerti_CV.pdf`.
  After you edit it, export it again from the repo folder with:

  ```bash
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu \
    --no-pdf-header-footer --print-to-pdf="assets/cv/StefanoBerti_CV.pdf" "file:///$(pwd)/cv/index.html"
  ```

  Then check that the PDF is still a single page.
- **Print / PDF:** printing the page gives a compact CV: it hides navigation, the photo, projects and the demo.

## PDF fallback in restricted environments

`python scripts/build_cv.py` (PyMuPDF required) preserves the original one-page
CV artwork from `cv/StefanoBerti_CV_base.pdf`, scales it to 86%, and adds the compact
Public Demos & Media block with clickable links. This is the generator used for
the current PDF when Chromium could not run. `cv/index.html` also contains the
new section; a future browser export should be checked for clipping before use.
