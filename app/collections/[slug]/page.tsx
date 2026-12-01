import { notFound, redirect } from "next/navigation";

const COLLECTION_DESTINATIONS: Record<string, string> = {
  "organic-groceries": "/organic",
  "sustainable-home": "/marketplace?category=Eco-Home",
  "ethical-fashion": "/marketplace?category=Personal%20Care",
  "bulk-pantry": "/groceries",
};

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = COLLECTION_DESTINATIONS[slug];
  if (!destination) notFound();
  redirect(destination);
}
