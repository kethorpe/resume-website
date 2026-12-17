import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

interface Props {
  projects: { name: string; href?: string }[];
}

/**
 * "Projects" entry for the nav. Projects that have a link (a live app, like the photo gallery)
 * are listed in a dropdown, with "All projects" jumping to the full write-ups on this page.
 * If nothing has a link yet, it falls back to a plain link to the section.
 *
 * It is a disclosure (a button that shows and hides a list of links), not an ARIA menu: that
 * keeps Tab, Enter and screen readers working the way people expect for navigation.
 */
export default function ProjectsMenu({ projects }: Props) {
  const linked = projects.filter((p): p is { name: string; href: string } => Boolean(p.href));
  const [open, setOpen] = useState(false);
  const [alignEnd, setAlignEnd] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLUListElement>(null);
  const panelId = useId();

  // Close on Escape (returning focus to the button), on a press outside, and when focus leaves.
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => !wrap.current?.contains(e.target as Node);
    const onPointerDown = (e: PointerEvent) => outside(e) && setOpen(false);
    const onFocusIn = (e: FocusEvent) => outside(e) && setOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // On phones the list floats under the button. If that would run off the right edge, anchor it
  // to the button's right edge instead. Measured before paint, so there is no flicker.
  useLayoutEffect(() => {
    if (!open) {
      setAlignEnd(false);
      return;
    }
    const el = panel.current;
    if (el && el.getBoundingClientRect().right > document.documentElement.clientWidth - 8) setAlignEnd(true);
  }, [open]);

  if (linked.length === 0) return <a href="#projects">Projects</a>;

  return (
    <div className="menu" ref={wrap}>
      <button
        ref={trigger}
        type="button"
        className="menu-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        Projects
        <span className="caret" aria-hidden="true" />
      </button>
      <ul id={panelId} ref={panel} className={alignEnd ? "menu-panel align-end" : "menu-panel"} hidden={!open}>
        {linked.map((p) => (
          <li key={p.href}>
            <a href={p.href}>{p.name}</a>
          </li>
        ))}
        <li className="menu-all">
          <a href="#projects" onClick={() => setOpen(false)}>
            All projects
          </a>
        </li>
      </ul>
    </div>
  );
}
