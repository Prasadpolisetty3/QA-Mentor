import { notFound } from "next/navigation";
import { sectionContent } from "@/lib/navigation";

export default async function WorkspaceSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const content = sectionContent[section];
  if (!content) notFound();
  return <div className="page-stack">
    <section className="page-heading"><h1>{content.title}</h1><p>{content.description}</p></section>
    <section className="empty-panel" aria-labelledby="placeholder-title">
      <h2 id="placeholder-title">Workspace preview</h2>
      <p>This page is a UI foundation. Application data and actions are unavailable until backend integration is approved.</p>
    </section>
  </div>;
}