import { HomeRankNote } from '@/components/Notes';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardTitle } from '@/components/Card';
import { TopAppsChart, MostOpenedChart } from '@/components/Charts';
import { AppsBrowser, AppCard } from '@/components/AppsViews';
import { AppMenu } from '@/components/AppMenu';
import {
  getAndroidDeviceBySlug, getAndroidApps, getAndroidOverview,
  androidEarnsDetailPage, getAndroidColourOverrides,
} from '@/lib/android-queries';
import { AppIcon } from '@/components/AppIcon';
import { brandColour, colourFor } from '@/lib/app-colour';
import { ACCENTS } from '@/lib/accent';
import { logoUrl, needsLightPlate, lookName } from '@/lib/app-logo';
import { isListed, splitForList, listRule } from '@/lib/app-list';
import { isHomeSurface } from '@/lib/home-surface';
import { ALL_HISTORY } from '@/lib/scope';
import { formatCount, formatDuration, formatPercent } from '@/lib/format';
import type { Metadata } from 'next';
import { androidTitle } from '@/lib/page-title';

/** `<page> · <device>` -- see lib/page-title.ts. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ device: string }>;
}): Promise<Metadata> {
  return androidTitle((await params).device, 'By App');
}

export const dynamic = 'force-dynamic';

export default async function AndroidAppsPage({
  params,
}: {
  params: Promise<{ device: string }>;
}) {
  const { device: slug } = await params;
  const device = getAndroidDeviceBySlug(slug);
  if (!device) notFound();

  // All history: pages are not scoped (lib/scope.ts).
  const scope = ALL_HISTORY;
  const everyApp = getAndroidApps(device.deviceId, scope).filter((a) => a.ms > 0);
  // Hidden apps leave the rankings and wait behind "Show hidden" in the list;
  // every other page, and every total, still counts them (lib/app-prefs.ts).
  const apps = everyApp.filter((a) => !a.hidden);
  const overview = getAndroidOverview(device.deviceId, scope);

  // Resolved here rather than in the chart: `androidEarnsDetailPage` comes from
  // `android-queries.ts`, which is server-only and unimportable from a client
  // component. The chart just receives an href, or does not.
  // The logo, plate and colour follow the phone's own label unless a logo
  // answers to the rename -- see lookName().
  const look = (a: (typeof apps)[number]) => lookName(a.label, a.baseLabel, slug);
  // The user's own colours win over brand colours (lib/app-colour-overrides.ts).
  // The picker starts from whatever the bar is drawn in now, which for an app
  // with no brand colour is the device accent.
  const picked = getAndroidColourOverrides(device.deviceId);
  const pickerColour = (a: (typeof apps)[number]) =>
    picked.get(a.packageName) ?? brandColour(look(a), slug) ?? ACCENTS.android.accent;
  const datum = (a: (typeof apps)[number]) => ({
    name: a.label,
    ms: a.ms,
    share: a.share,
    opens: a.opens,
    system: a.system,
    href: androidEarnsDetailPage(a.ms)
      ? `/android/${slug}/apps/${encodeURIComponent(a.packageName)}`
      : undefined,
    icon: logoUrl(look(a), slug),
    plate: needsLightPlate(look(a), slug),
    colour: colourFor(picked.get(a.packageName), look(a), slug),
  });

  // `apps` arrives sorted by time, so the second ranking needs its own sort:
  // the top eight by time are not the top eight by opens, which is the entire
  // reason for the second chart. Copied before sorting -- `apps` is read again.
  const top = apps.slice(0, 8).map(datum);

  // The home screen is dropped from the OPENS ranking only -- it is passed
  // through between apps rather than opened, and at 2,908 against 999 for the
  // next entry it flattened every bar that answered the question the chart
  // asks. It keeps its place in the time ranking, where nine hours on the home
  // screen is a real fact rather than an artefact of how you get anywhere.
  //
  // Named below the chart, never dropped silently: if the rule ever matches
  // the wrong package, the card says which one.
  const home = apps.filter((a) => isHomeSurface(a.packageName));
  const mostOpened = [...apps]
    .filter((a) => a.opens > 0 && !isHomeSurface(a.packageName))
    .sort((a, b) => b.opens - a.opens || b.ms - a.ms)
    .slice(0, 8)
    .map(datum);

  // The charts rank every unhidden app; only the LIST folds its tail away.
  const { rest } = splitForList(apps);
  const restMs = rest.reduce((n, a) => n + a.ms, 0);
  const candidates = everyApp.map((a) => ({ key: a.packageName, name: a.label }));
  const href = (a: (typeof apps)[number]) =>
    androidEarnsDetailPage(a.ms) ? `/android/${slug}/apps/${encodeURIComponent(a.packageName)}` : undefined;
  const menu = (a: (typeof apps)[number]) => (
    <AppMenu
      platform="android" device={slug} appKey={a.packageName} name={a.label}
      hidden={a.hidden} candidates={candidates} baseName={a.baseLabel}
      colour={pickerColour(a)} customColour={picked.has(a.packageName)}
    />
  );
  const nameLink = (a: (typeof apps)[number]) => {
    const to = href(a);
    return to ? <Link href={to} className="app-link">{a.label}</Link> : <span className="app-name">{a.label}</span>;
  };

  const row = (a: (typeof apps)[number]) => (
    <tr key={a.packageName} className={a.hidden ? 'row--hidden' : undefined}>
      <td>
        <span className="app-cell">
          <AppIcon name={a.label} src={logoUrl(look(a), slug)} plate={needsLightPlate(look(a), slug)} />
          {nameLink(a)}
          {a.system && <span className="app-kind">system</span>}
          {menu(a)}
        </span>
        {/* The package name is the only stable identifier, and
            two apps can share a label. Kept visible, quietly. */}
        <div
          className="mono"
          style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}
        >
          {a.packageName}
        </div>
      </td>
      <td className="num mono">{formatDuration(a.ms)}</td>
      <td className="num mono">{a.opens}</td>
      <td className="num mono">{a.days}</td>
    </tr>
  );

  const card = (a: (typeof apps)[number], i: number) => (
    <AppCard
      key={a.packageName}
      href={href(a)}
      icon={<AppIcon name={a.label} src={logoUrl(look(a), slug)} plate={needsLightPlate(look(a), slug)} size={52} />}
      title={nameLink(a)}
      badges={a.system ? <span className="app-kind">system</span> : undefined}
      actions={menu(a)}
      ms={a.ms}
      opens={a.opens}
      days={a.days}
      hidden={a.hidden}
      index={i}
    />
  );

  return (
    <>
      <div className="page-head">
        <h1>By App</h1>
        {/* No device label. The sidebar says which phone you are on and the
            accent says it again in colour; a third copy on every subtitle is
            chrome repeating itself. Same wording as the laptop's By App. */}
        <p>
          {everyApp.length} app{everyApp.length === 1 ? '' : 's'} across{' '}
          {overview.daysWithData} day{overview.daysWithData === 1 ? '' : 's'}
        </p>
      </div>

      {/* The rankings lead, as on the laptop's By App. No score cards: the
          totals, screen-on and unlocks, are on the Overview. */}
      {/* The two rankings side by side (owner, 2026-12-16): eight bars each
          read fine at half width, unlike a time series. */}
      <div className="grid grid--2">
      <Card delay={0}>
        <CardTitle sub="Named by the phone itself. Hover a bar for time, share and opens.">
          Top apps
        </CardTitle>
        {top.length === 0 ? (
          <p className="prose-note">No app activity recorded yet.</p>
        ) : (
          <TopAppsChart data={top} />
        )}
      </Card>

      {/*
        Ranked by a different question, and on a phone the gap between the two
        is wider than on the laptop: opens here are VISITS, so this measures
        how often you picked the app up rather than how many Activities it
        started. See visits.ts.
      */}
      <Card delay={60}>
        <CardTitle sub="Ranked by how often you opened it. Hover a bar for share and time.">
          Most opened
        </CardTitle>
        {mostOpened.length === 0 ? (
          <p className="prose-note">No app activity recorded yet.</p>
        ) : (
          <MostOpenedChart data={mostOpened} />
        )}
        {home.length > 0 && (
          <HomeRankNote
            names={home.map((a) => a.label).join(', ')}
            verb={home.length === 1 ? 'is' : 'are'}
            opens={formatCount(home.reduce((n, a) => n + a.opens, 0))}
            next={formatCount(mostOpened[0]?.opens ?? 0)}
          />
        )}
      </Card>
      </div>

      {everyApp.length === 0 ? (
        <Card delay={120}>
          <CardTitle>Apps</CardTitle>
          <p className="prose-note">No app sessions recorded yet.</p>
        </Card>
      ) : (
        <AppsBrowser
          title="Apps"
          sub={
            `${rest.length > 0 ? `${listRule()} ` : ''}` +
            'These apps do NOT sum to screen-on time, unlike the Windows side. ' +
            'A phone session leaves gaps no app claims; the laptop sampler ' +
            'partitions its time exclusively.'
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
            key: a.packageName, hidden: a.hidden, listed: isListed(a), names: [a.label, a.baseLabel, a.packageName],
            row: row(a), card: card(a, i),
          }))}
          restSummary={rest.length > 0 ? `${rest.length} more, ${formatDuration(restMs)} between them` : ''}
        />
      )}
    </>
  );
}
