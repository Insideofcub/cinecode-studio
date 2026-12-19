# CineCode Studio

An original, asset-free procedural motion-design studio for vertical cinematic reels. Built with JavaScript and Canvas 2D, including a perspective-projected 3D garden, layered atmospheric landscapes and seeded animation. No generative AI API, GPU-specific setup or cloud hosting required.

## Scenes
- **Moonlit Conservatory** — a luminous stylized garden, drifting lights, a crescent moon, and a moving perspective camera.
- **Celestial Drift** — a ringed planet with orbital particles and nebula colours.
- **Arctic Reverie** — flowing aurora ribbons, mountains and a reflective lake.

## Run
Install Node.js 18+ and run:
```sh
npm install
npm run dev
```
Open http://127.0.0.1:5173. Select a scene, title, duration (10–60s), quality and optional code overlay. Play/pause, seek, restart and record a real-time WebM if your browser supports it.

Clean reel: http://127.0.0.1:5173/?reel&scene=moon&q=low
Add `&code` for the code overlay. The preview is designed for 9:16 video.

## Android
Install Termux from its official distribution, run `pkg install nodejs git`, clone this repository and run `npm run dev`. Open the local address in your mobile browser; start with low quality. Actual recording support and performance vary by device. Native Android is not a supported target for the desktop Playwright exporter.

## Deterministic MP4 export
Keep the server running. Install Python 3, FFmpeg on PATH, and browser dependencies:
```sh
pip install -r requirements.txt
playwright install chromium
python render.py --scene moon --duration 20 --quality high --output garden.mp4
```
Optional `--audio soundtrack.mp3` loops the soundtrack to video duration; only use audio you have rights to publish. Add `--code` for a typing overlay. Quality high is 1080x1920, default 30 fps. The renderer refuses to overwrite existing output. Low quality is useful for smoke tests. Use `--chromium /path/to/chromium` to select a compatible installed browser.

## Tests
```sh
npm test
```

## Attribution and scope
Inspired by the general idea of creative coding reels, including [Her Garden by Arpita Tech AI](https://github.com/Argupta99/creative-code-reels/tree/main/her-garden). This independent implementation uses no source files, images, music, branding or camera sequences copied from that project. It uses its own stylized Canvas renderer rather than trying to duplicate the original Three.js environment. Browser recording is silent; the offline renderer optionally includes user-supplied audio. No social media publishing is included.
