'use strict';

const tower = (() => {
  const rooms = ['dorm', 'workshop', 'loft'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewport = new IntersectionObserver(([entry]) => {
    entry.target.dataset.inView = String(entry.isIntersecting);
    updateActivity(entry.target);
  });

  function snow() {
    return `<div class="room-snow">${Array.from({ length: 28 }, (_, i) => {
      const left = (i * 37 + i * i * 3) % 101;
      const speed = 3.8 + (i * 13 % 31) / 10;
      const delay = -(i * 19 % 60) / 10;
      return `<i style="--snow-left:${left}%;--snow-time:${speed}s;--snow-delay:${delay}s;--snow-size:${1 + (i % 4) * .55}px"></i>`;
    }).join('')}</div>`;
  }

  function roomContent(step) {
    const room = rooms[step];
    const props = step === 0
      ? `${snow()}<span class="room-lamp"></span><span class="printer-feed"></span><span class="desk-laptop"></span>`
      : '<span class="room-tube"></span><span class="room-tube secondary-tube"></span><span class="printer-feed"></span><span class="workshop-sheet"></span>';
    return `<div class="scene-room" data-room="${room}" data-current="true">
      <img class="scene-art" src="assets/room-${room}.webp" width="800" height="388" alt="" draggable="false">
      <div class="room-props">${props}</div>${roomActor.view()}
    </div>`;
  }

  function view() {
    return `<figure class="tower" id="tower">
      <div class="tower-window" aria-hidden="true">
        <div class="tower-overhead"></div>
        <div class="tower-screen"></div>
        <div class="tower-opening" hidden><img alt="" width="1024" height="1536" src="assets/tower.webp" draggable="false"></div>
      </div>
      <figcaption class="tower-caption">
        <div class="tower-place"><span class="tower-caption-icon">${icon('pin')}</span><strong id="tower-location"></strong></div>
        <span class="tower-state" id="tower-state"></span>
        <button class="tower-pause" type="button" data-action="pause-room" aria-pressed="false" aria-label="Пауза фоновой анимации">
          ${icon('pause')}<span class="pause-text">Пауза</span>
        </button>
      </figcaption>
    </figure>`;
  }

  function updateActivity(element) {
    const actor = element.querySelector('[data-current="true"] .room-actor');
    const active = actor && element.dataset.phase === 'decision' && element.dataset.paused !== 'true'
      && element.dataset.inView !== 'false' && !document.hidden;
    element.dataset.ambient = String(Boolean(active) && !reducedMotion.matches);
    if (active) roomActor.play(actor, element.dataset.hero, Number(element.dataset.step));
    else roomActor.pause();
  }

  function mountRoom(element, step, animateDrop) {
    const screen = element.querySelector('.tower-screen');
    screen.dataset.room = rooms[step];
    const old = screen.querySelector('[data-current="true"]');
    roomActor.stop();
    if (old && animateDrop) {
      old.dataset.current = 'false';
      old.classList.add('is-falling');
      old.addEventListener('animationend', (event) => {
        if (event.target === old && event.animationName === 'room-fall') old.remove();
      });
    } else {
      screen.replaceChildren();
    }
    screen.insertAdjacentHTML('beforeend', roomContent(step));
    if (animateDrop) screen.lastElementChild.classList.add('is-arriving');
    element.querySelector('.tower-overhead').dataset.nextRoom = rooms[step + 1];
  }

  function playOpening(element) {
    const opening = element.querySelector('.tower-opening');
    opening.hidden = false;
    opening.classList.remove('is-playing');
    // A second run can start while the previous opening is still fading out.
    opening.getBoundingClientRect();
    opening.classList.add('is-playing');
  }

  function update(element, run, cue) {
    const animate = !reducedMotion.matches;
    const formerStep = element.dataset.step;
    const reset = cue === 'intro';
    if (cue === 'drop' && animate && formerStep === undefined) {
      mountRoom(element, run.step - 1, false);
      element.querySelector('.room-actor').dataset.mode = 'away';
    }
    if (formerStep !== String(run.step) || reset) mountRoom(element, run.step, cue === 'drop' && animate);
    element.dataset.step = String(run.step);
    element.dataset.hero = run.hero;
    element.dataset.phase = run.phase;

    if (!element.dataset.observed) {
      viewport.observe(element);
      element.dataset.observed = 'true';
      element.querySelector('.tower-opening').addEventListener('animationend', (event) => {
        if (event.target === event.currentTarget) event.currentTarget.hidden = true;
      });
    }
    if (reset && animate) playOpening(element);

    const actor = element.querySelector('[data-current="true"] .room-actor');
    if (cue === 'teleport' && animate) {
      element.querySelector('.tower-opening').hidden = true;
      actor.closest('.scene-room').classList.remove('is-arriving');
      roomActor.poseForExit(actor, run.step);
      actor.dataset.mode = 'departing';
    } else if (run.phase === 'decision') {
      actor.dataset.mode = 'present';
    } else {
      actor.dataset.mode = 'away';
    }

    element.querySelector('#tower-location').textContent = chapters[run.step].place;
    const status = element.querySelector('#tower-state');
    status.dataset.lit = String(run.phase === 'decision');
    status.textContent = run.phase === 'decision' ? 'Задание активно' : 'Решение принято';
    updateActivity(element);
  }

  function togglePause(element) {
    const paused = element.dataset.paused !== 'true';
    element.dataset.paused = String(paused);
    const control = element.querySelector('.tower-pause');
    control.setAttribute('aria-pressed', String(paused));
    control.querySelector('.pause-text').textContent = paused ? 'Продолжить' : 'Пауза';
    updateActivity(element);
  }

  function resumeVisible() {
    const element = document.getElementById('tower');
    if (element) updateActivity(element);
  }

  document.addEventListener('visibilitychange', resumeVisible);
  reducedMotion.addEventListener('change', resumeVisible);

  return { view, update, togglePause };
})();
