# ArcSATPrep

Free SAT prep website: test overview, Reading & Writing and Math guides, formulas, a personalized study-plan generator, and an interactive practice quiz (score saved in localStorage).

Live site: https://questarc.github.io/ArcSATPrep/

## Develop
Static site, no build step. Open `index.html` or run `python3 -m http.server`.
Add questions in `questions.js` (`s`: `math`|`rw`, `a`: index of the correct option).

## Deploy
Pushing to `main` runs `.github/workflows/pages.yml`, which publishes to GitHub Pages.
