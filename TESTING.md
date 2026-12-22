# Browser and performance report

Tested locally on Windows with Playwright and headless Chrome. The connected Playwright profile was busy during integrated testing, so the full walkthrough was tested in an isolated Playwright Core browser. The browser was launched with software WebGL allowed. No public deployment or submission to the academy took place.

## Checks performed

| Area | Result |
| --- | --- |
| Full tour | Captured all 17 stops and opened the primary content or demonstration at each applicable stop. Checked replay, night view and the aerial view. |
| Camera | Tested forward navigation from the gate with animation, reverse navigation, click on the MPC door, keyboard and wheel travel, free walk and direct map travel. Checked the 11 room types at landscape and portrait sizes, 28 alternative views, and programmatic ray intersections for 78 interior targets. |
| Controls | Checked settings, mode and campus choices, reduced motion, graphics selection, schedule, drag navigation and quick access. |
| Interface sizes | Gate screenshots at 360×800, 390×844, 430×932, 768×1024, 1366×768, 1920×1080, 2560×1440, 1280×900 and 844×390. The guide was checked at seven widths from 360 to 2560. No horizontal overflow was detected in those checks. |
| Activities | All 14 educational and sports tabs tested independently. See [DEMOS-QA.md](DEMOS-QA.md) for details. |
| Admissions | Tested client validation, simulated rejection and accepted receipt. Checked server validation including consent, dates, phone, campus, message, origin and rate limits. Local writer tested with a mocked filesystem. Webhook delivery is untested. |
| Offline | Opening the HTML directly in Chrome rendered the gate and classroom. An embedded copy of the crest resolved the file-origin restriction on canvas texture uploads. Form delivery requires a server. |
| Fallback | With WebGL context creation deliberately disabled the guide opened and programmes remained navigable. A context creation error in this specific test was expected. |

## Performance observations

A 1366×768 instrumented desktop run counted approximately 30 rendered frames per second while idling at the gate and 59 during the gate transition. The browser reported roughly 17–20 MB of used JavaScript heap during the samples. These short readings vary with machine load. They exclude graphics memory and do not establish sustained hardware or phone performance.

The complete local package uses roughly 2.4 MB before ZIP compression. Geometry and textures are created locally. Repeated meshes use instancing, shadow updates are limited, and the room cache holds at most three interiors. Idle rooms render on demand. The automatic resolution mode samples early frame intervals, and manual controls are available.

## Limits and follow-up

* The site uses plain browser JavaScript, CSS, Three.js and a Node API to permit local file use without a build. It does not use the proposed Next.js, TypeScript, React, Blender or Rapier pipeline. Models are procedural. There are no separate GLB, KTX2 or Draco files.
* The result is a stylised architectural interpretation. Outdoor figures have simple walking motion and indoor figures are static. Furniture and walls have approximate collision bounds. Some small props, moving figures and planting can intersect the camera. The building itself is shared across the approach, outdoor views and miniature.
* Free movement is local to the grounds or the selected room. Doorways, viewpoint changes and floor changes use short transitions between modelled spaces. There is no continuously traversable multistorey interior, lift or staircase. The academic and sports activities run in separate interactive panels. The miniature uses selectable building pins plus a text list for individual rooms.
* Student and parent modes change emphasis and default choices. The two residences share a model. Clock jumps select representative moments. Lighting uses presets. Ambient sound is synthesised and limited. No field recordings, narrated tour or room acoustics were supplied.
* The information pages use shareable hash links in a single HTML document. The lightweight guide still requires JavaScript. Public SEO, indexing, social previews and full screen-reader behaviour have not been audited.
* The browser tests cover representative paths. They do not cover all movement and interaction combinations, physical phones, Safari, Firefox, long-running memory use, real-world connectivity, production security, delivery to an admissions system or privacy approval. These should be checked before a public launch.

## Final package checks

* Verified a touch swipe from the gate, first-tap joystick activation, mobile menu access and a BiPC deep link using Chrome touch emulation at 360 × 800. The first tap after a swipe was initially lost. Fixed and retested.
* Opened the standalone HTML through a file URL in Chrome, entered the grounds, opened all 19 information panels and decoded the images. Opened the BiPC demo and switched to the aerial night view. No external resource load was recorded.
