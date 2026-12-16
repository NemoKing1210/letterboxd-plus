import { parsePersonPath } from '../../api/letterboxd-person.js';
import { PMP_SKIP, TRIGGER_SELECTOR } from './constants.js';

export function resolveTrigger(target) {
  if (!target || target.nodeType !== 1) return null;
  const el = /** @type {Element} */ (target);
  if (el.closest?.(PMP_SKIP)) return null;
  const trigger = el.closest?.(TRIGGER_SELECTOR);
  if (!trigger || trigger.closest?.(PMP_SKIP)) return null;
  const parsed = parsePersonPath(trigger.getAttribute('href') || '');
  if (!parsed) return null;
  const nameHint = String(
    trigger.dataset.lbpCastName ||
      trigger.dataset.lbpCrewName ||
      trigger.querySelector('strong')?.textContent ||
      parsed.slug,
  )
    .replace(/\s+/g, ' ')
    .trim();
  return {
    trigger,
    ...parsed,
    nameHint: nameHint || parsed.slug,
  };
}
