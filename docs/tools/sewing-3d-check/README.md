# Sewing Machine 3D Daily Check Map
縫紉機 3D 點檢圖 / Peta Cek Harian Mesin Jahit 3D

A free single-page guide to the daily checks on an industrial single-needle lockstitch machine. Pick one of 13 parts on a 3D model or in the parts list to see safety notes, daily checks, cleaning steps, warning signs and frequency in Traditional Chinese, Bahasa Indonesia and English. A printable daily checklist (47 items) saves its ticks on the device and starts fresh each day.

## Run
Open `index.html` in a browser. No server, install or network is needed. To publish, upload the contents of `sewing-3d-check.zip` (`index.html`, `app.js`, `LICENSES.txt`) to any static host. `?lang=zh-TW`, `?lang=id` or `?lang=en` forces a language.

## Build and check
- `node tools/build.js` bundles `src/` and rebuilds the zip. It needs esbuild and three.js 0.169; set `ESBUILD` and `THREE_DIR` if they live elsewhere.
- `node tools/test.js [desktop locales mobile fallback]` runs the behaviour checks.
- `node tools/shots.js [name prefix ...]` renders screenshots. `part-` renders a close-up of every part.

Number pins hide when their part is behind the machine. Pin 4 has a dashed line while the slide plate covers the hook. `machine.js` merges meshes by material at start-up, so picking uses the separate meshes on layer 1.

| File | Contents |
|---|---|
| `src/content.js` | All text, as `[zh-TW, id, en]` |
| `src/machine.js` | Procedural 3D machine and camera views |
| `src/scene.js` | Rendering, picking, highlights, number pins, part labels |
| `src/app.js`, `src/index.html`, `src/style.css` | Page and interface |

## Sources
- JUKI, DDL-8700 Instruction Manual
- American & Efird (A&E), Technical Bulletin: Sewing Maintenance Checklist
- OSHA 29 CFR 1910.212(a)(1) and 1910.219
- N.C. Department of Labor, STD 01-12-019 Sewing Machines: Guards, https://www.labor.nc.gov/osh/osh-enforcement-procedures/std-01-12-019-sewing-machines-guards

Intervals no source states are written as "per your machine manual". Tips not in these sources are ordinary good housekeeping. The machine manual and factory rules take precedence.

## Licences
three.js 0.169 is MIT licensed; see `LICENSES.txt` and the header of `app.js`. The 3D model is generated in code, with no downloaded models, textures or fonts.

Made by R先生 (Mr. R)
