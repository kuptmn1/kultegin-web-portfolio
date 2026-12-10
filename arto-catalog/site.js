const products = {
  cookie: {
    label: 'ПЕЧЕНЬЕ АРТО',
    name: 'Овсяное печенье АРТО с изюмом',
    alt: 'Пачка овсяного печенья АРТО с изюмом',
    model: 'assets/models/arto-21-169.glb',
    poster: 'assets/cookie.png',
    front: '0deg 90deg 76%',
    angle: '18deg 77deg 76%',
    back: '180deg 90deg 76%',
    min: 'auto 35deg 60%',
    max: 'auto 140deg 130%'
  },
  chocolate: {
    label: 'BUCHERON CHAMPAGNE',
    name: 'BUCHERON Champagne',
    alt: 'Металлическая упаковка шоколада BUCHERON Champagne',
    model: 'assets/bucheron.glb',
    poster: 'assets/bucheron.png',
    front: '0deg 90deg 100%',
    angle: '28deg 81deg 100%',
    back: '180deg 90deg 100%',
    min: 'auto 30deg 55%',
    max: 'auto 140deg 135%'
  }
};

const stage = document.querySelector('.stage');
const viewer = document.querySelector('#viewer');
const poster = document.querySelector('#poster');
const stageType = document.querySelector('#stage-type');
const modelStatus = document.querySelector('#model-status');
const motionToggle = document.querySelector('#motion-toggle');
const tabs = [...document.querySelectorAll('[data-product-select]')];
const angles = [...document.querySelectorAll('[data-angle]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 'cookie';
let ready = false;
let motionEnabled = !reducedMotion.matches;

function stopMotion() {
  viewer.removeAttribute('auto-rotate');
}

function startMotion() {
  stopMotion();
  motionToggle.setAttribute('aria-pressed', String(ready && motionEnabled));
  motionToggle.firstElementChild.textContent = motionEnabled ? 'Ⅱ' : '▶';
  if (!ready || !motionEnabled || document.hidden) return;
  viewer.setAttribute('auto-rotate', '');
  viewer.setAttribute('auto-rotate-delay', '700');
  viewer.setAttribute('rotation-per-second', '12deg');
}

function setAngle(activeAngle) {
  angles.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.angle === activeAngle)));
}

function takeControl() {
  motionEnabled = false;
  startMotion();
  setAngle(null);
}

function showAvailability(isReady, text) {
  ready = isReady;
  stage.classList.toggle('is-ready', isReady);
  modelStatus.textContent = text;
  motionToggle.disabled = !isReady;
  angles.forEach(button => { button.disabled = !isReady; });
}

function selectProduct(key) {
  if (key === selected) return;
  stopMotion();
  selected = key;
  const product = products[key];
  showAvailability(false, 'Загружаем модель');
  stage.dataset.product = key;
  stageType.textContent = product.label;
  poster.alt = product.alt;
  poster.src = product.poster;
  viewer.setAttribute('alt', `3D-модель: ${product.alt}`);
  viewer.setAttribute('min-camera-orbit', product.min);
  viewer.setAttribute('max-camera-orbit', product.max);
  viewer.setAttribute('camera-orbit', product.angle);
  viewer.setAttribute('src', product.model);
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.productSelect === key)));
  angles.find(button => button.dataset.angle === 'back').hidden = !product.back;
  setAngle('angle');
}

viewer.addEventListener('load', () => {
  if (viewer.getAttribute('src') !== products[selected].model) return;
  viewer.jumpCameraToGoal();
  showAvailability(true, '↔ Перетащите, чтобы повернуть');
  startMotion();
});
viewer.addEventListener('error', () => {
  showAvailability(false, 'Изображение упаковки · 3D сейчас недоступно');
  startMotion();
});
for (const event of ['pointerdown', 'keydown', 'wheel']) {
  viewer.addEventListener(event, takeControl, { passive: true });
}
document.addEventListener('visibilitychange', startMotion);
reducedMotion.addEventListener('change', () => {
  motionEnabled = !reducedMotion.matches;
  startMotion();
});
motionToggle.addEventListener('click', () => {
  motionEnabled = !motionEnabled;
  startMotion();
  if (motionEnabled) setAngle(null);
});

angles.forEach(button => button.addEventListener('click', () => {
  takeControl();
  const angle = button.dataset.angle;
  viewer.resetTurntableRotation(0);
  viewer.cameraOrbit = products[selected][angle];
  if (reducedMotion.matches) viewer.jumpCameraToGoal();
  setAngle(angle);
}));

tabs.forEach(tab => tab.addEventListener('click', () => selectProduct(tab.dataset.productSelect)));
