import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = `Renders the films in assets/demo.

  node assets/demo/render.mjs                   every film
  node assets/demo/render.mjs workflow swarm    only the films you name

  demo         assets/demo/index.html    to assets/demo.mp4 and assets/demo.gif
  other films  assets/demo/<film>.html   to assets/workflows/<film>.mp4 and <film>.gif

Needs Google Chrome and ffmpeg. Set CHROME to the browser's path when it is not in the default place.
To check one moment while editing, open the film's page with a time, e.g. swarm.html?t=7.5, in a browser.`;

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRAMES_PER_SECOND = 60;
const GIF_FRAMES_PER_SECOND = 20;
const BROWSER_COUNT = 6;
const FILM_FOLDER = dirname(fileURLToPath(import.meta.url));
const ASSETS_FOLDER = dirname(FILM_FOLDER);
const DEMO_FORMAT = { videoQuality: ['-crf', '19'], gifWidth: 960, gifScaler: 'lanczos', gifColours: 200, gifDither: 'bayer:bayer_scale=5' };
const WORKFLOW_FORMAT = { videoQuality: ['-crf', '26', '-aq-mode', '3'], gifWidth: 800, gifScaler: 'area', gifColours: 128, gifDither: 'none' };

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

async function openFilm(send, page) {
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${pathToFileURL(page)}?t=0` });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (await evaluate(send, `document.readyState === 'complete' && typeof drawFilm === 'function'`)) return;
    await wait(100);
  }
  throw new Error('The film did not load');
}

async function captureFrames(page, folder, browserIndex) {
  const profile = join(folder, `chrome-${browserIndex}`);
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const failure = new Promise((_, reject) => chrome.on('error', reject));
  try {
    const send = await connectToPage(await Promise.race([readDebuggingPort(profile), failure]));
    await openFilm(send, page);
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

async function encodeFilm(folder, { target, videoQuality, gifWidth, gifScaler, gifColours, gifDither }) {
  const frames = ['-framerate', String(FRAMES_PER_SECOND), '-i', join(folder, 'frames', '%05d.png')];
  const video = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
  const colours = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  const gif = [
    `fps=${GIF_FRAMES_PER_SECOND},scale=${gifWidth}:-1:flags=${gifScaler},split[film][sample]`,
    `[sample]palettegen=max_colors=${gifColours}:stats_mode=diff[palette]`,
    `[film][palette]paletteuse=dither=${gifDither}:diff_mode=rectangle`,
  ].join(';');
  await Promise.all([
    runFfmpeg([...frames, '-vf', video, '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', ...videoQuality, ...colours, '-movflags', '+faststart', `${target}.mp4`]),
    runFfmpeg([...frames, '-filter_complex', gif, '-loop', '0', `${target}.gif`]),
  ]);
}

async function listFilms() {
  const pages = (await readdir(FILM_FOLDER)).filter((file) => file.endsWith('.html'));
  return pages.map((page) => (page === 'index.html' ? 'demo' : basename(page, '.html')));
}

function findFilm(name) {
  if (name === 'demo') return { page: join(FILM_FOLDER, 'index.html'), target: join(ASSETS_FOLDER, 'demo'), ...DEMO_FORMAT };
  return { page: join(FILM_FOLDER, `${name}.html`), target: join(ASSETS_FOLDER, 'workflows', name), ...WORKFLOW_FORMAT };
}

async function renderFilm(name) {
  const film = findFilm(name);
  const folder = await mkdtemp(join(tmpdir(), 'everyday-agent-film-'));
  try {
    await mkdir(join(folder, 'frames'));
    await mkdir(dirname(film.target), { recursive: true });
    console.log(`${name}: capturing frames…`);
    await Promise.all(Array.from({ length: BROWSER_COUNT }, (_, browserIndex) => captureFrames(film.page, folder, browserIndex)));
    console.log(`${name}: encoding…`);
    await encodeFilm(folder, film);
  } finally {
    await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  await reportSize(`${film.target}.mp4`);
  await reportSize(`${film.target}.gif`);
}

async function reportSize(file) {
  const { size } = await stat(file);
  console.log(`${relative(dirname(ASSETS_FOLDER), file)}  ${(size / 1024 / 1024).toFixed(2)} MB`);
}

const names = process.argv.slice(2);
const films = await listFilms();
const unknown = names.filter((name) => !films.includes(name));
if (names.includes('--help')) {
  console.log(USAGE);
} else if (unknown.length > 0) {
  console.error(`No film named ${unknown.join(', ')}. Films: ${films.join(', ')}\n\n${USAGE}`);
  process.exitCode = 1;
} else {
  for (const name of names.length > 0 ? names : films) await renderFilm(name);
}
