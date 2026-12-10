'use strict';

const storageKey = 'hero-interface-demo-v1';
const phases = ['decision', 'outcome', 'letter', 'chapter-end', 'finished'];
const resources = [
  { key: 'money', name: 'Деньги', icon: 'cash' },
  { key: 'reputation', name: 'Репутация', icon: 'star', max: 100 },
  { key: 'team', name: 'Команда', icon: 'team', max: 100 },
  { key: 'energy', name: 'Силы', icon: 'bolt', max: 10 }
];

const get = (id) => document.getElementById(id);
const dialog = get('modal');
const icon = (name, className = '') => `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const grouped = new Intl.NumberFormat('ru-RU');
const money = (value) => `${value < 0 ? '−' : ''}$${grouped.format(Math.abs(value))}`;
const chapterNumber = (index) => String(index + 1).padStart(2, '0');
const button = (label, action, { style = 'primary', mark = 'arrow', index } = {}) =>
  `<button class="button ${style}" type="button" data-action="${action}"${index === undefined ? '' : ` data-index="${index}"`}>${label}${mark ? icon(mark) : ''}</button>`;

let run = loadRun();
let letterTimer;
let sceneCue;

function loadRun() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || !phases.includes(saved.phase) || !chapters[saved.step] || !['student', 'studentka'].includes(saved.hero)) return null;
    if (!resources.every(({ key }) => Number.isSafeInteger(saved.stats?.[key]))) return null;
    if (!Array.isArray(saved.entries) || saved.entries.length > chapters.length || !saved.entries.every((entry, index) => {
      return entry.step === index && chapters[index].options[entry.choice] && resources.every(({ key }) => Number.isSafeInteger(entry.changes?.[key]));
    })) return null;
    const entryCount = saved.phase === 'decision' ? saved.step : saved.step + 1;
    return saved.entries.length === entryCount ? saved : null;
  } catch {
    return null;
  }
}

function saveRun() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(run));
  } catch {
    // The current session also works when the browser blocks local storage.
  }
}

function openDialog(title, body, eyebrow = '') {
  get('modal-content').innerHTML = `
    <button class="dialog-close" type="button" data-action="close" aria-label="Закрыть">${icon('close')}</button>
    ${eyebrow ? `<p class="eyebrow"><span></span>${eyebrow}</p>` : ''}
    <h2 id="modal-title" tabindex="-1">${title}</h2>${body}`;
  if (!dialog.open) dialog.showModal();
  get('modal-title').focus();
}

function setup() {
  openDialog('Выбери старт', `
    <p>В демо — по одному учебному кейсу на главу. Выборы меняют ресурсы, а разборы сохраняются в журнале.</p>
    <form class="setup-form" id="setup-form">
      <fieldset>
        <legend>Кто твой герой?</legend>
        <div class="field-options">
          <label class="field-option"><input class="sr-only" type="radio" name="hero" value="student" checked><span>Студент</span></label>
          <label class="field-option"><input class="sr-only" type="radio" name="hero" value="studentka"><span>Студентка</span></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>С каким капиталом начнёшь?</legend>
        <div class="field-options">
          <label class="field-option"><input class="sr-only" type="radio" name="capital" value="150" checked><span>С нуля<small>$150 на старте</small></span></label>
          <label class="field-option"><input class="sr-only" type="radio" name="capital" value="1500"><span>С грантом<small>$1 500 на старте</small></span></label>
        </div>
      </fieldset>
      <button class="button primary" type="submit">Начать демо ${icon('arrow')}</button>
    </form>`, 'Настройка игры');
}

function start(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  run = {
    hero: form.get('hero'), phase: 'decision', step: 0, checked: false,
    stats: { money: Number(form.get('capital')), reputation: 50, team: 20, energy: 10 },
    entries: []
  };
  dialog.close();
  saveRun();
  sceneCue = 'intro';
  go('game');
}

function showHelp() {
  openDialog('Как играть', `
    <ol class="help-steps">
      <li>Выбери героя и стартовый капитал.</li>
      <li>Прочитай условия кризиса. За одну единицу сил можно узнать дополнительный факт.</li>
      <li>Прими решение. Герой исчезнет в белой вспышке, а под сценой появятся последствия.</li>
      <li>Открой разбор и переходи к следующему заданию. Пройденные разборы сохраняются в журнале.</li>
    </ol>
    <div class="dialog-actions">${button('Понятно', 'close', { mark: '' })}</div>`);
}

function renderChapterCards() {
  get('chapter-grid').innerHTML = chapters.map((chapter, index) => {
    const complete = run?.entries.some((entry) => entry.step === index);
    const locked = index > 0 && run?.step !== index && !(run?.phase === 'chapter-end');
    let status = 'Доступна';
    let statusIcon = 'arrow';
    if (complete) {
      status = 'Кейс пройден';
      statusIcon = 'check';
    } else if (locked) {
      status = 'После первой главы';
      statusIcon = 'lock';
    }
    return `<button type="button" class="chapter-card ${chapter.theme}" data-action="chapter" data-index="${index}">
      <span class="chapter-icon">${icon(chapter.icon)}</span>
      <span class="chapter-copy">
        <span class="chapter-label">Глава ${chapterNumber(index)}</span>
        <span class="chapter-name">${chapter.name}</span>
        <span class="chapter-description">${chapter.description}</span>
        <span class="chapter-state">${icon(statusIcon)}${status}</span>
      </span>
      ${icon('up-right', 'chapter-arrow')}
    </button>`;
  }).join('');
  const play = get('hero-play');
  play.innerHTML = `${run ? run.phase === 'finished' ? 'Смотреть итог' : 'Продолжить игру' : 'Начать игру'} ${icon('arrow')}`;
}

function showChapter(index) {
  const chapter = chapters[index];
  if (!chapter) return;
  let actions = button('Начать игру', 'play');
  if (run?.entries[index]) {
    actions = button('Открыть письмо-разбор', 'journal-letter', { index, mark: 'letter' });
  } else if (run?.phase === 'chapter-end' && index === 1) {
    actions = button('Перейти к главе «Вода»', 'next-chapter');
  } else if (run?.step === index) {
    actions = button('Продолжить игру', 'play');
  } else if (index === 1) {
    actions = '<p>Вторая глава открывается после прохождения первой.</p>';
  }
  openDialog(chapter.name, `<p>${chapter.intro}</p><div class="dialog-actions">${actions}</div>`, `Глава ${chapterNumber(index)}`);
}

function renderStats() {
  return resources.map(({ key, name, icon: symbol, max }) => {
    const value = run.stats[key];
    const display = key === 'money' ? money(value) : grouped.format(value);
    return `<div class="stat ${key === 'energy' && value <= 3 ? 'low' : ''}">
      ${icon(symbol)}<span class="stat-name">${name}</span><strong class="stat-value">${display}${key === 'energy' ? '<small> / 10</small>' : ''}</strong>
      ${max ? `<progress aria-label="${name}" value="${value}" max="${max}"></progress>` : ''}
    </div>`;
  }).join('');
}

function decision(chapter) {
  const clue = run.checked
    ? `<p class="clue-note" id="clue-result" tabindex="-1">${chapter.fact}</p>`
    : `<button class="button secondary" type="button" data-action="clue"${run.stats.energy <= 1 ? ' disabled' : ''}>${icon('search')} Проверить факт <span>−1 сила</span></button>`;
  return `<div class="decision-grid">
    <div class="decision-context"><h1 id="view-title" tabindex="-1">${chapter.title}</h1>
      <p>${chapter.story}</p><div class="clue">${clue}</div></div>
    <section class="decision-options" aria-label="Варианты ответа"><h2>Как поступишь?</h2>
      <div class="choice-list">${chapter.options.map((option, index) => `
        <button class="choice" type="button" data-action="choose" data-index="${index}">
          <span class="choice-letter" aria-hidden="true">${['А', 'Б', 'В'][index]}</span><span>${option.label}</span>${icon('arrow')}
        </button>`).join('')}</div>
    </section>
  </div>`;
}

function displayChanges(changes) {
  return resources.filter(({ key }) => changes[key] !== 0).map(({ key, name }) => {
    const value = changes[key];
    const units = key === 'money' ? `$${grouped.format(Math.abs(value))}` : grouped.format(Math.abs(value));
    return `<span class="change${value < 0 ? ' loss' : ''}">${name} ${value < 0 ? '−' : '+'}${units}</span>`;
  }).join('');
}

function letter(chapter, entry, staged = false) {
  const parts = [
    ['Что произошло', `<p>${chapter.analysis}</p>`],
    ['Твой ход', `<p>${chapter.options[entry.choice].lesson}</p>${entry.checked ? '<p>Проверка фактов помогла увидеть условия сделки заранее.</p>' : ''}`],
    ['Как применить в жизни', `<p class="letter-tip">${chapter.advice}</p>`]
  ];
  return `<div class="letter-parts">${parts.map(([title, body]) =>
    `<section class="letter-part"${staged ? ' hidden' : ''}><h2>${title}</h2>${body}</section>`).join('')}</div>`;
}

function currentScene(chapter, staged) {
  const entry = run.entries[run.step];
  switch (run.phase) {
    case 'outcome':
      return `<h1 id="view-title" tabindex="-1">Последствия решения</h1>
        <p>Твой выбор — ${chapter.options[entry.choice].label.toLowerCase()}.</p>
        <div class="consequence"><p>${chapter.options[entry.choice].result}</p><div class="changes">${displayChanges(entry.changes)}</div></div>
        <div class="game-actions">${button('Открыть разбор', 'read-letter', { mark: 'letter' })}</div>`;
    case 'letter':
      return `<h1 id="view-title" tabindex="-1">${chapter.title}</h1>${letter(chapter, entry, staged)}
        <div class="game-actions" id="letter-continue"${staged ? ' hidden' : ''}>${run.stats.energy === 0 || run.step === chapters.length - 1
          ? button('Смотреть итог', 'after-letter')
          : `${button('Следующее задание', 'next-chapter')}${button('Закончить здесь', 'finish-early', { style: 'secondary', mark: '' })}`}</div>
        ${staged ? `<div class="game-actions" id="letter-skip">${button('Показать весь разбор', 'skip-letter', { style: 'quiet story-skip', mark: '' })}</div>` : ''}`;
    case 'chapter-end':
      return `<h1 id="view-title" tabindex="-1">«Земля» пройдена</h1>
        <p>Мастерская справилась с первым заказом. В «Воде» объём работы вырастет и придётся решать, сколько команда может взять на себя.</p>
        <p>Начнёшь следующую главу с 10 единицами сил.</p>
        <div class="game-actions">${button('Начать главу «Вода»', 'next-chapter')}${button('Закончить здесь', 'finish-early', { style: 'secondary', mark: '' })}</div>`;
    case 'finished': {
      const burnout = run.stats.energy === 0;
      const finished = run.step === chapters.length - 1;
      const title = burnout ? 'Силы закончились' : finished ? 'Демо пройдено' : 'Первая глава пройдена';
      const summary = burnout
        ? 'Мастерская выполнила заказ, но у основателя не осталось сил на следующую работу. Разбор решений сохранился в журнале.'
        : 'В журнале можно перечитать письма и вспомнить, как каждый выбор повлиял на мастерскую.';
      return `<h1 id="view-title" tabindex="-1">${title}</h1><p>${summary}</p>
        <div class="game-actions"><a class="button primary" href="#journal">Открыть журнал ${icon('book')}</a>
        ${button('Скопировать итог', 'copy-result', { style: 'secondary', mark: '' })}${button('Начать заново', 'setup', { style: 'quiet', mark: '' })}</div>`;
    }
    default:
      return decision(chapter);
  }
}

function renderGame(focus, staged = false, cue) {
  clearTimeout(letterTimer);
  const chapter = chapters[run.step];
  const reading = run.phase === 'letter';
  if (!get('tower')) {
    get('game').innerHTML = `
      <div class="game-topline"><a class="back-link" href="#overview">${icon('back')} На обзор</a><span class="demo-label" id="game-progress"></span></div>
      <div class="game-layout">
        ${tower.view()}
        <div class="game-hud" role="group" aria-label="Ресурсы" id="game-resources"></div>
        <article class="play-card" id="game-story"></article>
      </div>`;
  }

  get('game-progress').textContent = `Демо · кейс ${run.step + 1} из ${chapters.length}`;
  get('game-resources').innerHTML = renderStats();
  const story = get('game-story');
  story.classList.toggle('letter-card', reading);
  story.innerHTML = `
    <p class="eyebrow"><span></span>${reading ? 'Письмо-разбор' : `Глава ${chapterNumber(run.step)} · ${chapter.name}`}</p>
    ${currentScene(chapter, staged)}`;
  tower.update(get('tower'), run, cue);
  if (focus) get('view-title').focus({ preventScroll: true });
  if (staged) stageLetter(story);
}

function stageLetter(story) {
  const parts = [...story.querySelectorAll('.letter-part')];
  let index = 0;
  function next() {
    parts[index].hidden = false;
    parts[index].classList.add('is-revealing');
    get('announcement').textContent = parts[index].querySelector('h2').textContent;
    index += 1;
    if (index === parts.length) finishLetter();
    else letterTimer = setTimeout(next, 450);
  }
  letterTimer = setTimeout(next, 70);
}

function finishLetter() {
  clearTimeout(letterTimer);
  const skip = get('letter-skip');
  const proceed = get('letter-continue');
  if (!skip || skip.hidden || !proceed) return;
  const restoreFocus = skip.contains(document.activeElement);
  for (const part of get('game-story').querySelectorAll('.letter-part')) part.hidden = false;
  proceed.hidden = false;
  skip.hidden = true;
  if (restoreFocus) proceed.querySelector('button').focus();
}

function renderJournal() {
  const entries = run?.entries ?? [];
  get('journal').innerHTML = `
    <a class="back-link" href="#overview">${icon('back')} На обзор</a>
    <p class="eyebrow"><span></span> Твои решения</p>
    <h1 id="journal-title" tabindex="-1">Журнал</h1>
    <p class="journal-intro">Здесь собраны письма по пройденным кризисам.</p>
    <div class="journal-list">${entries.length ? entries.map((entry, index) => {
      const chapter = chapters[entry.step];
      return `<article class="journal-entry">
        <div><strong>${chapter.title}</strong><small>«${chapter.name}» · ${chapter.options[entry.choice].label}</small></div>
        ${button('Читать письмо', 'journal-letter', { style: 'secondary', mark: 'letter', index })}
      </article>`;
    }).join('') : `<div class="empty-journal"><strong>Пока здесь пусто</strong><p>Первое письмо появится после решения в главе «Земля».</p>${button(run ? 'Вернуться в игру' : 'Начать игру', 'play')}</div>`}</div>`;
}

function go(route) {
  if (location.hash === `#${route}`) applyRoute(true);
  else location.hash = route;
}

function applyRoute(moveFocus = false) {
  clearTimeout(letterTimer);
  const hash = location.hash.slice(1);
  const route = ['chapters', 'journal'].includes(hash) || (hash === 'game' && run) ? hash : 'overview';
  document.body.dataset.route = route;
  get('home').hidden = route === 'game' || route === 'journal';
  get('game').hidden = route !== 'game';
  get('journal').hidden = route !== 'journal';
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const cue = sceneCue;
  sceneCue = undefined;
  if (route === 'game') renderGame(moveFocus, false, cue);
  else if (route === 'journal') renderJournal();
  else renderChapterCards();
  if (route === 'chapters') {
    get('chapters').scrollIntoView();
    if (moveFocus) get('chapters-title').focus({ preventScroll: true });
  } else if (moveFocus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (route === 'journal') get('journal-title').focus({ preventScroll: true });
    if (route === 'overview') get('main').focus({ preventScroll: true });
  }
}

function updateGame(focus = true, staged = false, cue) {
  saveRun();
  renderGame(focus, staged, cue);
  if (focus) window.scrollTo({ top: 0, behavior: 'instant' });
}

function checkFact() {
  if (run?.phase !== 'decision' || run.checked || run.stats.energy <= 1) return;
  run.checked = true;
  run.stats.energy -= 1;
  updateGame(false);
  get('clue-result').focus({ preventScroll: true });
}

function choose(index) {
  const option = chapters[run?.step]?.options[index];
  if (run?.phase !== 'decision' || !option) return;
  const impact = run.checked && option.checkedChanges ? option.checkedChanges : option.changes;
  const changes = {};
  for (const { key, max } of resources) {
    const previous = run.stats[key];
    const adjusted = previous + impact[key];
    run.stats[key] = max ? Math.max(0, Math.min(adjusted, max)) : adjusted;
    changes[key] = run.stats[key] - previous;
  }
  run.entries.push({ step: run.step, choice: index, checked: run.checked, changes });
  run.phase = 'outcome';
  updateGame(true, false, 'teleport');
}

function advance(from, to) {
  if (run?.phase !== from) return;
  run.phase = to;
  updateGame(true, to === 'letter' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function nextChapter() {
  if (!run || !['letter', 'chapter-end'].includes(run.phase) || run.stats.energy === 0 || run.step >= chapters.length - 1) return;
  if (dialog.open) dialog.close();
  run.step += 1;
  run.phase = 'decision';
  run.checked = false;
  run.stats.energy = 10;
  saveRun();
  sceneCue = 'drop';
  go('game');
}

function showJournalLetter(index) {
  const entry = run?.entries[index];
  if (!entry) return;
  const chapter = chapters[entry.step];
  openDialog(chapter.title, `<div class="play-card letter-card saved-letter">${letter(chapter, entry)}</div>`, 'Письмо-разбор');
}

async function copyResult() {
  const stats = resources.map(({ key, name }) => `${name} ${key === 'money' ? money(run.stats[key]) : run.stats[key]}`).join(' · ');
  const entries = run.entries.map(({ step, choice }) => `${chapters[step].title} — ${chapters[step].options[choice].label}`);
  const result = ['Путь героя · итог демо', stats, ...entries].join('\n');
  try {
    await navigator.clipboard.writeText(result);
    get('announcement').textContent = 'Итог скопирован';
    get('game').querySelector('[data-action="copy-result"]').textContent = 'Итог скопирован';
  } catch {
    openDialog('Итог демо', '<p>Выдели текст и скопируй его.</p><textarea id="result-text" class="result-text" readonly rows="6" aria-label="Текст итога"></textarea>');
    const field = get('result-text');
    field.value = result;
    field.focus();
    field.select();
  }
}

const actions = {
  play: () => { if (run) { if (dialog.open) dialog.close(); go('game'); } else setup(); },
  setup,
  help: showHelp,
  close: () => dialog.close(),
  chapter: showChapter,
  clue: checkFact,
  choose,
  'read-letter': () => advance('outcome', 'letter'),
  'pause-room': () => tower.togglePause(get('tower')),
  'skip-letter': finishLetter,
  'after-letter': () => advance('letter', run.step === 0 && run.stats.energy > 0 ? 'chapter-end' : 'finished'),
  'finish-early': () => { if (run && run.step === 0) advance(run.phase === 'letter' ? 'letter' : 'chapter-end', 'finished'); },
  'next-chapter': nextChapter,
  'journal-letter': showJournalLetter,
  'copy-result': copyResult
};

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (control) actions[control.dataset.action]?.(Number(control.dataset.index));
  const link = event.target.closest('a[href^="#"]');
  if (link?.hash === '#main') {
    event.preventDefault();
    get('main').focus();
  } else if (link && link.hash === location.hash) {
    event.preventDefault();
    applyRoute(true);
  }
});
document.addEventListener('submit', (event) => {
  if (event.target.id === 'setup-form') start(event);
});
window.addEventListener('hashchange', () => applyRoute(true));
applyRoute();
