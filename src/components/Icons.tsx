/**
 * Interface icons: the controls' marks.
 *
 * Inline, like DeviceIcons, and for the same reason: they are chrome, so they
 * take their colour from the text around them (`currentColor`) and follow the
 * theme and the accent with no colour of their own. One 24-unit square and
 * one stroke weight, so any two read as a set.
 */

interface IconProps { size?: number | string }

function Svg({ size = 16, children, strokeWidth = 1.8 }: IconProps & { children: React.ReactNode; strokeWidth?: number }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden focusable="false" className="icon"
    >
      {children}
    </svg>
  );
}

/** A calendar: a chart's range. */
export function CalendarIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </Svg>
  );
}

export function TableIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
  );
}

export function GridIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
    </Svg>
  );
}

/** Three dots: the row's actions. */
export function MoreIcon(p: IconProps) {
  return (
    <Svg {...p} strokeWidth={2.6}>
      <path d="M6 12h.01M12 12h.01M18 12h.01" />
    </Svg>
  );
}

/** Rename or recolour. */
export function PencilIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Svg>
  );
}

export function EyeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </Svg>
  );
}

export function EyeOffIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9.9 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.6 3.4M6.3 7.4A15.6 15.6 0 0 0 2.5 12S6 18.5 12 18.5c1.8 0 3.3-.5 4.6-1.3" />
      <path d="M9.9 10a2.8 2.8 0 0 0 4 4M3.5 3.5l17 17" />
    </Svg>
  );
}

/** Two paths joining into one. */
export function MergeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 3.5v4.5a5 5 0 0 0 5 5h1" />
      <path d="M18 3.5v4.5a5 5 0 0 1-5 5h-1v7.5" />
      <path d="M8.5 18l3.5 3 3.5-3" />
    </Svg>
  );
}

/** One path splitting in two: undoing a merge. */
export function SplitIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 20.5V13" />
      <path d="M12 13c0-3-2.5-5-6-5.5M12 13c0-3 2.5-5 6-5.5" />
      <path d="M4 4.5l2 3-3 1.5M20 4.5l-2 3 3 1.5" />
    </Svg>
  );
}

/** A magnifier: search. */
export function SearchIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </Svg>
  );
}

/** A cross: clear or close. */
export function CloseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

/** A clock: the Time measure. */
export function ClockIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

/** A window with an arrow out of it: the Opens measure, an app brought up. */
export function OpenIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M10 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h12a1.5 1.5 0 0 0 1.5-1.5v-4" />
      <path d="M14 4.5h5.5V10M19.5 4.5 11 13" />
    </Svg>
  );
}
