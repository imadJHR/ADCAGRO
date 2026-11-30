# Performance P2 — measured local baseline and targeted loading adjustment

User-provided production build passed compilation, TypeScript and static generation of / and /en. Six Playwright profiles passed; no page/video errors, missing sections or horizontal overflow. Reduced motion requested no videos.

Baseline reported resource transfers (bytes) and LCP (ms):
| Profile | Bytes | LCP |
| --- | ---: | ---: |
| AR desktop | 5884337 | 1460 |
| AR mobile | 9510356 | 288 |
| AR reduced motion | 4031073 | 296 |
| EN desktop | 5686217 | 328 |
| EN mobile | 9312236 | 240 |
| EN reduced motion | 3832953 | 244 |

These are unthrottled local, approximate Resource Timing measurements, not field metrics. No confirmation of whether lossless poster conversion was applied.

Both mobile profiles requested Hero and About videos initially; desktop requested only Hero. P2 targets mobile About only: observer margin is now 20% of viewport height, rather than 150% of observer root width (CSS percentage semantics). On actual scroll progress, warm() still attaches the video immediately. Desktop warm thresholds, pinning, seek algorithm, images, videos and copy remain unchanged. Verify slow and fast scrolling on a real mobile connection; a later preload may cause buffering, in which case adjust/revert.

The perf script now reports resource categories and largest transfers. Rebuild and rerun all six profiles before further changes. Compare initial video list and bytes under the same local conditions. No savings or post-change test result claimed yet. Keep video encodes unchanged until repeatable throttled tests and frame-seek quality checks justify re-encoding.
