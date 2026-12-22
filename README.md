# Vedanth 360 | Walkable campus

Open **index.html** in Chrome or Edge for the local campus tour. Keep the files together. The admissions endpoint needs a running server.

## Start the local server

With Node.js 20 or later, open a terminal in this folder and run

```sh
node server.js
```

Visit [http://127.0.0.1:4690/](http://127.0.0.1:4690/). The server only listens on this computer. Set PORT to change the port. Stop it with Ctrl+C. There are no package installation or build steps.

The local form writes test requests to a sibling directory named .vedanth-enquiries by default. Use fictional data only. See [API.md](API.md) for destination settings and the production integration.

## Explore

1. **Enter Campus** walks through the gate and entrance to the reception desk. Use **Stop** or take over with the joystick. The first arrival is guided so you can see where the routes start.
2. **Look all around** by dragging. The left and right arrow keys turn. **360°** starts a gentle continuous turn until you stop it. Use the on-screen joystick or WASD to walk and strafe. Hold Shift for a faster walk. Scrolling moves along the direction you face. Tap a nearby open floor for a short walk.
3. **Read the overhead sign**. Turn left for the seminar hall and hostel, right for dining and admissions. The sign also starts walking routes. Choose Academics for the stairs or lift. The reception desk opens the academy guide.
4. **Take the stairs** on the left, turn across the landing, then continue up the return flight. To descend, enter the right-hand flight from the upper floor. Or **walk into the lift** and tap a physical panel label, press 0–4 or open the Floors list. Walk out when the doors open.
5. **Explore the halls**. Doors open as you approach. There are six furnished destinations per level. Walk around the furniture and drag to see behind you. Try classroom boards, AC displays, lamps, wardrobe panels, bedding and basin taps. E operates the object at the centre. Interactive teaching and sports activities open in separate panels.
6. **Directory** or M opens floor plans. Choose a destination and select **Guide me**. When crossing storeys, choose the stairs or lift. These routes move through the building. Take over at any point, except while the lift is moving.
7. **Settings** includes daylight, graphics quality, reduced motion, student or parent emphasis and campus preferences. The clock or menu opens the schedule. The programme and admissions pages are also available in the menu. Choose **Academy guide** for a lightweight alternative.

| Floor | Destinations |
| --- | --- |
| G | Reception, washrooms, west wing hostel, conceptual seminar hall, admissions, dining and counselling |
| 1 | MPC and BiPC rooms for Classes 11 and 12, faculty room and washrooms |
| 2 | Physics, chemistry, biology and computer labs, practical study and washrooms |
| 3 | Examination hall, library, reading room, study hall, mentoring and washrooms |
| 4 | Four illustrative residential rooms, quiet study, washrooms and showers |

## Source

| File | Responsibility |
| --- | --- |
| index.html and style.css | Interface, local typefaces, small-screen and reduced-motion styles |
| tour.js, explore.css | Input, walking guide, clock, sound, camera, overlay and panels |
| walk.js, routes.js | Floor inventory, movement, collision checks, room cache, automatic doors and routing |
| core.js, hall.js | Reception, signs, corridors, stair flights, landings, lift shaft and car |
| plan.js, plan.css | Interactive walking directory and floor maps |
| grounds.js | Procedural building, gate, vegetation, grounds, sky and lighting |
| rooms.js | Furnished interiors, materials, geometry, doors, collision footprints and object targets |
| demos.js and demos.css | Educational and sports interactions |
| config.js, info.js and info.css | Academy details, academic guide and validated forms |
| api/enquiry.js and server.js | Vercel-compatible handler and local preview server |
| assets and vendor | Supplied photos and emblem, offline emblem data, Three.js r170 and local font files with licences |

## Vercel deployment

1. Use this folder as the project root. Keep the parent workspace, local requests, private drafts and QA files out of the deployment. Select the **Other** preset for a static site with Node functions. No build command is required. Serve this folder as the static root and keep api/enquiry.js as the serverless function.
2. Configure VEDANTH_WEBHOOK and VEDANTH_WEBHOOK_TOKEN as server-side variables for the intended environment. Use a controlled test receiver in preview. See [API.md](API.md). Never put a token in config.js.
3. Verify the two contact numbers, WhatsApp and map destinations, consent wording and data retention with the academy. Confirm the current intake before setting academicYear in config.js. Replace the relative sharing image URL with the final absolute URL once the public domain is assigned.
4. Check the preview on hardware-accelerated desktop and mobile browsers, test the fallback, and verify server receipts with fictional data. Publish only after the academy approves the content, visual concept and receiving service.

See [REFERENCES.md](REFERENCES.md) and [TESTING.md](TESTING.md) for scope and limitations.

## Portable copy

Run `node offline.cjs` from this folder to regenerate the self-contained **Vedanth 360.html** in the parent directory. It embeds the tour, guide, fonts, photographs, emblem, libraries and licence notices. It opens from disk and keeps form submission disabled on file URLs. Use the server version for backend integration.
