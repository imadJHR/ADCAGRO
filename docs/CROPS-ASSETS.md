# Section 06 — Our Crops

Editorial photography atlas. No video, pinning, or new dependency.

Place the commissioned photographs in public/images/crops:
- dates.webp — landscape 7:5; date palm, ripe amber fruit
- olives.webp — square; olive branch and grove
- citrus.webp — portrait 4:5; citrus fruit on the tree
- wheat.webp — portrait 4:5; golden wheat heads
- alfalfa.webp — portrait 4:5; healthy alfalfa leaves

Use natural documentary photography, coordinated warm sunlight and restrained
earth/olive grading. Center the principal subject so mobile 4:3 crops work.
Avoid logos, text, fabricated facilities and exaggerated effects.

Once all five files exist, set photographsReady to true in Crops.tsx.
Next Image provides responsive image sizes and default lazy loading.
Until then the abstract field-line compositions are intentional placeholders.

Verify desktop/tablet/mobile layout, the #products navigation anchor,
image crop and loading, TypeScript, lint and build before merge.

## Integration — uploaded assets

The five asset paths were found in the uploaded commit 51bcd0508b73c3b5e6e35fbb0024604a965d5ed5.
Citrus and wheat were visually inspected and identified by their JPEG file
signatures despite their .webp filenames. They are renamed to .jpg without
changing their original bytes. The connector could not return the binary
contents of dates, olives and alfalfa; their current paths are preserved.
The Next.js optimizer serves responsive variants from the originals.
True WebP conversion and verification of the three remaining formats can be
performed locally; merely changing a filename does not convert image data.

The photos are enabled, with SVG field lines and subtle unpinned GSAP motion.
Mobile uses a single column and reduced motion keeps content static.
All images are illustrative, not verified photographs of ADC-owned fields.
Build, visual QA and network measurements remain pending.
