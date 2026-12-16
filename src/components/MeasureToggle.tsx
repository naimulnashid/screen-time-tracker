'use client';

import type { ReactNode } from 'react';
import { ClockIcon, OpenIcon } from './Icons';

/**
 * Time or opens, for a chart that can draw either (an app's Daily trend and
 * Shape of the day). One chart with a switch rather than two charts of one
 * shape stacked (owner, 2026-12-16). Drawn as By App's Table / Grid switch,
 * its neighbour. Not remembered: every page opens on Time, the primary
 * measure.
 */
export type Measure = 'time' | 'opens';

export function MeasureToggle({
  value, onChange, label,
}: {
  value: Measure;
  onChange: (m: Measure) => void;
  /** The chart it switches, named in each button's spoken name. */
  label: string;
}) {
  const button = (m: Measure, text: string, icon: ReactNode) => (
    <button
      type="button" data-active={value === m} aria-pressed={value === m} onClick={() => onChange(m)}
      aria-label={`Show ${label} as ${m === 'time' ? 'time' : 'opens'}`} title={text}
    >
      {icon}<span>{text}</span>
    </button>
  );
  return (
    <div className="view-toggle" role="group" aria-label={`${label} measure`}>
      {button('time', 'Time', <ClockIcon size={15} />)}
      {button('opens', 'Opens', <OpenIcon size={15} />)}
    </div>
  );
}
