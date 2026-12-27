# Labion

Labion is a browser-based physics and chemistry lab. Students can run a simulation, collect readings, check a calculation and save a journal that shows how they corrected mistakes.

## Run locally

Use Node.js 22.12 or later and npm. From the repository root, run the following commands.

```sh
npm ci
npm test
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173/). The development server rebuilds the JavaScript bundle as you edit the source.

For a static deployment, run `npm run build` and serve the entire `dist/` directory over HTTP. It contains the HTML, styles, font and notices. The build generates `dist/app.js`. No backend, API keys or external data services are required.

## Try a school experiment

1. Choose **School** and open **Unknown resistance**.
2. Predict how current will change with voltage. Explain which variable you will keep constant.
3. Record all six settings. Each row contains three simulated readings, a mean and a sample standard deviation.
4. Calculate resistance in ohms. Convert milliamps to amps before dividing voltage by current. Check your answer and record any correction.
5. Add your analysis, conclusion and evaluation. Use **My journal** to review the activity history. Choose **Save journal** to keep an editable JSON copy. **Report** offers printable output and standalone HTML.

The school catalog includes six physics and six chemistry investigations, each with a worked example using a separate dataset. The examples follow the inquiry and evaluation structure of [IB MYP Sciences](https://www.ibo.org/globalassets/new-structure/brochures-and-infographics/pdfs/myp-brief-sciences-en.pdf) and [IB DP sciences](https://www.ibo.org/globalassets/new-structure/recognition/pdfs/dp_sciences_physics_subject-brief_jan_2022_e.pdf). Labion is an independent educational project. Its calculation checks do not award official grades.

## Explore the other modes

- **Free experiments** include 13 activities, 22 balanced reaction presets, a periodic table, a molecule editor and a planar rigid-body sandbox. The interface supports ten languages. School lessons are available in English and Uzbek.
- **Research** includes consecutive kinetics, weak-acid titration, Arrhenius and van ’t Hoff analysis, driven resonance, a quantum well, ring-down and diffusion. The fitting tools accept 3–2,000 numeric rows. Use the units displayed above the input. A third column supplies positive absolute standard deviations in the original units. Inspect the residuals and leverage before interpreting a fit.
- **Exports** include CSV tables and JSON projects. Use the same mode to reopen a file. A school journal, a free-experiment project and a research project have different formats.

## Data and limitations

Journal autosave uses browser session storage. Save a JSON file before closing the tab or switching devices. The file includes written responses, calculated results and revision history. Keep it private. On a shared computer, take your downloads with you and end the school session. Free-experiment projects and comparison records use separate local storage and persist on the device.

Simulations and sample data are educational models. The research panels describe assumptions and link to references. Simulated scatter does not establish the accuracy of real equipment. The journal is editable and is unsuitable as a verified assessment record.

## Source map

| File | Purpose |
| --- | --- |
| `app.js` | Navigation, free experiments, physics rendering and molecule editor |
| `science.js`, `chemistry.js` | Numerical models, fitting, stoichiometry and charge balance |
| `research.js`, `chart.js` | Research workspace and interactive SVG charts |
| `lessons.js`, `school.js` | Reproducible school variants, guidance and reports |
| `journal.js`, `storage.js` | Journal replay, validation and browser storage |
| `tests.js` | Numerical reference cases, import checks and journal regression tests |

The included `hub.json` mesh is ready to use. Regenerating it with `pivot.py` is optional. It writes hub.json in the working directory.

Third-party notices for Three.js, cannon-es, Lucide, Manrope and the element dataset are included in `dist/`.
