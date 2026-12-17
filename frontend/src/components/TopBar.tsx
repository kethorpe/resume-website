import { useLayoutEffect, useRef } from "react";

interface Props {
  projects: { name: string; href?: string }[];
}

/**
 * Header bar linking to the personal projects that run as their own apps. Any project in
 * resumeData.ts that has an `href` appears here automatically. Projects without a link stay
 * in the Projects section only, and with no links at all the bar does not render.
 */
export default function TopBar({ projects }: Props) {
  const linked = projects.filter((p): p is { name: string; href: string } => Boolean(p.href));
  const bar = useRef<HTMLElement>(null);

  // The bar is sticky and wraps onto a second line when there are many links or the screen is
  // narrow. Publish its real height as --bar so the sticky sidebar and anchor links (#skills ...)
  // always clear it, instead of assuming one line.
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const sync = () => root.style.setProperty("--bar", `${el.offsetHeight}px`);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--bar");
    };
  }, [linked.length]);

  if (linked.length === 0) return null;

  return (
    <header className="topbar" ref={bar}>
      <nav aria-label="Personal projects">
        <span className="topbar-label">Personal projects</span>
        <ul>
          {linked.map((p) => (
            <li key={p.href}>
              <a href={p.href}>{p.name}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
