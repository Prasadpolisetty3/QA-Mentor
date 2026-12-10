"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/ui/primitives";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: "grid" },
  { label: "Course", href: "/course", icon: "book" },
  { label: "Practice", href: "/practice/test-design", icon: "practice" },
  { label: "Assessments", href: "/assessment/day-01", icon: "check" },
  { label: "Mentor", href: "/mentor", icon: "mentor" },
  { label: "Search", href: "/search", icon: "search" },
];

function NavIcon({ name }: { name: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8M8 10h7" /></>,
    practice: <><path d="m4 16 4-4 3 3 7-8" /><path d="M14 7h4v4" /><path d="M4 20h16" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16.5 9" /></>,
    mentor: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.8L4 20l1.3-3.5A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    person: <><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c.8-3.4 3.5-5.3 7.5-5.3s6.7 1.9 7.5 5.3" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {...common}>{paths[name]}</svg>;
}

export function LearnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname === "/login") {
    return <><a className="skip-link" href="#main-content">Skip to main content</a><main id="main-content">{children}</main></>;
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <BrandMark />
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
        <nav
          id="primary-navigation"
          className={"primary-navigation" + (menuOpen ? " is-open" : "")}
          aria-label="Main navigation"
        >
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/") ||
              (item.label === "Practice" && pathname.startsWith("/practice")) ||
              (item.label === "Assessments" && pathname.startsWith("/assessment"));
            return (
              <Link
                href={item.href}
                key={item.href}
                className={"navigation-link" + (active ? " is-active" : "")}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="header-actions">
          <span className="preview-label">Preview</span>
          <Link className="profile-link" href="/profile" aria-label="Learner profile">
            <NavIcon name="person" />
          </Link>
          <Link className="sign-in-link" href="/login">Sign in</Link>
        </div>
      </header>
      {menuOpen && <button className="menu-scrim" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />}
      <main className="page-main" id="main-content">{children}</main>
      <footer className="site-footer">
        <span>QA Mentor AI</span>
        <span>Local-first QA Engineering learning</span>
      </footer>
    </div>
  );
}
