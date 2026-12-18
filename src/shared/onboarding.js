import guide from '../../data/shared/onboarding.json' with { type: 'json' };
import { load, save } from './storage.js';
import { audio } from './audio.js';
import { practice } from './practice.js';

export function sequence(game) {
  const key = `game${game}:onboarding`;
  const { screen, nextScreen, steps } = guide.games.find(entry => entry.game === game);
  let index = -1;
  let finished = guide.firstRunOnly && !!load(key, false);
  function finish(result) {
    if (finished) return;
    finished = true;
    save(key, result);
  }
  return {
    screen, nextScreen, count: steps.length,
    get number() { return index + 1; },
    get done() { return finished; },
    skip: () => finish('skipped'),
    emit(event) {
      if (finished || (index >= 0 && event !== steps[index].successEvent)) return;
      if (index === steps.length - 1) return finish('completed');
      if (event !== steps[index + 1].trigger) return;
      return steps[++index];
    },
  };
}

export function instruction(step, input) {
  if (input === 'buttons' && step.buttonText) return step.buttonText;
  return input === 'mouse' && step.mouseText ? step.mouseText : step.text;
}

export async function onboarding(game) {
  const flow = sequence(game);
  const app = document.querySelector('#app');
  app.dataset.screen = flow.nextScreen;
  if (flow.done) return;
  const dialog = document.createElement('dialog');
  dialog.dataset.screen = flow.screen;
  dialog.className = 'practice';
  dialog.setAttribute('aria-labelledby', 'practice-title');
  dialog.innerHTML = `<div class="practice-top" data-safety-slot><h2 id="practice-title">${document.title.split(' / ')[0]}</h2>
    <button type="button" data-skip>${guide.skip.label}</button></div>
    <div class="practice-body"><p class="practice-count"></p>
    <p id="practice-task" aria-live="polite" aria-atomic="true"></p>
    <div class="practice-desk"></div></div>`;
  document.body.append(dialog);
  const desk = dialog.querySelector('.practice-desk');
  const task = dialog.querySelector('#practice-task');
  const skip = dialog.querySelector('[data-skip]');
  let timer, controller;
  function advance(event) {
    const step = flow.emit(event);
    if (flow.done) return dialog.close();
    if (!step) return;
    clearTimeout(timer);
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    dialog.querySelector('.practice-count').textContent = `Thử thao tác / ${flow.number}/${flow.count}`;
    const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
    task.textContent = instruction(step, mouse ? 'mouse' : guide.defaultInput);
    const offerButtons = () => { task.textContent = instruction(step, 'buttons'); };
    if (step.buttonText) {
      timer = setTimeout(offerButtons, guide.offerButtonsAfterSec * 1000);
      document.addEventListener('keydown', offerButtons, { signal, capture: true, once: true });
    }
    desk.replaceChildren();
    practice(desk, step, () => advance(step.successEvent), signal, !audio.on && step.openWhenMuted);
    const target = desk.querySelector(step.highlightSelector);
    target.classList.add('practice-target');
    const focus = target.matches('button') ? target : target.querySelector('button');
    focus.setAttribute('aria-describedby', task.id);
    focus.focus({ preventScroll: true });
    dialog.querySelector('.practice-body').scrollTop = 0;
  }
  skip.onclick = () => dialog.close();
  const close = new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  dialog.showModal();
  advance(`${flow.screen}:ready`);
  await close;
  clearTimeout(timer);
  controller.abort();
  flow.skip();
  dialog.remove();
}

export function tipAfterSkip(game, selector, message, announce) {
  const key = `game${game}:tip:${selector}`;
  if (!guide.skip.tipOnFirstUse || load(`game${game}:onboarding`, '') !== 'skipped' || load(key, false)) return;
  const controller = new AbortController();
  const { signal } = controller;
  const cleanup = () => controller.abort();
  function tip(event) {
    if (!event.target.closest(selector)) return;
    cleanup();
    save(key, true);
    announce(message);
  }
  document.addEventListener('click', tip, { capture: true, signal });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) cleanup();
  }, { signal });
  return cleanup;
}
