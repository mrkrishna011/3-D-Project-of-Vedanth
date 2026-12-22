# Vedanth 360 · Verification notes

The walkable edition is separate from the previous guided presentation. It uses plain JavaScript and Three.js with generated meshes, instanced geometry and local assets. It does not require a service for viewing. The earlier 17-stop tour and its performance numbers do not describe this version.

## Checks

* **Connected navigation** — An accelerated simulation in Playwright exercised the walking engine, collision checks, automatic doors, stairs and lift. It reached all 30 named indoor destinations in sequence across five levels and then the playground and reception. This uses actual route integration and short simulation steps. It does not establish that every possible path is clear.
* **Real-time tour** — In headless Chrome, walked through the front gate and reception. Selected the Class 11 MPC room on the directory, climbed the stairs, entered the classroom, adjusted the AC to 20°C and took the lift to Residence C. Checked the standalone HTML, the reception sign, lift panel, hall, keyboard input and camera drag.
* **Interiors** — An independent flood-fill check on each room showed all 345 original object targets within 1.23 m horizontally of an accessible position. Verified the AC, lamp and wardrobe control methods, then added bedding and basin interactions and checked their state changes. Room tests do not guarantee that every target is visible from every direction.
* **Small screens** — Checked the directory independently at 320, 360, 390, 768 and 1366 pixels wide. The directory tests covered the five levels, their 30 rooms, reception, gate and playground. Retested mobile arrival, teaching and lab interiors, a residence and the lift at 390 × 844. The initial gate position on narrow screens was outside the collision boundary. Extended the paved arrival area and corrected the boundary. Tested stopping a walk, steering while looking around, 360° rotation and directory access with touch input emulation at 360 × 800.
* **Activities and forms** — The existing educational activities, guide and enquiry API are retained. See DEMOS-QA.md for the earlier independent activity checks and API.md for local storage and hosting requirements. No live enquiries were submitted.

## Limits and performance

* Walkable representation of an imagined layout based on supplied references. Orientation, floors, beds, cubicles, AC units and room counts are examples only. No measured plans or separate architectural references for both campuses were provided.
* This edition prioritises free walking. The previous scene selector and aerial finale have been replaced with floor plans, physical routes and a return walk to the gate. Interactive lessons, sports and admissions open as panels. The sound is synthesised. Classroom characters are stylised and static. Washroom mirrors simulate reflections. AC controls change the model displays only.
* Rooms load as you approach. A four-room cache limits retained furnishing geometry. Large areas use instancing, repeated surfaces share materials, and the renderer reduces resolution after slow frames. First entry to a new area may pause on slower devices. Use Low graphics or the lightweight guide if needed. No hardware-specific mobile FPS target is asserted.
* Manual walking uses collision footprints, a ramp under the rendered steps and constrained door openings. Small decorations, vegetation and characters may intersect the camera. If a short walk is blocked, steer around the obstacle. Guidance can be interrupted and restarted. A full accessibility audit, real phones, long-session memory, Safari, Firefox and public deployment remain unverified.

