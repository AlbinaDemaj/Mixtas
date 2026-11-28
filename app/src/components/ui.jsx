import { useEffect, useId, useRef } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

/* ---------- buttons ---------- */

const variants = {
  primary: "bg-ink text-paper hover:bg-graphite",
  accent: "bg-sun text-ink hover:bg-[#ffd666]",
  dark: "bg-graphite text-paper hover:bg-ink",
  light: "bg-paper text-ink hover:bg-white",
  outline: "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
  ghostLight: "border border-paper/30 text-paper hover:bg-paper hover:text-ink",
  ghost: "text-ink hover:bg-ink/5",
};

export function Button({ as, to, href, variant = "primary", size = "md", className = "", children, ...rest }) {
  const sizes = { sm: "h-9 px-4 text-sm", md: "h-12 px-6 text-[15px]", lg: "h-14 px-8 text-base" };
  const cls = `inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  const Tag = as || "button";
  return <Tag className={cls} {...rest}>{children}</Tag>;
}

/* ---------- form fields ---------- */

export function Field({ label, error, hint, as = "input", children, className = "", ...rest }) {
  const id = useId();
  const Tag = as;
  const base =
    "w-full rounded-xl border bg-white/80 px-4 text-[15px] text-ink outline-none transition placeholder:text-stone/60 focus:border-ink focus:bg-white focus:ring-4 focus:ring-ink/10";
  const tone = error ? "border-sale/70" : "border-ink/15";
  const size = as === "textarea" ? "min-h-[120px] py-3" : "h-12";
  // The label names the control; errors and hints are linked with aria-describedby
  // so they are announced without becoming part of the field's name.
  const note = error || hint;
  return (
    <div className={`block ${className}`}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink/80">
          {label}
        </label>
      )}
      <Tag
        id={id}
        className={`${base} ${tone} ${size}`}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        {...rest}
      >
        {children}
      </Tag>
      {note && (
        <span id={`${id}-note`} className={`mt-1.5 block text-sm ${error ? "text-sale" : "text-stone"}`}>
          {note}
        </span>
      )}
    </div>
  );
}

export function Choice({ type = "radio", checked, onChange, children, name, disabled }) {
  return (
    <label
      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[15px] transition ${
        checked ? "border-ink bg-ink/5" : "border-ink/15 hover:border-ink/40"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <span className="flex items-center gap-3">
        <input
          type={type}
          name={name}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="h-4 w-4 accent-[#111111]"
        />
        {children}
      </span>
    </label>
  );
}

/* ---------- small pieces ---------- */

export function QtyStepper({ value, onChange, min = 1, max = 20, size = "md" }) {
  const s = size === "sm" ? "h-8 w-8" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-full border border-ink/15 bg-white">
      <button
        type="button"
        className={`${s} flex items-center justify-center rounded-full transition hover:bg-ink/5 disabled:opacity-30`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <span className="w-8 text-center font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        className={`${s} flex items-center justify-center rounded-full transition hover:bg-ink/5 disabled:opacity-30`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

export function Eyebrow({ children, light }) {
  return (
    <span className={`inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] ${light ? "text-sun" : "text-ink"}`}>
      <span className={`h-px w-8 ${light ? "bg-sun" : "bg-ink"}`} />
      {children}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, intro, light, center }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className={`mt-4 font-display text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl ${light ? "text-paper" : "text-ink"}`}>
        {title}
      </h2>
      {intro && <p className={`mt-5 text-lg leading-relaxed ${light ? "text-paper/70" : "text-stone"}`}>{intro}</p>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro, image }) {
  return (
    <header className="relative overflow-hidden bg-ink pb-16 pt-36 text-paper sm:pb-20 sm:pt-44">
      {image && (
        <img src={image} alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-35" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/40 to-ink" />
      <div className="container-x relative">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1] sm:text-7xl">{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/75">{intro}</p>}
      </div>
    </header>
  );
}

export function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-ink/5 text-ink/70",
    green: "bg-moss/15 text-moss",
    gold: "bg-sun/30 text-ink",
    dark: "bg-ink text-paper",
    sale: "bg-sale text-white",
    red: "bg-sale/10 text-sale",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink/20 px-6 py-16 text-center">
      {Icon && (
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink/10 text-ink">
          <Icon size={24} />
        </span>
      )}
      <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
      {text && <p className="mt-2 max-w-sm text-stone">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ---------- overlays ---------- */

function useLockScroll(open) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
}

function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
}

export function Modal({ open, onClose, children, label, wide }) {
  useLockScroll(open);
  useEscape(open, onClose);
  const ref = useRef(null);
  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-paper shadow-lift outline-none sm:rounded-3xl ${wide ? "sm:max-w-4xl" : "sm:max-w-xl"}`}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-paper/90 text-ink shadow-card transition hover:bg-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({ open, onClose, children, label }) {
  useLockScroll(open);
  useEscape(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-lift"
          >
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const Reveal = ({ children, delay = 0, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-8% 0px" }}
    transition={{ duration: 0.8, delay, ease }}
  >
    {children}
  </motion.div>
);
