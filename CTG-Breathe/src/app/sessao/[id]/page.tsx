import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SessionScreen } from "@/components/session/SessionScreen";
import { getBundle } from "@/engines/config";
import { sessions } from "@/data/sessions";

export const dynamicParams = false;

export function generateStaticParams() {
  return sessions.map((s) => ({ id: s.id }));
}

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const b = getBundle(id);
  return b ? { title: `${b.session.name} · ${b.category.name}`, description: b.protocol.summary } : {};
}

export default async function SessionPage({ params }: Params) {
  const { id } = await params;
  if (!getBundle(id)) notFound();
  return <SessionScreen sessionId={id} />;
}
