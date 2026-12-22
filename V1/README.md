# A Day at Vedanth

Open **index.html** in Chrome or Edge for the local campus tour. Keep the files together. The admissions endpoint needs a running server.

## Start the local server

With Node.js 20 or later, open a terminal in this folder and run

```sh
node server.js
```

Visit [http://127.0.0.1:4187/](http://127.0.0.1:4187/). The server only listens on this computer. Set PORT to change the port. Stop it with Ctrl+C. There are no package installation or build steps.

The local form writes test requests to a sibling directory named .vedanth-enquiries by default. Use fictional data only. See [API.md](API.md) for destination settings and the production integration.

## Tour controls

* Select **Enter Campus**, scroll or swipe up. Reverse with a downward swipe or backward scroll. Wait for a camera move to finish before advancing.
* Drag the view to look around. Use **Free walk** and WASD, arrows or the touch joystick for local movement. Select **Guided tour** to reset your view.
* **Viewpoints** takes you to desks, equipment, the stage or a teacher's position. Select a highlighted object or the gold action to explore it.
* **M** opens the campus map. Rotate it by dragging and use the zoom buttons. Select a pin, then its visit button. All destinations also have text links.
* **E** interacts, **Enter** advances, **Space** pauses and **Esc** closes a panel. The clock opens the daily schedule. Drag its hands or select a time in the list.
* Settings include student and parent emphasis, separate boys’ and girls’ campus preferences, graphics quality and reduced motion. The menu offers **Resume** after leaving the gate. Finishing the tour unlocks manual lighting controls on that browser.
* Choose **Academy guide** in the menu or open [the lightweight guide](index.html#home). Other shareable fragment links include [MPC](index.html#mpc), [BiPC](index.html#bipc), [Campus life](index.html#life), [Apply](index.html#apply) and [Campus visit](index.html#visit).

## Source

| File | Responsibility |
| --- | --- |
| index.html and style.css | Interface, local typefaces, small-screen and reduced-motion styles |
| tour.js | Tour progression, input, map, clock, sound, camera and panel lifecycle |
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

Run `node offline.cjs` from this folder to regenerate the self-contained **A Day at Vedanth.html** in the parent directory. It embeds the tour, guide, fonts, photographs, emblem, libraries and licence notices. It opens from disk and keeps form submission disabled on file URLs. Use the server version for backend integration.
