import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#111111", "M": "#FFC83D"};
const LIGHT = {"B": "#FFC83D", "M": "#111111"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<rect width="64" height="64" fill={c.B} />
<path d="M10 52V12h9l13 20 13-20h9v40h-9V28L32 47 19 28v24z" fill={c.M} />
<path d="M50 64L64 50V64z" fill={c.M} />
    </svg>
  );
}
