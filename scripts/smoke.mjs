// Smoke test (D-37): drives the app in headless Chrome from first launch to a saved session.
// Run by hand with `npm run smoke`; deliberately NOT part of the deploy workflow.
// No dependency: Node's WebSocket speaks Chrome's own protocol (CDP).
// Chrome is not Safari: this never replaces a try on an iPhone.
// Chrome elsewhere than in the usual places: set CHROME_PATH.
// To look at the screens: SMOKE_SHOTS=<existing folder outside the repository> saves captures.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';

const TIMEOUT_MS = 10_000;
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(what, probe) {
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    const value = await probe();
    if (value) return value;
    await sleep(50);
  }
  throw new Error(`Timed out: ${what}`);
}

/** Minimal CDP client: numbered commands out, answers and events in. */
async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('Cannot connect to Chrome'));
  });
  const pending = new Map();
  const listeners = [];
  let nextId = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id === undefined) return listeners.forEach((listener) => listener(message));
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  };
  return {
    onEvent: (listener) => listeners.push(listener),
    send: (method, params = {}, sessionId) =>
      new Promise((resolve, reject) => {
        const id = ++nextId;
        pending.set(id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params, sessionId }));
      }),
  };
}

async function scenario(page) {
  const { click, see, hidden, step } = page;

  step('install guide, then bilan');
  await click('Continuer dans le navigateur');
  await click('Commencer');
  await see('Toi');

  step('under 18: supervision asked, no « Force », no max (D-55)');
  const nextDisabled = () => page.evaluate(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Suivant').disabled`);
  await click('Moins de 18 ans');
  await see('avec un adulte compétent');
  if (!(await nextDisabled())) throw new Error('A minor can go on without supervision');
  await page.shot('bilan-minor');
  await click('Un adulte compétent');
  await click('Suivant');
  await see('Ta santé');
  await page.evaluate(`[...document.querySelectorAll('.question button:first-child')].forEach((b) => b.click())`);
  await click('Suivant');
  await see('Prise de muscle');
  await hidden('Force');
  await click('Prise de muscle');
  await click('Suivant');
  await see('Ta priorité');
  await click('Suivant');
  await click('Suivant');
  await click('Suivant');
  await see('Ton niveau');
  await page.evaluate(`(() => { const s = document.querySelector('select'); s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await hidden('Maximum —');
  await page.shot('bilan-minor-level');
  for (let i = 0; i < 6; i++) await click('Retour');

  step('adult: the profile proposes an accent, editable (D-54, D-56)');
  await see('Toi');
  await click('65 ans et plus');
  await see('un exercice d\'équilibre');
  await click('18 à 64 ans');
  await hidden('avec un adulte compétent');
  await click('Une femme');
  await page.shot('bilan-about');
  await click('Suivant');
  await see('Ta santé');
  await page.evaluate(`[...document.querySelectorAll('.question button:first-child')].forEach((b) => b.click())`);
  await click('Suivant');

  step('no closing circuit under Force (D-38)');
  await click('Prise de muscle');
  await click('Circuit final');
  await click('Force');
  await see('Figures');
  await hidden('Circuit final');
  await click('Suivant');
  await see("Proposée d'après ta réponse");
  const pressed = (text) => page.evaluate(`[...document.querySelectorAll('button[aria-pressed=true]')].some((b) => b.textContent.trim().startsWith(${JSON.stringify(text)}))`);
  if (!(await pressed('Jambes et fessiers'))) throw new Error('The profile did not preselect its accent');
  await page.shot('bilan-accent');
  await click('Aucune');
  await click('Suivant');
  await see('Ton rythme');
  await page.shot('bilan-rhythm');
  await click('Suivant');
  await see('Ton matériel');
  await click('Suivant');
  await see('Tes tests');
  await see('Choisis juste ton niveau');
  await page.evaluate(`(() => { const s = [...document.querySelectorAll('select')].at(-1); s.selectedIndex = 2; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await page.evaluate(`[...document.querySelectorAll('select')].at(-1).scrollIntoView({ block: 'center' })`);
  await page.shot('bilan-hinge');
  // A rung without a max: no stepper under it (D-66).
  if (await page.evaluate(`document.querySelectorAll('[aria-label^="Maximum"]').length`)) throw new Error('A max is asked for the hinge ladder');
  await click('Créer mon programme');

  step('the three tabs');
  await see('Au programme');
  for (const tab of ['Progrès', 'Réglages', 'Accueil']) {
    await click(tab);
    await until(`tab ${tab}`, () => page.evaluate(`document.querySelector('[aria-current=page]')?.textContent.trim() === ${JSON.stringify(tab)}`));
    if (tab === 'Réglages') {
      await see('ObjectifForce');
      await hidden('Force + Circuit final');
    }
  }

  step('compose a session, keep it, find it again after a reload (D-41)');
  await click('Changer');
  await see('prévue');
  await click('Séance B');
  await hidden('prévue');
  await click('Changer');
  await click('Séance A');
  await click('Modifier');
  await click('Remplacer');
  await page.shot('replace');
  await click('Remplacer');
  await click('+ Ajouter un exercice');
  await click('L-sit pieds au sol');
  await click('Retirer');
  await page.shot('edit');
  await click('Annuler');
  await hidden('L-sit pieds au sol');
  await click('Modifier');
  await click('+ Ajouter un exercice');
  await click('L-sit pieds au sol');
  await click('Garder pour les prochaines fois');
  await see('modifiée');
  await page.reload();
  await see('modifiée');
  await see('L-sit pieds au sol');
  await hidden('En alternance');
  await click('Et ');
  await see('En alternance');
  await page.shot('kept');

  step('session, with a reload in the middle');
  await click('Commencer');
  await click("C'est parti");
  await see('Garde quelques secondes en réserve');
  await page.shot('set');
  await click('Comment faire');
  await see('en réserve');
  await click('Fermer');
  await click('Valider la série');
  await see('Passer le repos');
  await page.shot('rest');
  await page.reload();
  await click('Passer le repos');
  await see('Valider la série');
  await click('⋯');
  await click('Terminer maintenant');
  await click('Enregistrer la séance');
  await see('Séance enregistrée');
  await see('Nouvelle médaillePremière séance');
  await page.shot('summary');
  await click('Retour au programme');
  await see('1 séance sur 3');

  step('re-test from the settings: health question, skip, reload during the rest, results (D-45)');
  await hidden('Nouveau test');
  await click('Réglages');
  await click('Refaire mes tests');
  await click('Oui');
  await see('Pas de test maximal');
  await click('Refaire le bilan');
  await see('Oui, refaire le bilan');
  await page.shot('retest-health');
  await click('Annuler');
  await click("Revenir à l'accueil");
  await click('Réglages');
  await click('Refaire mes tests');
  await see('5 tests, environ');
  await click('Non, rien de tout ça');
  await page.shot('retest-warmup');
  await click('Je suis chaud');
  await page.shot('retest-test');
  const canSave = () => page.evaluate(`![...document.querySelectorAll('button')].find((b) => b.textContent.includes('Valider mon maximum')).disabled`);
  if (await canSave()) throw new Error('A max can be saved before anything is entered');
  await click('Lancer le chrono');
  await see('En place');
  await see('Stop · 2 s');
  await click('Stop');
  await until('hold saved in the value', canSave);
  // 2 s from the stopwatch, corrected by hand up to the target.
  await click('+');
  await click('+');
  await click('Valider mon maximum');
  await see('Passer le repos');
  await page.reload();
  await click('Passer le repos');
  await click('Passer ce test');
  await see('Test 3 sur ');
  await click('⋯');
  await click('Terminer maintenant');
  await click('Voir mes résultats');
  await see('Tes résultats');
  await see('Premier nouveau test');
  await page.shot('retest-results');
  await click('Retour au programme');
  await see('2 séances sur 3');
  await click('Progrès');
  await click('Médailles');
  await see('0 sur 4');
  await page.shot('medals');
  // The figure kept above is tested first: it is the max just entered.
  await click('L-sit');
  await see('Dernier test max');
  await page.shot('progress-sheet');
  // The whole ladder, a rung ahead opens its sheet, for reading only (D-62).
  await see("L'échelle");
  await see('Tu es ici');
  await page.evaluate(`document.querySelector('.ladder .ahead button').click()`);
  await see('Erreurs fréquentes');
  await page.evaluate(`[...document.querySelectorAll('[role=dialog]')].at(-1).querySelector('.btn-primary').click()`);
  await hidden('Erreurs fréquentes');
  await see('Tu es ici');
  await click('Fermer');

  step('re-test offered next to A and B once six weeks have passed');
  await page.evaluate(`(() => {
    const data = JSON.parse(localStorage.getItem('fluide:data'));
    data.programme.lastAssessedAt = '2026-01-01';
    localStorage.setItem('fluide:data', JSON.stringify(data));
  })()`);
  await page.reload();
  await see('Au programme');
  await click('Changer ou tester');
  await click('Nouveau test');
  await page.shot('home-retest');
  await click('Commencer le test');
  await see('Avant de commencer');
  await click('Pas maintenant');
  await see('Au programme');

  step('six sessions a week from the settings: upper / lower cycle, composed session dropped (D-47, D-51)');
  await click('Changer');
  await see('modifiée');
  await click('Réglages');
  await click('Matériel');
  await click('Roue abdominale');
  await click('Enregistrer');
  await see('Tes séances modifiées (Séance');
  await hidden('Séances mises à jour');
  await page.shot('equipment-kept');
  await click('Rythme');
  await click('6');
  await click('75');
  await see('Tu débutes ou tu reprends');
  await page.shot('rhythm');
  await click('Enregistrer et effacer mes séances modifiées');
  await see('Rythme mis à jour');
  await click('Accueil');
  await see('2 séances sur 6');
  await click('Changer');
  await see('Haut 1');
  await see('Bas 2');
  await see('moins que les 75 min prévues');
  await hidden('modifiée');
  await page.shot('home-split');

  step('accent from the settings (D-56)');
  await click('Réglages');
  await click('Priorité');
  await click('Haut du corps');
  await page.shot('settings-accent');
  await click('Enregistrer ma priorité');
  await see('Priorité mise à jour');
  await page.reload();
  const stored = await page.evaluate(`localStorage.getItem('fluide:data')`);
  const { version, assessment, programme } = JSON.parse(stored);
  if (version !== 11 || programme.accent !== 'upper' || assessment.ageBracket !== 'adult') throw new Error('Age or accent not stored as expected');
  if (!assessment.tests.some((t) => t.progressionId === 'hinge' && t.stepId === 'single_leg_glute_bridge' && t.noMax)) throw new Error('Hinge level not stored without a max');
  if (/female|"male"|"profile"/.test(stored)) throw new Error('The answer on sex must not be stored (D-56)');

  step('damaged import refused, rescue screen when the app cannot start (D-69)');
  await click('Réglages');
  const pick = (text) =>
    page.evaluate(`(() => {
      const input = document.querySelector('input[type=file]');
      const files = new DataTransfer();
      files.items.add(new File([${JSON.stringify(text)}], 'backup.json'));
      input.files = files.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
  await pick(JSON.stringify({ ...JSON.parse(stored), programme: {} }));
  await see('Tes données n’ont pas bougé');
  await pick(stored);
  await click('Remplacer mes données');
  await hidden('Remplacer mes données');
  if ((await page.evaluate(`localStorage.getItem('fluide:before-import')`)) !== stored) throw new Error('The replaced data was not copied');
  const breakApp = () => page.evaluate(`localStorage.setItem('fluide:data', '{"version":11,"programme":{},"history":[]}')`);
  await page.expectErrors(async () => {
    await breakApp();
    await page.reload();
    await see("L'app n'arrive pas à s'ouvrir");
    await page.shot('rescue');
  });
  await click("Revenir à mes données d'avant");
  await see('Au programme');
  await page.expectErrors(async () => {
    await breakApp();
    await page.reload();
    await click('Repartir de zéro');
  });
  await click('Oui, repartir de zéro');
  await see('Continuer dans le navigateur');
}

if (!CHROME) {
  console.error('Chrome not found: set CHROME_PATH.');
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), 'fluide-smoke-'));
let server;
let chrome;
let browser;
try {
  server = await createServer({ logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`;

  chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  const [port, path] = await until('Chrome start', () => {
    const lines = existsSync(portFile) ? readFileSync(portFile, 'utf8').trim().split('\n') : [];
    return lines.length === 2 && lines;
  });
  browser = await connect(`ws://127.0.0.1:${port}${path}`);

  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);

  const errors = [];
  browser.onEvent(({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map((a) => a.value ?? a.description).join(' '));
    if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(`${params.entry.text} ${params.entry.url ?? ''}`);
  });
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

  const evaluate = async (expression) => {
    // userGesture: Chrome refuses vibration and sound to a page nobody has tapped.
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, userGesture: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  // textContent and not innerText: CSS may show a label in capitals.
  const contains = (text) => evaluate(`document.body.textContent.replace(/\\s+/g, ' ').includes(${JSON.stringify(text)})`);
  const page = {
    evaluate,
    step: (name) => console.log(`- ${name}`),
    see: (text) => until(`text « ${text} »`, () => contains(text)),
    hidden: (text) => until(`« ${text} » gone`, async () => !(await contains(text))),
    /** Clicks the first enabled button whose text starts with `text`. */
    click: (text) =>
      until(`button « ${text} »`, () =>
        evaluate(`(() => {
          const button = [...document.querySelectorAll('button')].find((b) => !b.disabled && b.textContent.trim().startsWith(${JSON.stringify(text)}));
          button?.click();
          return !!button;
        })()`),
      ),
    shot: async (name) => {
      if (!process.env.SMOKE_SHOTS) return;
      const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      writeFileSync(join(process.env.SMOKE_SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
    },
    // The marker proves the page seen afterwards is the reloaded one.
    /** Errors logged during `action` are wanted: there must be some, and they are not counted. */
    expectErrors: async (action) => {
      const before = errors.length;
      await action();
      if (errors.splice(before).length === 0) throw new Error('Expected a console error');
    },
    reload: async () => {
      await evaluate('window.beforeReload = true');
      await send('Page.reload');
      await until('reload', () => evaluate('!window.beforeReload && document.readyState === "complete"').catch(() => false));
    },
  };

  await send('Page.navigate', { url });
  await scenario(page);
  if (errors.length > 0) throw new Error(`Console errors:\n${errors.join('\n')}`);
  console.log('Smoke test passed, no console error.');
} catch (error) {
  console.error(`Smoke test FAILED. ${error.message}`);
  process.exitCode = 1;
} finally {
  // Ask Chrome to close itself, so that it releases the profile before it is deleted.
  const exited = chrome && new Promise((resolve) => chrome.once('exit', resolve));
  if (browser) browser.send('Browser.close').catch(() => {});
  else chrome?.kill();
  if (exited) await Promise.race([exited, sleep(5000)]);
  await server?.close();
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch {
    console.warn(`Temporary profile left behind: ${profile}`);
  }
}
