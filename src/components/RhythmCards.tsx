'use client';

import { useState } from 'react';
import { DEFAULT_CHART_DAYS, type ChartRange } from '@/lib/scope';
import { formatDuration } from '@/lib/format';
import {
  MONTH_MIN, WEEKDAY_MIN_DAYS, monthAverages, weekdayAverages, weekdayCount,
} from '@/lib/onyx/chartRules';
import { Card, CardTitle } from './Card';
import { Callout } from './Callout';
import { MonthChart, WeekdayChart } from './Charts';
import { RangeMenu } from './RangeMenu';

/**
 * "By day of week" and "By month", side by side at half width: which days of
 * the week and which months of the year carry the time. The pair Onyx gives a
 * page that already has an hour-of-day chart (rulebook: components, "Charts");
 * "Shape of the day" already answers "when in the day".
 *
 * Both are AVERAGES over recorded days, never totals: a range holds five of
 * some weekdays and four of others, and the current month is always partial.
 * A day the device recorded nothing is left out; a recorded quiet day counts.
 * The arithmetic is Onyx's, copied into lib/onyx/chartRules.ts.
 *
 * The weekday card carries a range (the page's usual 7d / 30d / 90d / All);
 * the month card is always the last twelve months, so its head holds the
 * busiest month instead.
 */
export function RhythmCards({
  points, starts, sub, delay,
}: {
  /** Every calendar day of history: the value, or null for a day nothing was recorded. */
  points: { date: string; value: number | null }[];
  /** The first local date of each range, anchored on the device's newest day. */
  starts: Record<ChartRange, string>;
  /** What the weekday card averages ("Average active time per day"); the month card's subtitle stays short beside its callout. */
  sub: string;
  delay: number;
}) {
  const [days, setDays] = useState<ChartRange>(DEFAULT_CHART_DAYS);
  const week = weekdayAverages(points.filter((p) => p.date >= starts[days]));
  const year = monthAverages(points);
  const monthsWithData = year.columns.filter((c) => c.days > 0).length;
  const busiest = year.busiest;
  return (
    <div className="grid grid--2">
      <Card delay={delay}>
        <CardTitle sub={`${sub}.`} aside={<RangeMenu value={days} onChange={setDays} label="By day of week range" />}>
          By day of week
        </CardTitle>
        {week.enough ? (
          <WeekdayChart
            columns={week.columns.map((c) => ({
              label: c.label, title: c.name, average: c.average, total: c.total, from: `From ${weekdayCount(c)}`,
            }))}
          />
        ) : (
          <p className="prose-note">
            Each day of the week needs {WEEKDAY_MIN_DAYS === 1 ? `a recorded day` : `${WEEKDAY_MIN_DAYS} recorded days`} to compare; this range
            has {week.recordedDays} recorded day{week.recordedDays === 1 ? '' : 's'}.
          </p>
        )}
      </Card>
      <Card delay={delay + 60}>
        <CardTitle
          sub="Average per day, last 12 months."
          aside={busiest && <Callout label="Busiest month" detail={busiest.title.split(' ')[0]} value={formatDuration(busiest.average!)} />}
        >
          By month
        </CardTitle>
        {year.enough ? (
          <MonthChart
            columns={year.columns.map((c) => ({
              label: c.label, title: c.title, average: c.average, total: c.total,
              from: `From ${c.days} day${c.days === 1 ? '' : 's'}`,
            }))}
          />
        ) : (
          <p className="prose-note">
            Months need {MONTH_MIN} with recorded days to compare; there {monthsWithData === 1 ? 'is' : 'are'} {monthsWithData} so far.
          </p>
        )}
      </Card>
    </div>
  );
}
