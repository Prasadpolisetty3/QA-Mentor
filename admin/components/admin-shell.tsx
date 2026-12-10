"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { navigationItems, type IconName } from "@/lib/navigation";

export function NavigationIcon({ name, className = "" }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    courses: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M8 7h8M8 11h8M8 15h5" /></>,
    lessons: <><path d="M5 3h9l5 5v13H5zM14 3v5h5M8 12h8M8 16h8" /></>,
    practicals: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16m-11 5 2 2 4-4" /></>,
    reviews: <><path d="M12 21s8-3.5 8-10V5l-8-3-8 3v6c0 6.5 8 10 8 10Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    assessments: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5" /></>,
    learners: <><circle cx="9" cy="8" r="3.5" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0M16 5.5a3.4 3.4 0 0 1 0 6.6M18 14a5.2 5.2 0 0 1 3.2 4.8" /></>,
    skills: <><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19 13.5 1.3 1-1.5 2.6-1.6-.5-1.4.8-.3 1.7h-3l-.5-1.6-1.4-.8-1.6.5-1.5-2.6 1.3-1v-1.6l-1.3-1L7 8.3l1.6.5 1.4-.8.5-1.6h3l.3 1.6 1.4.8 1.6-.5 1.5 2.6-1.3 1v1.6Z" /></>,
  };
  return <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!mobile || !open) return;
    const first = navRef.current?.querySelector<HTMLAnchorElement>("a");
    first?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [mobile, open]);

  if (pathname === "/login") return <>{children}</>;

  const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
  const close = () => {
    setOpen(false);
    if (mobile) toggleRef.current?.focus();
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="QA Mentor AI overview" onClick={close}>
          <span className="brand-mark" aria-hidden="true">QA</span>
          <span>QA Mentor AI</span>
        </Link>
        <button ref={toggleRef} className="mobile-toggle" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen((value) => !value)}>
          <span></span><span></span><span></span>
        </button>
        {open && mobile && <button className="nav-scrim" type="button" aria-label="Close navigation" onClick={close} />}
        <nav ref={navRef} id="primary-navigation" className={"primary-nav" + (open ? " is-open" : "")} aria-label="Primary navigation" aria-hidden={mobile && !open ? true : undefined} inert={mobile && !open}>
          {navigationItems.map((item) => <Link key={item.href} href={item.href} onClick={close} aria-current={active(item.href) ? "page" : undefined} className={"nav-link" + (active(item.href) ? " is-active" : "")}>{item.label}</Link>)}
        </nav>
        <Link className="header-signin" href="/login">Admin sign-in</Link>
      </header>
      <main id="main-content" className="main-content">{children}</main>
    </div>
  );
}