# Homepage scroll restoration

The homepage uses native browser scroll restoration. Reloading preserves the current fragment and lets the browser restore its position. The hero uses CSS sticky positioning on large fine-pointer screens. Its scroll range is present at the first render, before the video scrubbers attach.

`scripts/validate-refinement.mjs` verifies Home and About navigation, direct entry and reload at Products, Back navigation, wheel and touch input, keyboard scrolling and live reduced-motion switching.
