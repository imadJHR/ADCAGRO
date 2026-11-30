# Homepage reload behavior

On a document reload of /, disable browser restoration temporarily and clear the old fragment (preserving the query and history state). Reset scroll to the top early and once page loading settles, unless the visitor has interacted. Ordinary direct anchor links, navigation, back/forward and other routes are not reset by this script.

Manual checks:
- Scroll to Farm, Crops and Contact; Ctrl+R and Ctrl+F5 should return to the Hero.
- Click Contact or About, reload the fragment URL: return to top, fragment removed.
- Open /#contact in a fresh tab: normal anchor navigation remains.
- Verify desktop, mobile, reduced motion, back/forward and no changes to video scrub.
- Run lint, TypeScript and production build. Runtime checks remain pending.
