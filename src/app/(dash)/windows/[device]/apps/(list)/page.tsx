import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardTitle } from '@/components/Card';
import { SamplerEmpty } from '@/components/EmptyState';
import { TopAppsChart, MostOpenedChart } from '@/components/Charts';
import { AppsBrowser } from '@/components/AppsViews';
import { AppCard } from '@/components/AppsViews';
import { AppMenu } from '@/components/AppMenu';
import {
  getApps, getOverview, hasWindowsData, earnsDetailPage, windowsLogoScope, getWindowsColourOverrides,
} from '@/lib/queries';
import { AppIcon } from '@/components/AppIcon';
import { brandColour, colourFor } from '@/lib/app-colour';
import { ACCENTS } from '@/lib/accent';
import { logoUrl, needsLightPlate, lookName } from '@/lib/app-logo';
import { isListed, splitForList, listRule } from '@/lib/app-list';
import { windowsSlug } from '@/lib/config';
import { ALL_HISTORY } from '@/lib/scope';
import { formatDuration } from '@/lib/format';
import type { Metadata } from 'next';
import { windowsTitle } from '@/lib/page-title';

/** `<page> · <device>` -- see lib/page-title.ts. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ device: string }>;
}): Promise<Metadata> {
  return windowsTitle((await params).device, 'By App');
}

export const dynamic = 'force-dynamic';

/**
 * Every app the sampler has seen: the ones that clear `isListed()` up front,
 * the rest behind "Show all apps", and the ones the user hid behind "Show
 * hidden". Hiding leaves an app out of this page's list and rankings only.
 *
 * System components are listed rather than hidden, but marked. Hiding them
 * would make the numbers stop adding up against the Overview total, and
 * `explorer.exe` genuinely IS foreground time -- you were looking at a folder.
 */
export default async function AppsPage({
  params,
}: {
  params: Promise<{ device: string }>;
}) {
  const { device: slug } = await params;
  if (slug !== windowsSlug()) notFound();

  if (!hasWindowsData()) return <SamplerEmpty />;

  // All history: pages are not scoped (lib/scope.ts).
  const scope = ALL_HISTORY;
  const everyApp = getApps(scope).filter((a) => a.ms > 0);
  // Hidden apps leave the rankings and wait behind "Show hidden" in the list;
  // every other page, and every total, still counts them (lib/app-prefs.ts).
  const apps = everyApp.filter((a) => !a.hidden);
  const overview = getOverview(scope);
  const laptop = windowsLogoScope();

  // The bar charts carry the click-through the app name does in the table, so
  // the detail-page rule is resolved HERE: `earnsDetailPage` lives in
  // `queries.ts`, which is server-only and unimportable from a client chart.
  // The logo, plate and colour follow the name BEFORE any rename, unless a
  // logo answers to the new one -- see lookName().
  const look = (a: (typeof apps)[number]) => lookName(a.name, a.baseName, laptop);
  // The user's own colours win over brand colours (lib/app-colour-overrides.ts).
  // The picker starts from whatever the bar is drawn in now, which for an app
  // with no brand colour is the device accent.
  const picked = getWindowsColourOverrides();
  const pickerColour = (a: (typeof apps)[number]) =>
    picked.get(a.key) ?? brandColour(look(a), laptop) ?? ACCENTS.zephyrus.accent;
  const datum = (a: (typeof apps)[number]) => ({
    name: a.name,
    ms: a.ms,
    share: a.share,
    opens: a.sessions,
    system: a.system,
    href: earnsDetailPage(a.ms) ? `/windows/${slug}/apps/${encodeURIComponent(a.key)}` : undefined,
    icon: logoUrl(look(a), laptop),
    plate: needsLightPlate(look(a), laptop),
    colour: colourFor(picked.get(a.key), look(a), laptop),
  });

  // `apps` arrives sorted by time, so the second ranking has to be built from
  // its own sort rather than sliced off the same list -- the top eight by time
  // are not the top eight by opens, which is the entire reason for the second
  // chart. Copied before sorting: `apps` is read again below.
  const top = apps.slice(0, 8).map(datum);
  const mostOpened = [...apps]
    .filter((a) => a.sessions > 0)
    .sort((a, b) => b.sessions - a.sessions || b.ms - a.ms)
    .slice(0, 8)
    .map(datum);

  // The charts rank every unhidden app; only the LIST folds its tail away.
  const { rest } = splitForList(apps.map((a) => ({ ...a, opens: a.sessions })));
  const restMs = rest.reduce((n, a) => n + a.ms, 0);
  const listed = (a: (typeof apps)[number]) => isListed({ ...a, opens: a.sessions });
  // What an app may be merged into: every other app, as shown.
  const candidates = everyApp.map((a) => ({ key: a.key, name: a.name }));
  const href = (a: (typeof apps)[number]) =>
    earnsDetailPage(a.ms) ? `/windows/${slug}/apps/${encodeURIComponent(a.key)}` : undefined;
  const menu = (a: (typeof apps)[number]) => (
    <AppMenu
      platform="windows" device={slug} appKey={a.key} name={a.name}
      hidden={a.hidden} candidates={candidates} baseName={a.baseName}
      colour={pickerColour(a)} customColour={picked.has(a.key)}
    />
  );
  const nameLink = (a: (typeof apps)[number]) => {
    const to = href(a);
    return to ? <Link href={to} className="app-link">{a.name}</Link> : <span className="app-name">{a.name}</span>;
  };

  const row = (a: (typeof apps)[number]) => (
    <tr key={a.key} className={a.hidden ? 'row--hidden' : undefined}>
      <td>
        <span className="app-cell">
          <AppIcon name={a.name} src={logoUrl(look(a), laptop)} plate={needsLightPlate(look(a), laptop)} />
          {nameLink(a)}
          {a.system && <span className="app-kind">system</span>}
          {menu(a)}
        </span>
      </td>
      <td className="num mono">{formatDuration(a.ms)}</td>
      <td className="num mono">{a.sessions}</td>
      <td className="num mono">{a.days}</td>
    </tr>
  );

  const card = (a: (typeof apps)[number], i: number) => (
    <AppCard
      key={a.key}
      href={href(a)}
      icon={<AppIcon name={a.name} src={logoUrl(look(a), laptop)} plate={needsLightPlate(look(a), laptop)} size={52} />}
      title={nameLink(a)}
      badges={a.system ? <span className="app-kind">system</span> : undefined}
      actions={menu(a)}
      ms={a.ms}
      opens={a.sessions}
      days={a.days}
      hidden={a.hidden}
      index={i}
    />
  );

  return (
    <>
      <div className="page-head">
        <h1>By App</h1>
        {/* Count and span, nothing else. The date the recording runs to is on
            the Overview, where it sits beside the freshness line that gives it
            meaning; repeated here it was a second date with no context. */}
        <p>
          {everyApp.length} app{everyApp.length === 1 ? '' : 's'} across{' '}
          {overview.daysWithData} day{overview.daysWithData === 1 ? '' : 's'}
        </p>
      </div>

      {/* The rankings lead. They moved here from the Overview: they rank
          apps, and this is the page the apps are on. No score cards follow --
          the totals are on the Overview, and a split into system and non-
          system time was dropped (2026-09-23) as not worth a row of its own. */}
      {/* The two rankings side by side (owner, 2026-12-16): eight bars each
          read fine at half width, unlike a time series. */}
      <div className="grid grid--2">
      <Card delay={0}>
        <CardTitle sub="Grouped by resolved app, not by executable path. Hover a bar for time, share and opens.">
          Top apps
        </CardTitle>
        {top.length === 0 ? (
          <p className="prose-note">No foreground activity recorded yet.</p>
        ) : (
          <TopAppsChart data={top} />
        )}
      </Card>

      {/*
        The same eight-bar shape, ranked by a different question. The app you
        spend longest in and the app you reach for most are routinely not the
        same one, and either ranking alone reads as "what I use most" while
        meaning something narrower.
      */}
      <Card delay={60}>
        <CardTitle sub="Ranked by how often you switched to it. Hover a bar for share and time.">
          Most opened
        </CardTitle>
        {mostOpened.length === 0 ? (
          <p className="prose-note">No foreground activity recorded yet.</p>
        ) : (
          <MostOpenedChart data={mostOpened} />
        )}
      </Card>
      </div>

      {everyApp.length === 0 ? (
        <Card delay={120}>
          <CardTitle>Apps</CardTitle>
          <p className="prose-note">No foreground activity recorded yet.</p>
        </Card>
      ) : (
        <AppsBrowser
          title="Apps"
          sub={
            `${rest.length > 0 ? `${listRule()} ` : ''}` +
            'On Windows every app together DOES sum to the active total: the ' +
            'sampler records exactly one foreground app at a time, so the apps ' +
            'partition the time rather than overlapping it.'
          }
          head={
            <thead>
              <tr>
                <th>App</th>
                <th style={{ textAlign: 'right' }}>Time</th>
                <th style={{ textAlign: 'right' }}>Opens</th>
                <th style={{ textAlign: 'right' }}>Days</th>
              </tr>
            </thead>
          }
          items={everyApp.map((a, i) => ({
            key: a.key, hidden: a.hidden, listed: listed(a), names: [a.name, a.baseName, a.key],
            row: row(a), card: card(a, i),
          }))}
          restSummary={rest.length > 0 ? `${rest.length} more, ${formatDuration(restMs)} between them` : ''}
        />
      )}
    </>
  );
}
