import Link from "next/link";
import { navigationItems } from "@/lib/navigation";
import { NavigationIcon } from "@/components/admin-shell";

export default function OverviewPage() {
  const cards = navigationItems.filter((item) => item.href !== "/");
  return (
    <div className="page-stack">
      <section className="welcome">
        <h1>Welcome to QA Mentor AI</h1>
        <p>Manage learning content, practical exercises, assessments and learner progress from one place.</p>
      </section>
      <section aria-labelledby="management-title">
        <div className="section-heading"><h2 id="management-title">Management areas</h2></div>
        <div className="management-grid">
          {cards.map((item) => <Link className="management-card" href={item.href} key={item.href}>
            <NavigationIcon name={item.icon} className="card-icon" />
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <span className="card-link">Open {item.label.toLowerCase()} <span aria-hidden="true">→</span></span>
          </Link>)}
        </div>
      </section>
      <p className="preview-note">Interface preview only. Authentication and live application data are not connected.</p>
    </div>
  );
}