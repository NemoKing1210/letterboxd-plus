const DEFAULT_SETTINGS_FALLBACK = {
  showPersonMiniProfile: true,
  fmpOpenMode: 'hover',
  pmpShowBio: true,
  pmpShowProgress: true,
  pmpShowRecent: true,
  pmpShowBest: true,
  cacheHours: 24,
  cachePersonMiniProfile: true,
};

export const state = {
  settingsRef: null,
  bound: false,
  openTimer: 0,
  closeTimer: 0,
  leaveTimer: 0,
  leaveHandler: null,
  activeTrigger: null,
  activePath: '',
  popoverEl: null,
  fetchSeq: 0,
  personFetches: new Map(),
  openedByKeyboard: false,
  suppressFocusOpenFor: null,
  repainting: false,
  pointerDownInsidePopover: false,
};

export function currentSettings() {
  return state.settingsRef || DEFAULT_SETTINGS_FALLBACK;
}

export function setSettingsRef(settings) {
  state.settingsRef = settings || currentSettings();
}
