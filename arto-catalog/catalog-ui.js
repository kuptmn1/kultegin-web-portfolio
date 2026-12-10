const form = document.querySelector('#request-form');
const result = document.querySelector('#request-result');
const draft = document.querySelector('#request-draft');
const copyStatus = document.querySelector('#copy-status');
const selectedList = document.querySelector('#selected-products');
const selectedEmpty = document.querySelector('#selected-empty');
const requestLinkLabel = document.querySelector('.request-link-label');
const filterBar = document.querySelector('#brand-filters');
const search = document.querySelector('#catalog-search');
const catalog = document.querySelector('#catalog-groups');
const status = document.querySelector('#catalog-status');
const template = document.querySelector('#product-template');
const modelTemplate = document.querySelector('#card-model-template');
const selection = new Map();
const addButtons = new Map();
const modelStates = new WeakMap();
const hoverMotion = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
const plural = new Intl.PluralRules('ru');

const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const productLabel = product => [product.name, product.size].filter(Boolean).join(' · ');
const fullLabel = product => `${product.brandName} - ${productLabel(product)}`;

function syncSpin(stage, state) {
  if (!state.viewer) return;
  const shouldSpin = stage.dataset.modelState === 'ready' && hoverMotion.matches && state.hovered && !state.paused;
  state.viewer.toggleAttribute('auto-rotate', Boolean(shouldSpin));
}

function pauseSpin(stage, state) {
  state.paused = true;
  syncSpin(stage, state);
}

function mountModel(stage, state) {
  const viewer = modelTemplate.content.firstElementChild.cloneNode(true);
  const { model3d } = state.product;
  viewer.setAttribute('alt', `3D-модель упаковки: ${fullLabel(state.product)}`);
  viewer.setAttribute('camera-orbit', state.orbit || model3d.orbit);
  if (state.fieldOfView) viewer.setAttribute('field-of-view', state.fieldOfView);
  viewer.addEventListener('load', () => {
    if (state.viewer !== viewer) return;
    if (state.turntable !== undefined) viewer.resetTurntableRotation(state.turntable);
    viewer.jumpCameraToGoal();
    stage.dataset.modelState = 'ready';
    syncSpin(stage, state);
  }, { once: true });
  viewer.addEventListener('error', () => {
    if (state.viewer !== viewer) return;
    stage.dataset.modelState = 'fallback';
    stage.querySelector('img').src = model3d.reference || state.product.image;
  });
  viewer.addEventListener('camera-change', event => {
    if (event.detail.source === 'user-interaction') pauseSpin(stage, state);
  });
  state.viewer = viewer;
  stage.dataset.modelState = 'loading';
  viewer.setAttribute('src', model3d.src);
  stage.append(viewer);
}

function unmountModel(stage, state) {
  const viewer = state.viewer;
  if (stage.dataset.modelState === 'ready') {
    const { theta, phi, radius } = viewer.getCameraOrbit();
    state.orbit = `${theta}rad ${phi}rad ${radius}m`;
    state.fieldOfView = `${viewer.getFieldOfView()}deg`;
    state.turntable = viewer.turntableRotation;
  }
  state.viewer = null;
  delete stage.dataset.modelState;
  viewer.remove();
}

const visibleModels = new IntersectionObserver(entries => {
  for (const { target: stage, isIntersecting } of entries) {
    const state = modelStates.get(stage);
    if (isIntersecting && !state.viewer) mountModel(stage, state);
    if (!isIntersecting && state.viewer) unmountModel(stage, state);
  }
}, { rootMargin: '160px 0px' });

hoverMotion.addEventListener('change', () => {
  for (const stage of catalog.querySelectorAll('.card-image[data-model-state="ready"]')) {
    syncSpin(stage, modelStates.get(stage));
  }
});

// Keep wheel scrolling over the grid. Ctrl+wheel and pinch still zoom the model.
catalog.addEventListener('wheel', event => {
  if (!event.ctrlKey && event.target.closest('model-viewer')) event.stopPropagation();
}, { capture: true, passive: true });

function updateSelection(product) {
  if (selection.has(product.id)) selection.delete(product.id);
  else selection.set(product.id, product);

  const button = addButtons.get(product.id);
  const added = selection.has(product.id);
  button.setAttribute('aria-pressed', String(added));
  button.firstElementChild.textContent = added ? 'Добавлено' : 'В запрос';
  button.lastElementChild.textContent = added ? '✓' : '+';
  button.setAttribute('aria-label', `${added ? 'Добавлено' : 'В запрос'} - ${productLabel(product)}`);
  selectedEmpty.hidden = selection.size > 0;
  requestLinkLabel.textContent = selection.size ? `К запросу (${selection.size})` : 'К запросу';
  result.hidden = true;

  selectedList.replaceChildren(...[...selection.values()].map(item => {
    const row = document.createElement('li');
    row.textContent = fullLabel(item);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Убрать ${item.name}`);
    remove.addEventListener('click', () => {
      updateSelection(item);
      const next = selectedList.querySelector('button') ?? selectedEmpty.querySelector('a');
      next.focus();
    });
    row.append(remove);
    return row;
  }));
}

function makeCard(product) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.productId = product.id;
  const stage = card.querySelector('.card-image');
  const image = stage.querySelector('img');
  image.src = product.model3d.poster || product.image;
  image.alt = `${product.brandName} - ${productLabel(product)}`;
  card.querySelector('h4').textContent = product.name;
  const detail = card.querySelector('.card-note');
  detail.textContent = [product.size, product.description].filter(Boolean).join(' · ');
  detail.hidden = !detail.textContent;
  const state = { product };
  modelStates.set(stage, state);
  stage.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    state.hovered = true;
    state.paused = event.buttons !== 0;
    syncSpin(stage, state);
  });
  stage.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    state.hovered = false;
    syncSpin(stage, state);
  });
  stage.addEventListener('pointerdown', () => pauseSpin(stage, state));
  visibleModels.observe(stage);

  const add = card.querySelector('.add-product');
  add.setAttribute('aria-label', `В запрос - ${productLabel(product)}`);
  add.addEventListener('click', () => updateSelection(product));
  addButtons.set(product.id, add);
  return card;
}

function initCatalog({ brands, products }) {
  document.querySelector('#hero-product-count').textContent = products.length;
  document.querySelector('#hero-brand-count').textContent = brands.length;
  let activeBrand = 'all';
  const groups = brands.map(brand => {
    const section = document.createElement('section');
    section.className = 'brand-group';
    section.dataset.brand = brand.id;
    const heading = document.createElement('h3');
    heading.id = `brand-${brand.id}`;
    heading.textContent = brand.name;
    section.setAttribute('aria-labelledby', heading.id);
    const grid = document.createElement('div');
    grid.className = 'catalog';
    const entries = products.filter(product => product.brand === brand.id).map(entry => {
      const product = { ...entry, brandName: brand.name };
      const card = makeCard(product);
      grid.append(card);
      return { card, keywords: normalize([brand.name, brand.search, entry.name, entry.size, entry.description].filter(Boolean).join(' ')) };
    });
    section.append(heading, grid);
    catalog.append(section);
    return { brand, section, entries };
  });

  const brandCounts = groups.map(({ brand, entries }) => ({ ...brand, count: entries.length }));
  const filters = [{ id: 'all', name: 'Все бренды', count: products.length }, ...brandCounts].map(brand => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.filter = brand.id;
    const count = document.createElement('span');
    count.className = 'filter-count';
    count.textContent = brand.count;
    count.setAttribute('aria-hidden', 'true');
    button.append(brand.name, count);
    button.addEventListener('click', () => {
      activeBrand = brand.id;
      applyFilters();
    });
    filterBar.append(button);
    return button;
  });

  function applyFilters() {
    const words = normalize(search.value).split(' ').filter(Boolean);
    let total = 0;
    for (const group of groups) {
      let visible = 0;
      for (const { card, keywords } of group.entries) {
        card.hidden = !words.every(word => keywords.includes(word));
        if (!card.hidden) visible += 1;
      }
      group.section.hidden = !visible || (activeBrand !== 'all' && activeBrand !== group.brand.id);
      if (!group.section.hidden) total += visible;
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === activeBrand));
    const word = { one: 'товар', few: 'товара', many: 'товаров' }[plural.select(total)];
    status.textContent = total ? `${total} ${word}` : 'Ничего не найдено';
  }

  search.addEventListener('input', applyFilters);
  applyFilters();
}

form.addEventListener('input', () => { result.hidden = true; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const products = [...selection.values()];
  const interest = products.length ? ['Интересуют позиции:', ...products.map(item => `- ${fullLabel(item)}`)] : ['Интересует ассортимент для розницы.'];
  draft.value = [
    'Здравствуйте! Хотим обсудить поставку продукции.',
    `${data.get('company').trim()}, ${data.get('city').trim()}`,
    `Формат: ${data.get('type')}`,
    ...interest,
    'Подскажите, пожалуйста, условия и порядок заказа.'
  ].join('\n');
  copyStatus.textContent = '';
  result.hidden = false;
  draft.focus();
});

document.querySelector('#copy-request').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    copyStatus.textContent = 'Запрос скопирован';
  } catch {
    draft.select();
    copyStatus.textContent = 'Текст выделен для копирования';
  }
});

fetch('catalog.json').then(response => {
  if (!response.ok) throw new Error('Catalog could not be loaded');
  return response.json();
}).then(initCatalog).catch(() => {
  status.textContent = 'Каталог не загрузился. Обновите страницу';
});
