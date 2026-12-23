import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = `Renders assets/demo/index.html to assets/demo.mp4 and assets/demo.gif.

  node assets/demo/render.mjs

Needs Google Chrome and ffmpeg. Set CHROME to the browser's path when it is not in the default place.
To check one moment while editing, open index.html?t=12.5 in a browser.`;

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRAMES_PER_SECOND = 60;
const GIF_FRAMES_PER_SECOND = 20;
const GIF_WIDTH = 960;
const BROWSER_COUNT = 6;
const FILM_FOLDER = dirname(fileURLToPath(import.meta.url));
const ASSETS_FOLDER = dirname(FILM_FOLDER);

function runFfmpeg(options) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-y', ...options], { stdio: 'inherit' });
    ffmpeg.on('error', reject);
    ffmpeg.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with code ${code}`))));
  });
}

async function readDebuggingPort(profile) {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    const portFile = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    if (portFile.includes('\n')) return portFile.split('\n')[0];
    await wait(100);
  }
  throw new Error('Chrome did not open its debugging port');
}

async function connectToPage(port) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('Could not connect to Chrome'));
  });
  const replies = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!replies.has(id)) return;
    const { resolve, reject } = replies.get(id);
    replies.delete(id);
    if (error) reject(new Error(error.message));
    else resolve(result);
  };
  let lastId = 0;
  return (method, params = {}) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      replies.set(lastId, { resolve, reject });
      socket.send(JSON.stringify({ id: lastId, method, params }));
    });
}

async function evaluate(send, expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}

async function openFilm(send) {
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${pathToFileURL(join(FILM_FOLDER, 'index.html'))}?t=0` });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await evaluate(send, `document.readyState === 'complete' && typeof drawFilm === 'function'`)) return;
    await wait(100);
  }
  throw new Error('The film did not load');
}

async function captureFrames(folder, browserIndex) {
  const profile = join(folder, `chrome-${browserIndex}`);
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const failure = new Promise((_, reject) => chrome.on('error', reject));
  try {
    const send = await connectToPage(await Promise.race([readDebuggingPort(profile), failure]));
    await openFilm(send);
    const frameCount = Math.round((await evaluate(send, 'DURATION')) * FRAMES_PER_SECOND);
    for (let frame = browserIndex; frame < frameCount; frame += BROWSER_COUNT) {
      await evaluate(send, `drawFilm(${frame / FRAMES_PER_SECOND})`);
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(join(folder, 'frames', `${String(frame).padStart(5, '0')}.png`), Buffer.from(data, 'base64'));
    }
  } finally {
    const closed = new Promise((resolve) => chrome.on('close', resolve));
    if (chrome.kill()) await closed;
  }
}

async function encodeFilm(folder) {
  const frames = ['-framerate', String(FRAMES_PER_SECOND), '-i', join(folder, 'frames', '%05d.png')];
  const video = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
  const colours = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  const gif = [
    `fps=${GIF_FRAMES_PER_SECOND},scale=${GIF_WIDTH}:-1:flags=lanczos,split[film][sample]`,
    '[sample]palettegen=max_colors=200:stats_mode=diff[palette]',
    '[film][palette]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
  ].join(';');
  await Promise.all([
    runFfmpeg([...frames, '-vf', video, '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '19', ...colours, '-movflags', '+faststart', join(ASSETS_FOLDER, 'demo.mp4')]),
    runFfmpeg([...frames, '-filter_complex', gif, '-loop', '0', join(ASSETS_FOLDER, 'demo.gif')]),
  ]);
}

async function renderFilm() {
  const folder = await mkdtemp(join(tmpdir(), 'everyday-agent-film-'));
  try {
    await mkdir(join(folder, 'frames'));
    console.log('Capturing frames…');
    await Promise.all(Array.from({ length: BROWSER_COUNT }, (_, browserIndex) => captureFrames(folder, browserIndex)));
    console.log('Encoding…');
    await encodeFilm(folder);
  } finally {
    await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  for (const name of ['demo.mp4', 'demo.gif']) {
    const { size } = await stat(join(ASSETS_FOLDER, name));
    console.log(`assets/${name}  ${(size / 1024 / 1024).toFixed(1)} MB`);
  }
}

if (process.argv.length > 2) console.log(USAGE);
else await renderFilm();
