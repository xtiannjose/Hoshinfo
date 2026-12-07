import { notFound } from "next/navigation";

import { ogCard, ogSize } from "@/components/og-card";
import { getSite, readProjects } from "@/content";

export function generateStaticParams() {
  return readProjects().map((project) => ({ slug: project.slug }));
}

// The alt says what the card shows, the project's name and tagline, rather than describing the template (audit
// PERF-SEO-5). A per-project alt needs generateImageMetadata, which adds the id to the image's address.
export function generateImageMetadata({ params }: { params: { slug: string } }) {
  const project = readProjects().find((p) => p.slug === params.slug);
  return project ? [{ id: "card", alt: `${project.name}: ${project.tagline}`, size: ogSize, contentType: "image/png" }] : [];
}

// A case study's link preview: the project's name and tagline.
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = readProjects().find((p) => p.slug === slug);
  if (!project) notFound();
  const site = getSite();
  return ogCard({ label: "Case study", title: project.name, line: project.tagline, footer: `${site.name}, ${site.role}` });
}
