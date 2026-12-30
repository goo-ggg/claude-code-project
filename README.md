# claude-code-project

Live webcam hand-tracking effects in the browser (Arabic UI): X-ray bones, fire, portals, invisibility, air drawing, pinch-to-play music and more. Video is processed on the device.

## Run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in Chrome. The camera needs `localhost` or HTTPS; opening `index.html` as a file does not work.

## Files

- `index.html`: page and styles
- `app.js`: tracking, overlay drawing, sound, capture, UI
- `shaders.js`: WebGL2 pixel effects
- `lib/`: `@mediapipe/tasks-vision` 1.5.0 (Apache-2.0, see `lib/LICENSE`)
- `models/`: MediaPipe gesture, face and body segmentation models
