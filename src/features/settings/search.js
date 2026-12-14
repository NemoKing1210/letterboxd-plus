import { t } from '../../i18n/index.js';
import { TABS } from './tabs.js';

export function tokenize(text) {
  return String(text ?? '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

export function matches(text, tokens) {
  const haystack = String(text ?? '').toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

function clean(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}

function addEntry(index, entry) {
  const label = clean(entry.label);
  if (!label) return;
  index.push({
    ...entry,
    label,
    hint: clean(entry.hint),
    crumb: clean(entry.crumb),
    text: [entry.tabTitle, entry.crumb, label, entry.hint]
      .filter(Boolean)
      .join(' '),
  });
}

/**
 * Build a searchable index from the rendered panels so labels, hints and
 * locales always match what the user sees.
 */
export function buildIndex(root) {
  const index = [];
  for (const panel of root.querySelectorAll('[data-panel]')) {
    const tabId = panel.dataset.panel;
    const tab = TABS.find((candidate) => candidate.id === tabId);
    const tabTitle = tab ? t(tab.titleKey) : tabId;
    addEntry(index, {
      kind: 'tab',
      id: `tab:${tabId}`,
      tabId,
      target: null,
      tabTitle,
      crumb: '',
      label: tabTitle,
      hint: '',
    });

    let sectionTitle = '';
    let groupTitle = '';
    const nodes = panel.querySelectorAll(
      '.lbp-settings__kicker, .lbp-settings-group__head h3, .lbp-setting-row, .lbp-field, .lbp-cache-entity',
    );
    for (const node of nodes) {
      if (node.classList.contains('lbp-settings__kicker')) {
        sectionTitle = clean(node.textContent);
        groupTitle = '';
        continue;
      }
      if (node.matches('.lbp-settings-group__head h3')) {
        groupTitle = clean(node.textContent);
        continue;
      }
      if (node.matches('.lbp-cache-entity')) {
        const label = node.querySelector('.lbp-cache-entity__copy strong')?.textContent;
        const hint = node.querySelector('.lbp-cache-entity__copy p')?.textContent;
        addEntry(index, {
          kind: 'control',
          id: `cache:${node.dataset.cacheEntity}`,
          tabId,
          target: node,
          tabTitle,
          crumb: [sectionTitle, groupTitle].filter(Boolean).join(' › '),
          label,
          hint,
        });
        continue;
      }

      const isField = node.matches('.lbp-field');
      const label = isField
        ? node.querySelector(':scope > span:first-child')?.textContent
        : node.querySelector('.lbp-setting-row__copy strong, strong')?.textContent;
      const hint = isField
        ? node.querySelector(':scope > small')?.textContent
        : node.querySelector('.lbp-setting-row__copy small, small')?.textContent;
      const key = node.dataset.settingRow || '';
      addEntry(index, {
        kind: 'control',
        id: `${tabId}:${key || label}`,
        tabId,
        target: node,
        tabTitle,
        crumb: [sectionTitle, groupTitle].filter(Boolean).join(' › '),
        label,
        hint,
      });
    }
  }
  return index;
}

function score(entry, tokens) {
  const label = entry.label.toLowerCase();
  let value = 0;
  if (label === tokens.join(' ')) value += 4;
  if (label.startsWith(tokens[0])) value += 2;
  if (tokens.every((token) => label.includes(token))) value += 1;
  if (entry.kind === 'control') value += 0.5;
  return value;
}

export function searchIndex(index, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  return index
    .filter((entry) => matches(entry.text, tokens))
    .sort((a, b) => score(b, tokens) - score(a, tokens));
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlight(text, tokens) {
  const fragment = document.createDocumentFragment();
  if (!tokens.length) {
    fragment.append(document.createTextNode(text));
    return fragment;
  }
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'ig');
  let last = 0;
  for (const match of String(text).matchAll(pattern)) {
    if (match.index > last) {
      fragment.append(document.createTextNode(text.slice(last, match.index)));
    }
    const mark = document.createElement('mark');
    mark.textContent = match[0];
    fragment.append(mark);
    last = match.index + match[0].length;
  }
  if (last < text.length) fragment.append(document.createTextNode(text.slice(last)));
  return fragment;
}
