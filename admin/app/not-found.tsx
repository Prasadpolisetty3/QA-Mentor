import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <h1>Workspace not found</h1>
        <p>This administrative area is not part of the current interface foundation.</p>
      </section>
      <Link className="text-link" href="/">Return to overview</Link>
    </div>
  );
}