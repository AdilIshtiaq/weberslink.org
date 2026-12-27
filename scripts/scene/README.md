# Home page 3D scene

`scene.js` is the source. `public/assets/scene.js` is the built file the website loads (committed, so hosting needs no build step).
After changing the source, rebuild from any folder that has the two tools installed (`npm i three@0.180 esbuild`):

    NODE_PATH=node_modules npx esbuild /path/to/repo/scripts/scene/scene.js --bundle --minify --format=esm --target=es2020 --outfile=/path/to/repo/public/assets/scene.js

The order of `STOPS` must match the order of the `.stop` sections in `public/index.html`.
