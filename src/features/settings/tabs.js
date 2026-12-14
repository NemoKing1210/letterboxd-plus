export const TABS = Object.freeze([
  { id: 'general', titleKey: 'tabGeneral', icon: 'sliders' },
  { id: 'film', titleKey: 'tabFilm', icon: 'film' },
  { id: 'user-card', titleKey: 'tabUserCard', icon: 'user' },
  { id: 'translate', titleKey: 'tabTranslate', icon: 'translate' },
  { id: 'cache', titleKey: 'tabCache', icon: 'database' },
  { id: 'about', titleKey: 'tabAbout', icon: 'info' },
]);

export const TAB_IDS = Object.freeze(TABS.map((tab) => tab.id));

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
