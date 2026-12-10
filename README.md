# qa
Repository for all the QA related code and documents

## Login viewport coverage

| Playwright project | 320 px | 768 px | 1024 px | 1440 px | Configured mobile viewport |
| --- | --- | --- | --- | --- | --- |
| chromium | Run | Run | Run | Run | Skip |
| firefox | Run | Run | Run | Run | Skip |
| webkit | Run | Run | Run | Run | Skip |
| pixel-5 | Skip | Skip | Skip | Skip | Run |
| iphone-16-pro | Skip | Skip | Skip | Skip | Run |
| mobile-firefox | Skip | Skip | Skip | Skip | Run |

Each run checks that the main Login controls are visible, fit the viewport, and
produce no horizontal scrolling. Mobile Firefox uses a phone-sized viewport
with touch enabled.
