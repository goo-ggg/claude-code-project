# claude-code-project

Live webcam hand-tracking effects in the browser (Arabic UI): X-ray bones, fire, portals, invisibility, air drawing, pinch-to-play music and more. Video is processed on the device.

## Modes

- Play: 16 visual effects
- Exercises: rep counting, approximate joint range, local progress log (not a medical device)
- Teach a sign: record your own one-handed signs; a k-nearest-neighbours classifier recognises and speaks them
- Anatomy: bone names and a quiz
- Maths: answer with your fingers
- Board: pinch to write, fist to erase
- Slides: images or PDF, change slides with an open-palm swipe

## Run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in Chrome. The camera needs `localhost` or HTTPS; opening `index.html` as a file does not work.

## Files

- `index.html`: page and styles
- `app.js`: tracking, overlay drawing, sound, capture, UI
- `modes.js`: the useful modes above
- `shaders.js`: WebGL2 pixel effects
- `lib/`: `@mediapipe/tasks-vision` 1.5.0 (Apache-2.0, see `lib/LICENSE`)
- `lib/pdf*.js`: `pdfjs-dist` 3.11.174 (Apache-2.0)
- `models/`: MediaPipe gesture, face and body segmentation models
