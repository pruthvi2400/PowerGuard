// MERC Supply Code 2021, Annexure II, item 2. Values in hours.
export const faults = {
  fuse: {label: 'Individual premises fuse only', urban: 3, rural: 18},
  line: {label: 'Overhead line (400 V, 11, 22 or 33 kV)', urban: 4, rural: 24},
  cable: {label: 'Underground cable or bus riser', urban: 8, rural: 48},
  transformer: {label: 'Distribution transformer or associated switchgear', urban: 18, rural: 48},
  meter: {label: 'Burnt meter', urban: 18, rural: 48},
};

const hour = 3600000;

export function screenDelay(elapsedMs, area, fault, tariff, billing, monthly, fixed, credited) {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || !Object.hasOwn(faults, fault)
      || !['urban', 'rural'].includes(area)) return null;
  const limit = faults[fault][area];
  const hours = Math.max(0, Math.ceil(elapsedMs / hour - limit));
  if (!hours) return {limit, hours: 0};
  const result = {limit, hours};
  if (!['residential', 'lt', 'ht', 'hp'].includes(tariff)
      || !['current', 'late'].includes(billing)
      || monthly !== 'standard' || elapsedMs > (area === 'urban' ? 36 : 96) * hour
      || ![fixed, credited].every(v => /^\d{1,10}(\.\d{1,2})?$/.test(v))) return result;
  const rate = tariff === 'ht' ? 100 : 50;
  const base = Math.min(hours, 10) * rate * (billing === 'late' ? 0.5 : 1);
  const multiplier = tariff === 'residential' ? 2 : tariff === 'hp' ? 0.25 : 1;
  const cap = Math.floor(Math.round(Number(fixed) * 100) * multiplier);
  const remaining = Math.max(0, cap - Math.round(Number(credited) * 100));
  return {...result, rate, base, amount: Math.min(base * 100, remaining) / 100};
}
