/**
 * Timezone + date-formatting helpers, fixed to Asia/Bangkok + th-TH everywhere
 * (PLAN.md §1.5 / §9 Q9). The iOS app used `Calendar.current` / `Locale.current`
 * (whatever the phone was set to); on the web there is no reliable "device
 * timezone" to lean on the same way (a server, or a browser with any TZ, could
 * run this code), so every date computation in this app is pinned to Bangkok
 * time explicitly. `budgetPeriod.ts` must only use the two functions below to
 * pull y/m/d apart or put a date back together — never a raw `Date.getMonth()`
 * etc, which would use the *runtime's* local timezone instead.
 */

const BANGKOK_TZ = 'Asia/Bangkok';
const BANGKOK_UTC_OFFSET_HOURS = 7; // fixed; Thailand has not observed DST since 1920

export interface BangkokParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number;
}

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: BANGKOK_TZ,
  hourCycle: 'h23', // avoids the well-known Intl quirk where h23-less config can emit "24" for midnight
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

/** Splits `d` into y/m/d/h/min *as observed in Bangkok*, regardless of runtime TZ. */
export function bangkokParts(d: Date): BangkokParts {
  const parts = partsFormatter.formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes): number => {
    const found = parts.find((p) => p.type === type);
    if (!found) throw new Error(`Intl.DateTimeFormat did not return a "${type}" part`);
    return Number(found.value);
  };
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
  };
}

/**
 * Builds the Date instance whose Bangkok-local wall-clock time is y/m/d h:min.
 * Bangkok is a fixed UTC+7 with no DST, so this is a plain arithmetic shift —
 * no timezone database lookup needed (unlike most timezones).
 */
export function bangkokDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
): Date {
  return new Date(Date.UTC(year, month - 1, day, hour - BANGKOK_UTC_OFFSET_HOURS, minute, 0));
}

/** Whole-day index (days since epoch) for a Bangkok y/m/d, used to diff calendar days. */
function bangkokDayIndex(parts: Pick<BangkokParts, 'year' | 'month' | 'day'>): number {
  return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86_400_000);
}

const shortDateFormatter = new Intl.DateTimeFormat('th-TH', {
  timeZone: BANGKOK_TZ,
  day: 'numeric',
  month: 'short',
});

const timeFormatter = new Intl.DateTimeFormat('th-TH', {
  timeZone: BANGKOK_TZ,
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
});

/** "d MMM" in th-TH, Bangkok time — used for the budget reset label (BudgetView.swift:250-257). */
export function formatShortDate(d: Date): string {
  return shortDateFormatter.format(d);
}

/**
 * Ports the duplicated relativeDate() from BudgetView.swift:319-332 and
 * TransfersView.swift:164-176 into the one shared helper PLAN.md §1.5 requires.
 *   today     → "วันนี้ HH:mm"
 *   yesterday → "เมื่อวาน HH:mm"
 *   else      → "d MMM HH:mm"
 * Comparison is done on Bangkok calendar days (not raw ms difference) so it's
 * correct near midnight regardless of what timezone the code happens to run in.
 */
export function formatRelativeDateTime(d: Date, now: Date = new Date()): string {
  const dParts = bangkokParts(d);
  const nowParts = bangkokParts(now);
  const dayDiff = bangkokDayIndex(nowParts) - bangkokDayIndex(dParts);
  const time = timeFormatter.format(d);

  if (dayDiff === 0) return `วันนี้ ${time}`;
  if (dayDiff === 1) return `เมื่อวาน ${time}`;
  return `${shortDateFormatter.format(d)} ${time}`;
}
