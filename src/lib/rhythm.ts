/**
 * The day series the "By day of week" and "By month" cards average over.
 *
 * The DEVICE decides which days were recorded: a day it recorded nothing is
 * null and left out of every average, never counted as a quiet day. An app
 * page then reads the app's time on each recorded day, zero where the app was
 * not used -- a day the laptop ran without Chrome is a day with no Chrome,
 * and averaging only over the days Chrome ran would call every weekday busy.
 */
import type { TrendPoint } from './trend';

export function rhythmPoints(
  deviceDays: TrendPoint[], app?: { date: string; ms: number }[],
): { date: string; value: number | null }[] {
  const byDate = app ? new Map(app.map((d) => [d.date, d.ms])) : null;
  return deviceDays.map((d) => ({
    date: d.date,
    value: d.ms === null ? null : byDate ? (byDate.get(d.date) ?? 0) : d.ms,
  }));
}
