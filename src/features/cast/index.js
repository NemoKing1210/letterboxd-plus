import './cast.css';
import { getLetterboxdPersonPortrait } from '../../api/letterboxd-person.js';
import { t } from '../../i18n/index.js';

const CARD_CLASS = 'lbp-cast-card';
const ENHANCED_LIST_CLASS = 'lbp-cast-list--enhanced';
const EXPANDED_LIST_CLASS = 'lbp-cast-list--expanded';
const LESS_BUTTON_CLASS = 'lbp-cast-show-less';
const CAST_LIST_ID_PREFIX = 'lbp-cast-list-';
const PORTRAIT_ROOT_MARGIN = '240px 0px';
const VISIBLE_CAST_COUNT = 10;

const observedCards = new Set();
const castTriggers = new Map();
const castLists = new Map();
let castListId = 0;
let portraitObserver = null;

function loadPortrait(card) {
  if (card.dataset.lbpPortraitState !== 'idle') return;
  card.dataset.lbpPortraitState = 'loading';

  void getLetterboxdPersonPortrait(card.href).then((portraitUrl) => {
    if (!card.isConnected) return;
    const portrait = card.querySelector('.lbp-cast-card__portrait');
    if (!portrait || !portraitUrl) {
      card.dataset.lbpPortraitState = 'empty';
      return;
    }

    const image = document.createElement('img');
    image.alt = '';
    image.decoding = 'async';
    image.loading = 'lazy';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener(
      'load',
      () => {
        if (card.isConnected) card.dataset.lbpPortraitState = 'loaded';
      },
      { once: true },
    );
    image.addEventListener(
      'error',
      () => {
        image.remove();
        if (card.isConnected) card.dataset.lbpPortraitState = 'empty';
      },
      { once: true },
    );
    portrait.appendChild(image);
    image.src = portraitUrl;
  });
}

function getPortraitObserver() {
  if (portraitObserver) return portraitObserver;
  portraitObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        observedCards.delete(entry.target);
        loadPortrait(entry.target);
      }
    },
    { rootMargin: PORTRAIT_ROOT_MARGIN },
  );
  return portraitObserver;
}

function observeCard(card) {
  if (typeof IntersectionObserver !== 'function') {
    loadPortrait(card);
    return;
  }
  if (observedCards.has(card)) return;
  observedCards.add(card);
  getPortraitObserver().observe(card);
}

function actorPath(anchor) {
  try {
    const url = new URL(anchor.href, window.location.origin);
    return url.origin === window.location.origin &&
      url.pathname.startsWith('/actor/')
      ? url.pathname
      : '';
  } catch {
    return '';
  }
}

function enhanceCard(anchor) {
  if (anchor.classList.contains(CARD_CLASS) || !actorPath(anchor)) return;

  const name = anchor.textContent.trim();
  if (!name) return;

  const portrait = document.createElement('span');
  portrait.className = 'lbp-cast-card__portrait';
  portrait.setAttribute('aria-hidden', 'true');

  const copy = document.createElement('span');
  copy.className = 'lbp-cast-card__copy';
  const actorName = document.createElement('strong');
  actorName.textContent = name;
  copy.appendChild(actorName);

  const role = anchor.dataset.originalTitle?.trim();
  if (role) {
    const roleLabel = document.createElement('small');
    roleLabel.textContent = role;
    copy.appendChild(roleLabel);
  }

  anchor.dataset.lbpCastName = name;
  anchor.dataset.lbpPortraitState = 'idle';
  anchor.classList.add(CARD_CLASS);
  anchor.replaceChildren(portrait, copy);
  observeCard(anchor);
}

function getCastListState(list) {
  let state = castLists.get(list);
  if (!state) {
    state = { trigger: null, lessButton: null, onLessClick: null };
    castLists.set(list, state);
  }
  return state;
}

function ensureCastListId(list) {
  if (!list.id) list.id = `${CAST_LIST_ID_PREFIX}${++castListId}`;
  return list.id;
}

function setLessButtonVisible(state, visible) {
  if (!state.lessButton) return;
  state.lessButton.hidden = !visible;
  state.lessButton.setAttribute('aria-expanded', String(visible));
}

function ensureLessButton(list, state) {
  if (state.lessButton?.isConnected) {
    state.lessButton.textContent = t('showLessCast');
    return state.lessButton;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = `text-slug ${LESS_BUTTON_CLASS}`;
  button.textContent = t('showLessCast');
  button.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', ensureCastListId(list));

  const onLessClick = () => collapseCast(list, state);
  button.addEventListener('click', onLessClick);
  list.insertAdjacentElement('afterend', button);

  state.lessButton = button;
  state.onLessClick = onLessClick;
  return button;
}

function expandCast(list, trigger, state) {
  list.classList.add(EXPANDED_LIST_CLASS);
  trigger.setAttribute('aria-expanded', 'true');
  trigger.hidden = true;
  setLessButtonVisible(state, true);
}

function collapseCast(list, state) {
  const { trigger } = state;
  if (!trigger) return;

  const listTop = list.getBoundingClientRect().top;
  list.classList.remove(EXPANDED_LIST_CLASS);
  trigger.hidden = false;
  trigger.setAttribute('aria-expanded', 'false');
  setLessButtonVisible(state, false);

  trigger.focus({ preventScroll: true });
  if (listTop < 0) {
    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    )?.matches;
    trigger.scrollIntoView({
      block: 'center',
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }
}

function setupCastTrigger(list, cards) {
  for (const [index, card] of cards.entries()) {
    card.classList.toggle('lbp-cast-card--extra', index >= VISIBLE_CAST_COUNT);
  }

  const state = getCastListState(list);
  if (cards.length <= VISIBLE_CAST_COUNT) {
    state.trigger = null;
    setLessButtonVisible(state, false);
    return;
  }

  let trigger = list.querySelector(
    '.lbp-cast-show-all, #has-cast-overflow',
  );
  const isCreated = !trigger;
  if (!trigger) {
    trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'text-slug lbp-cast-show-all';
    trigger.textContent = t('showAllCast');
    const overflow = list.querySelector('#cast-overflow');
    list.insertBefore(trigger, overflow || null);
  } else {
    trigger.classList.add('lbp-cast-show-all');
  }

  state.trigger = trigger;
  ensureLessButton(list, state);
  setLessButtonVisible(state, list.classList.contains(EXPANDED_LIST_CLASS));

  if (castTriggers.has(trigger)) {
    const triggerState = castTriggers.get(trigger);
    if (triggerState?.isCreated) trigger.textContent = t('showAllCast');
    return;
  }

  const original = {
    ariaExpanded: trigger.getAttribute('aria-expanded'),
    hidden: trigger.hidden,
    role: trigger.getAttribute('role'),
    tabIndex: trigger.getAttribute('tabindex'),
  };
  trigger.setAttribute('aria-expanded', 'false');
  if (trigger.tagName === 'A') {
    trigger.setAttribute('role', 'button');
    trigger.tabIndex = 0;
  }

  const onClick = (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    expandCast(list, trigger, state);
  };
  const onKeydown = (event) => {
    if (trigger.tagName !== 'A' || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    expandCast(list, trigger, state);
  };
  trigger.addEventListener('click', onClick, true);
  trigger.addEventListener('keydown', onKeydown, true);
  castTriggers.set(trigger, {
    isCreated,
    onClick,
    onKeydown,
    original,
  });
}

function restoreAttribute(element, name, value) {
  if (value == null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}

function restoreCastTrigger(trigger, state) {
  trigger.removeEventListener('click', state.onClick, true);
  trigger.removeEventListener('keydown', state.onKeydown, true);
  if (state.isCreated) {
    trigger.remove();
    return;
  }

  trigger.classList.remove('lbp-cast-show-all');
  trigger.hidden = state.original.hidden;
  restoreAttribute(trigger, 'aria-expanded', state.original.ariaExpanded);
  restoreAttribute(trigger, 'role', state.original.role);
  restoreAttribute(trigger, 'tabindex', state.original.tabIndex);
}

function restoreCard(card) {
  portraitObserver?.unobserve(card);
  observedCards.delete(card);
  const name = card.dataset.lbpCastName || card.textContent.trim();
  card.classList.remove(CARD_CLASS, 'lbp-cast-card--extra');
  delete card.dataset.lbpCastName;
  delete card.dataset.lbpPortraitState;
  card.replaceChildren(document.createTextNode(name));
}

function removeLessButton(state) {
  if (!state.lessButton) return;
  if (state.onLessClick) {
    state.lessButton.removeEventListener('click', state.onLessClick);
  }
  state.lessButton.remove();
  state.lessButton = null;
  state.onLessClick = null;
}

function cleanupDetachedObservers() {
  for (const card of observedCards) {
    if (!card.isConnected) {
      portraitObserver?.unobserve(card);
      observedCards.delete(card);
    }
  }
  for (const [trigger, state] of castTriggers) {
    if (!trigger.isConnected) {
      trigger.removeEventListener('click', state.onClick, true);
      trigger.removeEventListener('keydown', state.onKeydown, true);
      castTriggers.delete(trigger);
    }
  }
  for (const [list, state] of castLists) {
    if (!list.isConnected) {
      removeLessButton(state);
      castLists.delete(list);
    }
  }
}

function disableEnhancedCast() {
  for (const card of document.querySelectorAll(`.${CARD_CLASS}`)) {
    restoreCard(card);
  }
  for (const list of document.querySelectorAll(`.${ENHANCED_LIST_CLASS}`)) {
    list.classList.remove(ENHANCED_LIST_CLASS, EXPANDED_LIST_CLASS);
    if (list.id.startsWith(CAST_LIST_ID_PREFIX)) list.removeAttribute('id');
  }
  for (const state of castLists.values()) {
    removeLessButton(state);
  }
  castLists.clear();
  for (const [trigger, state] of castTriggers) {
    restoreCastTrigger(trigger, state);
  }
  castTriggers.clear();
}

export function ensureEnhancedCast(settings) {
  cleanupDetachedObservers();
  if (!settings.enhanceCast) {
    disableEnhancedCast();
    return;
  }

  for (const list of document.querySelectorAll('.cast-list.text-sluglist')) {
    list.classList.add(ENHANCED_LIST_CLASS);
    for (const anchor of list.querySelectorAll('a.text-slug[href]')) {
      enhanceCard(anchor);
    }
    setupCastTrigger(list, [...list.querySelectorAll(`.${CARD_CLASS}`)]);
  }
}
