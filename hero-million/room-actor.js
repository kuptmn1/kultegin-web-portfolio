'use strict';

const roomActor = (() => {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const still = (clip, at, time, extra = {}) => ({ clip, from: at, to: at, time, ...extra });
  const move = (clip, from, to, time, extra = {}) => ({ clip, from, to, time, ...extra });
  const chair = { layer: 'chair', depth: 1, weight: .7 };
  const bed = { layer: 'bed', depth: 1, weight: 1 };
  const table = { layer: 'table', depth: 1, weight: .18 };
  const reverse = { reverse: true };
  const dorm = {
    entry: [170, 345], chairFloor: [248, 334], chairSeat: [249, 322],
    bedFloor: [551, 347], bedSeat: [567, 300], mattress: [594, 254]
  };
  const workshop = { entry: [189, 325], photos: [239, 323], aisle: [478, 331], bench: [419, 312] };
  const rooms = [
    [
      still('stand', dorm.entry, 440),
      move('walk', dorm.entry, dorm.chairFloor, 1250),
      move('sit', dorm.chairFloor, dorm.chairSeat, 610, { ...chair, depthFrom: 0 }),
      still('type', dorm.chairSeat, 2450, { ...chair, loop: 530 }),
      still('book', dorm.chairSeat, 560, chair),
      still('read', dorm.chairSeat, 3150, { ...chair, loop: 1640 }),
      still('book', dorm.chairSeat, 560, { ...chair, ...reverse }),
      move('sit', dorm.chairSeat, dorm.chairFloor, 590, { ...chair, ...reverse, depth: 0, depthFrom: 1 }),
      move('walk', dorm.chairFloor, dorm.bedFloor, 2950),
      move('sit', dorm.bedFloor, dorm.bedSeat, 640, { ...bed, depthFrom: 0 }),
      move('lie', dorm.bedSeat, dorm.mattress, 800, bed),
      still('rest', dorm.mattress, 2950, { ...bed, loop: 2200 }),
      move('lie', dorm.mattress, dorm.bedSeat, 800, { ...bed, ...reverse }),
      move('sit', dorm.bedSeat, dorm.bedFloor, 640, { ...bed, ...reverse, depth: 0, depthFrom: 1 }),
      move('walk', dorm.bedFloor, dorm.entry, 3380, { turn: true }),
      still('stand', dorm.entry, 500, { turn: true })
    ],
    [
      still('stand', workshop.entry, 420),
      move('walk', workshop.entry, workshop.photos, 1010),
      still('photos', workshop.photos, 590),
      still('photos', workshop.photos, 2650, { stillFrame: 10, look: true }),
      still('photos', workshop.photos, 550, reverse),
      move('walk', workshop.photos, workshop.aisle, 2370),
      move('walk', workshop.aisle, workshop.bench, 1070, { ...table, depthFrom: 0, turn: true }),
      still('photos', workshop.bench, 560, { ...table, direction: 1, turn: true }),
      still('work', workshop.bench, 700, table),
      still('work', workshop.bench, 3100, { ...table, stillFrame: 10, cut: true }),
      still('work', workshop.bench, 600, { ...table, ...reverse }),
      still('photos', workshop.bench, 520, { ...table, ...reverse }),
      move('walk', workshop.bench, workshop.aisle, 1000, { layer: 'table', depthFrom: 1, depth: 0 }),
      move('walk', workshop.aisle, workshop.entry, 2850, { turn: true }),
      still('stand', workshop.entry, 420, { turn: true })
    ]
  ];
  const lastFrame = { stand: 0, sit: 12, book: 10, lie: 14, photos: 10, work: 10 };
  let playing;
  let frameRequest;

  function view() {
    const particles = Array.from({ length: 26 }, (_, i) => {
      const angle = i * 2.39996;
      const distance = 40 + (i * 19) % 88;
      const x = Math.round(Math.cos(angle) * distance);
      const y = Math.round(Math.sin(angle) * distance) + 28;
      return `<i style="--spark-x:${x};--spark-y:${y};--spark-delay:${(i % 7) * 16}ms;--spark-size:${2 + i % 4}px"></i>`;
    }).join('');
    return `<div class="room-actor" data-actor="stand">
      <canvas class="actor-body" width="800" height="388"></canvas>
      <div class="actor-flash"></div><div class="actor-sparks">${particles}</div>
    </div>`;
  }

  const clamp = (value) => Math.max(0, Math.min(1, value));
  const mix = (from, to, t) => from + (to - from) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  function sample(sequence, total, elapsed) {
    let time = elapsed % total;
    let beat = sequence[0];
    for (const action of sequence) {
      beat = action;
      if (time < action.time) break;
      time -= action.time;
    }
    const progress = time / beat.time;
    const walking = beat.clip === 'walk';
    const movement = ease(progress);
    const distance = Math.hypot(beat.to[0] - beat.from[0], beat.to[1] - beat.from[1]);
    const stride = Math.sin(movement * distance / 86 * Math.PI * 2);
    const direction = beat.direction ?? (beat.to[0] < beat.from[0] && walking ? -1 : 1);
    const turn = beat.turn ? mix(-direction, direction, ease(clamp(progress * 5))) : direction;
    const face = (turn < 0 ? -1 : 1) * Math.max(.43, Math.abs(turn));
    const walkBlend = walking ? ease(Math.min(clamp(progress * 8), clamp((1 - progress) * 8))) : 1;
    let frame = (beat.reverse ? 1 - movement : movement) * (lastFrame[beat.clip] ?? 0);
    if (walking) frame = movement * distance / 86 * 16;
    if (beat.loop) frame = (time % beat.loop) * 12 / beat.loop;
    if (beat.stillFrame !== undefined) frame = beat.stillFrame;
    const depth = beat.depth ?? 0;
    return {
      clip: beat.clip, frame, walkBlend, stride: walking ? stride * walkBlend : 0,
      x: mix(beat.from[0], beat.to[0], movement), y: mix(beat.from[1], beat.to[1], movement), facing: face,
      weight: beat.weight ?? 0, layer: beat.layer, depth: mix(beat.depthFrom ?? depth, depth, movement),
      bob: walking ? -Math.abs(stride) * 2.9 * walkBlend : Math.sin(time / 630) * .72,
      lean: walking ? stride * .016 * walkBlend : beat.cut ? Math.sin(time / 260) * .026 : beat.look ? Math.sin(time / 710) * .019 : 0
    };
  }

  function draw(state) {
    const pose = sample(state.sequence, state.duration, state.elapsed);
    state.actor.dataset.actor = pose.clip;
    state.actor.style.setProperty('--actor-x', `${pose.x / 8}%`);
    state.actor.style.setProperty('--actor-y', `${pose.y / 3.88}%`);
    state.actor.style.setProperty('--spark-origin', `${(pose.y - 66 + pose.weight * 35) / 3.88}%`);
    state.painter.draw(pose);
  }

  function tick(time) {
    frameRequest = undefined;
    if (!playing?.actor.isConnected || document.hidden) return;
    playing.elapsed += Math.max(0, Math.min(time - playing.last, 64));
    playing.last = time;
    draw(playing);
    frameRequest = requestAnimationFrame(tick);
  }

  function pause() {
    if (frameRequest !== undefined) cancelAnimationFrame(frameRequest);
    frameRequest = undefined;
  }

  function prepare(actor, hero, room) {
    if (playing?.actor === actor && playing.hero === hero) return;
    pause();
    const sequence = rooms[room];
    const painter = scenePainter.setup(actor.querySelector('canvas'), hero, room);
    const state = { actor, hero, sequence, painter, duration: sequence.reduce((total, beat) => total + beat.time, 0), elapsed: 0 };
    playing = state;
    draw(state);
    for (const image of Object.values(scenePainter.skin(hero))) {
      if (!image.complete) image.addEventListener('load', () => { if (playing === state && actor.isConnected) draw(state); }, { once: true });
    }
  }

  function play(actor, hero, room) {
    prepare(actor, hero, room);
    if (frameRequest === undefined && !document.hidden && !motionPreference.matches) {
      playing.last = performance.now();
      frameRequest = requestAnimationFrame(tick);
    }
  }

  function stop() {
    pause();
    playing = undefined;
  }

  function poseForExit(actor, room) {
    prepare(actor, actor.closest('.tower').dataset.hero, room);
    pause();
  }

  return { view, play, pause, stop, poseForExit };
})();
