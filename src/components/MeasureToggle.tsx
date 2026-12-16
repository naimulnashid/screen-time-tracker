'use client';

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
  /** Names the chart it switches, for assistive tech. */
  label: string;
}) {
  const button = (m: Measure, text: string) => (
    <button type="button" data-active={value === m} aria-pressed={value === m} onClick={() => onChange(m)}>
      <span>{text}</span>
    </button>
  );
  return (
    <div className="view-toggle" role="group" aria-label={label}>
      {button('time', 'Time')}
      {button('opens', 'Opens')}
    </div>
  );
}
