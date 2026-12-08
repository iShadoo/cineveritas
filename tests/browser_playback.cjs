/* Exercise the packaged file:// players with a real Chromium tab via CDP. */
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const arguments_ = process.argv.slice(2);
const capturePreviews = arguments_.includes('--previews');
const useWebGL = arguments_.includes('--webgl');
const examples = [
  { name: 'ai-agent-audit', title: '绎衡矩阵', files: [['ai-cover.jpg', 'cover'], ['ai-analytics.jpg', 'cohort-divergence']] },
  { name: 'ai-agent-audit', lang: 'en', title: 'Kintavrel AI', files: [['ai-cover-en.jpg', 'cover'], ['ai-analytics-en.jpg', 'cohort-divergence']] },
  { name: 'omnichannel-retail-review', title: '栖尺零售', files: [['retail-showcase.jpg', 'trend-gmv']] },
  { name: 'omnichannel-retail-review', lang: 'en', title: 'Arelquay Retail', files: [['retail-showcase-en.jpg', 'trend-gmv']] },
  { name: 'saas-quickstart', title: 'Sevrinoxel Cloud', files: [['saas-showcase.jpg', 'home']] },
];
const generated = arguments_.filter(value => !value.startsWith('--')).map(dir => ({
  name: path.basename(dir), dir: path.resolve(dir), files: [],
}));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cineveritas-chromium-'));
const chromium = spawn(process.env.CHROME_BIN || 'google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
  '--disable-background-networking', '--no-proxy-server', '--no-first-run', '--no-default-browser-check',
  '--host-resolver-rules=MAP * ~NOTFOUND', '--remote-debugging-pipe',
  // The walk-through seeks hundreds of frames faster than Chromium's user-level history rate limit.
  '--disable-ipc-flooding-protection',
  '--user-data-dir=' + profile,
  ...(useWebGL
    ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--disable-gpu', '--disable-webgl']),
], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });

let output = '';
let sessionId;
let counter = 0;
const commands = new Map();
const exceptions = [];
const requests = [];
let chromeError = '';
chromium.stderr.on('data', chunk => { chromeError = (chromeError + chunk).slice(-6000); });
chromium.once('error', failCommands);
chromium.once('exit', code => failCommands(new Error(`Chromium exited with ${code}: ${chromeError}`)));
function failCommands(error) {
  for (const { reject } of commands.values()) reject(error);
  commands.clear();
}
chromium.stdio[4].on('data', chunk => {
  output += chunk;
  const messages = output.split('\0');
  output = messages.pop();
  for (const entry of messages.filter(Boolean)) {
    const message = JSON.parse(entry);
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
    if (message.method === 'Network.requestWillBeSent') {
      const url = message.params.request.url;
      if (/^https?:/i.test(url)) requests.push(url);
    }
    const pending = commands.get(message.id);
    if (!pending) continue;
    commands.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result || {});
  }
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++counter;
    commands.set(id, { resolve, reject });
    chromium.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}
async function evaluate(expression) {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.exceptionDetails) {
    throw new Error(reply.exceptionDetails.exception?.description || reply.exceptionDetails.text);
  }
  return reply.result.value;
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function openDeck(deck, { clean = false, direct = true, sequence = 0, hash = 's1' } = {}) {
  const directory = deck.dir || path.join(root, 'examples', deck.name);
  const url = pathToFileURL(path.join(directory, 'index.html'));
  if (deck.lang) url.searchParams.set('lang', deck.lang);
  if (clean) url.searchParams.set('clean', '1');
  if (direct) {
    url.searchParams.set('manual', '1');
    url.hash = hash;
  }
  url.searchParams.set('playback-check', String(sequence));
  const result = await send('Page.navigate', { url: url.href });
  assert(!result.errorText, result.errorText);
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      if (await evaluate(`location.href.startsWith(${JSON.stringify(url.href.split('#')[0])})
        && !!window.PlayerEngine && !!document.querySelector('.cd-slide')`)) return;
    } catch {
      // The old execution context is removed during navigation.
    }
    await delay(50);
  }
  throw new Error('Deck failed to start: ' + url.href);
}

async function key(key, code, keyCode) {
  const text = key === ' ' ? ' ' : key === 'Enter' ? '\r' : undefined;
  await send('Input.dispatchKeyEvent', {
    type: text ? 'keyDown' : 'rawKeyDown', key, code, text, windowsVirtualKeyCode: keyCode,
  });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode });
}

async function checkDeck(deck, sequence) {
  await openDeck(deck, { sequence });
  const info = await evaluate(`(() => ({
    title: DECK_DATA.meta.title,
    lang: document.documentElement.lang,
    style: window.DECK_PLAN?.meta.style,
    stageStyle: document.querySelector('#cd-stage').dataset.style,
    brand: !!DECK_DATA.galaxy?.brand,
    slides: SLIDE_LIST.map(slide => ({ id: slide.id, holds: slide.holds, beam: !!slide.beam }))
  }))()`);
  if (deck.title) assert(info.title.includes(deck.title), info.title);
  if (deck.lang) assert.equal(info.lang, deck.lang);
  if (info.style) assert.equal(info.stageStyle, info.style);
  assert(await evaluate(`(() => {
    const area = document.querySelector('#cd-stage').getBoundingClientRect();
    return Math.abs(area.left) < 1 && Math.abs(area.top) < 1 &&
      Math.abs(area.width - innerWidth) < 1 && Math.abs(area.height - innerHeight) < 1;
  })()`), 'Stage should fit the 16:9 test viewport');
  assert(info.slides.length >= 2);
  let steps = 0;
  for (const [index, slide] of info.slides.entries()) {
    for (let step = 0; step < slide.holds.length; step++) {
      const frame = await evaluate(`(() => {
        PlayerEngine.jumpTo(${index}, { instant:true, step:${step} });
        const host = document.querySelector('#cd-slides');
        const active = host.lastElementChild;
        const invalid = [...active.querySelectorAll('path, rect, circle, polyline, line')].find(node =>
          ['d','points','transform','x','y','width','height','cx','cy','r'].some(attr =>
            /NaN|Infinity/.test(node.getAttribute(attr) || '')));
        return {id:document.querySelector('#cd-stage').getAttribute('data-slide'),
          active: !!active, hash:location.hash, invalid: invalid?.outerHTML };
      })()`);
      assert(frame.active && frame.id === slide.id, `${deck.name} ${slide.id} ${JSON.stringify(frame)}`);
      assert.equal(frame.hash, `#s${index + 1}${step ? '.' + (step + 1) : ''}`);
      assert(!frame.invalid, frame.invalid);
      steps++;
    }
  }
  await evaluate('PlayerEngine.jumpTo(0,{instant:true}); document.activeElement?.blur()');
  await key('ArrowRight', 'ArrowRight', 39);
  const expectedFirstAction = info.slides[0].holds.length > 1 ? '#s1.2' : '#s2';
  for (let count = 0; count < 28 && await evaluate('location.hash') !== expectedFirstAction; count++) await delay(35);
  assert.equal(await evaluate('location.hash'), expectedFirstAction);
  await key('ArrowLeft', 'ArrowLeft', 37);
  for (let count = 0; count < 28 && await evaluate('location.hash') !== '#s1'; count++) await delay(35);
  assert.equal(await evaluate('location.hash'), '#s1');

  const chapter = info.slides.findIndex((slide, index) => index > 0 && slide.beam);
  if (chapter > 0) {
    await evaluate(`PlayerEngine.jumpTo(${chapter},{instant:false})`);
    assert(await evaluate('document.querySelector("#cd-beam").classList.contains("is-sweeping")'));
    for (let count = 0; count < 30 && await evaluate('location.hash') !== `#s${chapter + 1}`; count++) await delay(35);
    assert.equal(await evaluate('location.hash'), `#s${chapter + 1}`);
    await evaluate('PlayerEngine.jumpTo(0,{instant:true})');
  }

  const firstCapsule = 'document.querySelector("#cd-node-pills.is-active button:not([hidden])")';
  if (await evaluate(`!!${firstCapsule}`)) {
    await evaluate(`${firstCapsule}.focus()`);
    await key('Enter', 'Enter', 13);
    assert(await evaluate('!!document.querySelector("#cd-node-pills button[aria-pressed=true]")'));
    assert.equal(await evaluate('location.hash'), '#s1');
    await key('Escape', 'Escape', 27);
    assert(!await evaluate('document.querySelector("#cd-node-pills button[aria-pressed=true]") !== null'));
  }
  if (info.brand) {
    const mode = await evaluate('document.querySelector("#cd-cosmos-emblem").dataset.galaxyBrandMode');
    assert.equal(mode, useWebGL ? 'webgl' : 'flat');
  }
  const trend = info.slides.findIndex(slide => slide.id === 'daily-trend');
  if (info.style && trend >= 0) await checkTimedChart(trend, info.style === 'cinematic');
  if (capturePreviews && deck.files.length) {
    await openDeck(deck, { clean: true, sequence: sequence + 100 });
    for (const [file, slideId] of deck.files) {
      const index = info.slides.findIndex(slide => slide.id === slideId);
      if (index < 0) throw new Error('Unknown preview slide ' + slideId + ' for ' + deck.name);
      const step = info.slides[index].holds.length - 1;
      await evaluate(`PlayerEngine.jumpTo(${index},{instant:true,step:${step && index > 0 ? step : 0}})`);
      if (await evaluate('document.querySelector("#cd-stage").dataset.captions') === 'true') await key('c', 'KeyC', 67);
      await delay(180);
      const shot = await send('Page.captureScreenshot', { format:'jpeg', quality:88, fromSurface:true });
      fs.writeFileSync(path.join(root, 'assets/previews', file), Buffer.from(shot.data, 'base64'));
    }
  }
  console.log(`[PASS] ${deck.name} (${info.lang}) · ${info.slides.length} slides, ${steps} steps${info.brand ? ' · brand verified' : ''}`);
}

async function checkTimedChart(index, verifyEntrance) {
  const state = `(() => {
    const panel = document.querySelector('.is-current [data-block-id="daily-rate"]');
    const chart = panel.querySelector('svg');
    return {
      opacity: Number(getComputedStyle(panel).opacity),
      transitions: panel.getAnimations().map(animation => animation.transitionProperty),
      widths: [...chart.querySelectorAll('clipPath rect')].map(clip => Number(clip.getAttribute('width'))),
      fullWidth: chart.viewBox.baseVal.width,
      annotated: !!chart.querySelector('.cd-line-callout[aria-hidden="false"]'),
      caption: document.querySelector('#cd-caption').textContent,
    };
  })()`;
  await evaluate(`PlayerEngine.jumpTo(${index},{instant:false,narrate:true})`);
  await delay(120);
  const entry = await evaluate(state);
  if (verifyEntrance) {
    assert(entry.opacity < .97 && entry.transitions.includes('opacity'), 'The first panel should animate on a normal page entry');
  }
  const waitFor = async (predicate, label) => {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (predicate(await evaluate(state))) return;
      await delay(45);
    }
    throw new Error('Timed plot did not reach ' + label);
  };
  await waitFor(({ widths }) => widths[0] > 15 && widths[1] === 0, 'baseline only');
  await waitFor(({ widths, caption }) => widths[1] > 0 && caption === '叠加华南曲线。', 'comparison caption and its trace');
  await waitFor(({ annotated, caption }) => annotated && caption.includes('20.3%'), 'peak annotation and its caption');

  await evaluate(`PlayerEngine.jumpTo(${index},{instant:false,narrate:true})`);
  await waitFor(({ widths, fullWidth }) => widths[0] > 1 && widths[0] < fullWidth && widths[1] === 0, 'an active first trace');
  await evaluate('PlayerEngine.advance()');
  const continued = await evaluate(state);
  assert(continued.widths.every(width => width === continued.fullWidth) && continued.annotated,
    'Early advance should settle both traces and the pending callout');
  await evaluate('PlayerEngine.rewind()');
  assert((await evaluate(state)).annotated, 'Rewind should replay the completed visual state');
}

async function checkLaunch() {
  await openDeck(examples[0], { direct:false, sequence:999 });
  assert(await evaluate('!!document.querySelector("#cd-launch-gate.is-open")'));
  await evaluate(`(() => {
    const cue = VOICE_TIMELINE[SLIDE_LIST[0].id][0];
    cue.audio = 'https://example.invalid/audio.mp3';
    cue.speech = true;
    window.externalAudioAttempts = 0;
    window.preloadedLocalAudio = 0;
    window.spokenVoices = [];
    window.Audio = function (initialSrc) {
      let currentSrc = initialSrc || '';
      const record = (val) => {
        if (/^https?:/i.test(String(val || ''))) window.externalAudioAttempts++;
        else if (/^file:/i.test(String(val || ''))) window.preloadedLocalAudio++;
      };
      if (currentSrc) record(currentSrc);
      return Object.defineProperty({ preload: 'auto' }, 'src', {
        get() { return currentSrc; },
        set(v) { currentSrc = v; record(v); },
      });
    };
    window.SpeechSynthesisUtterance = function (txt) { this.text = txt; };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speaking: false,
        pending: false,
        getVoices() {
          return [
            { name: 'Albert', lang: 'en-US', localService: true },
            { name: 'Fred', lang: 'en-US', localService: true },
            { name: 'Zarvox', lang: 'zh-CN', localService: true },
            { name: 'Microsoft Yunyang Online (Natural) - Chinese (Mainland)', lang: 'zh-CN', localService: false },
            { name: 'Microsoft Andrew Online (Natural) - English (United States)', lang: 'en-US', localService: false },
          ];
        },
        cancel() {},
        speak(u) { window.spokenVoices.push(u.voice && u.voice.name); },
      },
    });
  })()`);
  await evaluate('document.querySelector("#cd-gate-start").click()');
  assert.equal(await evaluate('document.querySelector("#cd-stage").dataset.auto'), 'true');
  assert.equal(await evaluate('window.externalAudioAttempts'), 0, 'An external audio URL must never be opened');
  assert.equal(await evaluate('window.preloadedLocalAudio'), 1, 'Next local packaged MP3 should preload cleanly');
  assert.deepEqual(await evaluate('window.spokenVoices'), ['Microsoft Yunyang Online (Natural) - Chinese (Mainland)']);
  await key('p', 'KeyP', 80);
  assert.equal(await evaluate('document.querySelector("#cd-stage").dataset.auto'), 'false');
  await key('m', 'KeyM', 77);
  assert.equal(await evaluate('document.querySelector("#cd-stage").dataset.muted'), 'true');
  const beforeCaptions = await evaluate('document.querySelector("#cd-stage").dataset.captions');
  await key('c', 'KeyC', 67);
  assert.notEqual(await evaluate('document.querySelector("#cd-stage").dataset.captions'), beforeCaptions);
  await send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:'reduce' }] });
  await openDeck(examples[0], { clean:true, sequence:1000, hash:'2.2' });
  assert.equal(await evaluate('document.querySelector("#cd-stage").dataset.step'), '2');
  assert.equal(await evaluate('location.hash'), '#s2.2');
  assert(await evaluate('document.querySelector("#cd-stage").classList.contains("cd-clean")'));
  assert(!await evaluate('document.querySelector("#cd-beam").classList.contains("is-sweeping")'));
}

async function main() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['http://*', 'https://*'] });
  await send('Emulation.setDeviceMetricsOverride', { width:1440, height:810, deviceScaleFactor:1, mobile:false });
  for (const [index, deck] of [...examples, ...generated].entries()) {
    await checkDeck(deck, index);
  }
  await checkLaunch();
  assert.deepEqual(requests, [], 'External HTTP requests from deck');
  assert.deepEqual(exceptions, [], 'Uncaught browser errors');
  console.log('[PASS] Playback used file:// with zero HTTP requests and uncaught JavaScript errors.');
}
const timeout = setTimeout(() => {
  failCommands(new Error('Timed out checking Chromium playback'));
  chromium.kill();
}, 85000);
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  clearTimeout(timeout);
  chromium.kill();
  chromium.once('close', () => fs.rmSync(profile, { recursive:true, force:true }));
});
