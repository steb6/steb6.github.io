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
- **Availability pill:** the "Open to new opportunities" line sits at the top of the hero. Delete the
  `<p class="pill">` element to hide it.
- **Print / PDF:** printing the page gives a compact CV: it hides navigation, the photo, projects and the demo.
