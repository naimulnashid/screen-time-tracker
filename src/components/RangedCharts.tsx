'use client';

import { useState } from 'react';
import { DEFAULT_CHART_DAYS, type ChartRange } from '@/lib/scope';
import type { StackPoint } from '@/lib/stack';
import { formatCount, formatDayShort, formatDuration, formatHourOfDay, formatOpens } from '@/lib/format';
import { peakOf } from '@/lib/stack';
import { Card, CardTitle } from './Card';
import { StackedDailyChart, DailyTrendChart, DailyOpensChart, HourlyChart, HourlyOpensChart, type StackSeriesDatum } from './Charts';
import { Callout } from './Callout';
import { MeasureToggle, type Measure } from './MeasureToggle';
import { RangeMenu } from './RangeMenu';
import { HomeOpensNote } from './Notes';

export type RangedStack = {
  points: StackPoint[];
  series: StackSeriesDatum[];
  /** Opens left out of this range's stack: a phone's home screen (lib/home-surface.ts). */
  excluded?: number;
};

/**
 * The Overview's "Top apps by day" or "Most opened by day", with its own
 * range menu. Every range arrives ready-made and ranks ITS OWN top eight --
 * slicing the all-time stack would show last week through the year's top
 * apps -- so the menu only picks one.
 *
 * The range's leading app sits in the subtitle, which leaves the head's right
 * slot to the menu.
 */
export function RangedStackCard({
  ranges, measure, title, sub, delay, excludedNames,
}: {
  ranges: Record<ChartRange, RangedStack>;
  measure: 'time' | 'opens';
  title: string;
  sub: string;
  delay: number;
  /** Who `excluded` counts, for the note under the chart, and how many there are. */
  excludedNames?: { names: string; count: number };
}) {
  const [days, setDays] = useState<ChartRange>(DEFAULT_CHART_DAYS);
  const { points, series, excluded = 0 } = ranges[days];
  const top = series.find((s) => s.key !== 'other');
  const lead = top
    ? measure === 'time'
      ? ` Top app ${top.name}, ${formatDuration(top.total)}.`
      : ` Most opened ${top.name}, ${formatOpens(top.total)}.`
    : '';
  return (
    <Card delay={delay}>
      <CardTitle sub={sub + lead} aside={<RangeMenu value={days} onChange={setDays} label={`${title} range`} />}>
        {title}
      </CardTitle>
      {points.length > 1 ? (
        <StackedDailyChart points={points} series={series} measure={measure} />
      ) : (
        <p className="prose-note">{points.length === 1 ? 'One day of data in this range.' : 'Nothing recorded in this range.'}</p>
      )}
      {excludedNames && excluded > 0 && (
        <HomeOpensNote
          names={excludedNames.names}
          verb={excludedNames.count === 1 ? 'is' : 'are'}
          opens={formatCount(excluded)}
        />
      )}
    </Card>
  );
}

/**
 * An app's Daily trend: time per day, or opens per day at the switch, under
 * one range menu that both share. Each range's heaviest day sits in the
 * subtitle, worded for the measure on screen.
 *
 * One card with a switch, not two stacked (owner, 2026-12-16). Hours and
 * counts still never share an axis: the switch swaps the whole chart.
 */
export function AppDailyCard({
  daily, opens, starts, name, delay,
}: {
  daily: { date: string; active: number }[];
  opens: { date: string; opens: number }[];
  /** The first local date of each range, anchored on the device's newest day. */
  starts: Record<ChartRange, string>;
  name: string;
  delay: number;
}) {
  const [days, setDays] = useState<ChartRange>(DEFAULT_CHART_DAYS);
  const [measure, setMeasure] = useState<Measure>('time');
  const from = starts[days];
  const shownDaily = daily.filter((d) => d.date >= from);
  const shownOpens = opens.filter((d) => d.date >= from);
  const heaviest = shownDaily.reduce<(typeof daily)[number] | null>((b, d) => (d.active > (b?.active ?? 0) ? d : b), null);
  const most = shownOpens.reduce<(typeof opens)[number] | null>((b, d) => (d.opens > (b?.opens ?? 0) ? d : b), null);
  const time = measure === 'time';
  const shown = time ? shownDaily.length : shownOpens.length;
  const sub = time
    ? `Time in ${name} per day.${heaviest ? ` Heaviest day ${formatDayShort(heaviest.date)}, ${formatDuration(heaviest.active)}.` : ''}`
    : `How many times ${name} was opened each day.${most ? ` Most ${formatDayShort(most.date)}, ${formatOpens(most.opens)}.` : ''}`;
  return (
    <Card delay={delay}>
      <CardTitle
        sub={sub}
        aside={
          <div className="card-controls">
            <MeasureToggle value={measure} onChange={setMeasure} label="Daily trend measure" />
            <RangeMenu value={days} onChange={setDays} label="Daily trend range" />
          </div>
        }
      >
        Daily trend
      </CardTitle>
      {shown > 1 ? (
        time ? <DailyTrendChart data={shownDaily} /> : <DailyOpensChart data={shownOpens} />
      ) : (
        <p className="prose-note">{shown === 1 ? 'One day of data for this app in this range.' : 'Nothing recorded in this range.'}</p>
      )}
    </Card>
  );
}

/**
 * An app's Shape of the day: time by hour, or opens by the hour each began,
 * at the switch. The busiest hour follows the measure on screen.
 */
export function AppHourlyCard({
  hourly, opens, delay,
}: {
  hourly: { hour: number; ms: number }[];
  opens: { hour: number; opens: number }[];
  delay: number;
}) {
  const [measure, setMeasure] = useState<Measure>('time');
  const time = measure === 'time';
  const busiest = peakOf(hourly, (h) => h.ms);
  const busiestOpens = peakOf(opens, (h) => h.opens);
  const callout = time
    ? busiest && <Callout label="Busiest hour" detail={formatHourOfDay(busiest.hour)} value={formatDuration(busiest.ms)} />
    : busiestOpens && <Callout label="Busiest hour" detail={formatHourOfDay(busiestOpens.hour)} value={formatOpens(busiestOpens.opens)} />;
  return (
    <Card delay={delay}>
      <CardTitle
        sub={time ? 'When this app is usually open.' : 'The hour an open began, not the hours it went on for.'}
        aside={
          <div className="card-controls">
            <MeasureToggle value={measure} onChange={setMeasure} label="Shape of the day measure" />
            {callout}
          </div>
        }
      >
        Shape of the day
      </CardTitle>
      {time ? <HourlyChart data={hourly} /> : <HourlyOpensChart data={opens} />}
    </Card>
  );
}
