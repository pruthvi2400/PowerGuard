// Use the same local calendar as the dashboard. SQLite timestamps without offsets are UTC.
export function monthOf(value) {
  const date = new Date(/Z|[+-]\d\d:\d\d$/.test(value) ? value : value + 'Z');
  return date.getFullYear() * 12 + date.getMonth();
}

export function paise(value) {
  const [whole, fraction = ''] = String(value).split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

export function rupees(value) {
  return '₹' + (value / 100n).toLocaleString('en-IN') + '.' + String(value % 100n).padStart(2, '0');
}

function empty(month) {
  return {month, count: 0, restored: 0, timed: 0, minutes: 0,
    loss: 0n, estimates: 0, recovery: 0n, assessed: 0};
}

/** @param {import('./AccountDashboard').Report[]} reports */
export function monthly(reports, end, length) {
  const start = end - length + 1;
  const rows = Array.from({length}, (_, i) => empty(start + i));
  const total = empty(end);
  for (const report of reports) {
    const row = rows[monthOf(report.startTime) - start];
    if (!row) continue;
    for (const bucket of [row, total]) {
      bucket.count++;
      if (!report.restorationTime) continue;
      bucket.restored++;
      if (report.durationMinutes != null) {
        bucket.timed++;
        bucket.minutes += report.durationMinutes;
      }
      const loss = report.lossEstimate;
      if (!loss) continue;
      bucket.estimates++;
      bucket.loss += paise(loss.total);
      const policy = loss.insurance;
      if (policy?.status === 'estimated' && policy.recovery != null) {
        bucket.assessed++;
        bucket.recovery += paise(policy.recovery);
      }
    }
  }
  return {rows, total};
}
