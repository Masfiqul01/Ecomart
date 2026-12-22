import type { Metadata } from "next";
import { BadgeCheck, Star, Store } from "lucide-react";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import { fetchTopVendors, type TopVendor } from "@/services/public-vendor.service";

export const metadata: Metadata = {
  title: "Our Vendors",
  description:
    "Meet the independent sellers on EcoMarket — browse verified vendor shops, ratings and product counts.",
  alternates: { canonical: "/vendors" },
  openGraph: {
    title: "Our Vendors | EcoMarket",
    description:
      "Meet the independent sellers on EcoMarket — browse verified vendor shops, ratings and product counts.",
    type: "website",
    url: "/vendors",
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Vendors | EcoMarket",
    description:
      "Meet the independent sellers on EcoMarket — browse verified vendor shops, ratings and product counts.",
  },
};

function VendorAvatar({ vendor }: { vendor: TopVendor }) {
  const imageUrl = vendor.logoUrl ?? vendor.coverImageUrl;
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={`${vendor.shopName}'s logo`}
        width={56}
        height={56}
        className="h-14 w-14 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary-container text-lg font-semibold text-primary"
    >
      {vendor.shopName.charAt(0).toUpperCase()}
    </div>
  );
}

function VendorDirectoryCard({ vendor }: { vendor: TopVendor }) {
  return (
    <Link
      href={`/vendors/${vendor.slug}`}
      aria-label={`View ${vendor.shopName}'s shop`}
      className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="flex items-center gap-4">
        <VendorAvatar vendor={vendor} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-base font-semibold text-foreground">
              {vendor.shopName}
            </h2>
            {vendor.verificationStatus === "approved" && (
              <BadgeCheck aria-label="Verified vendor" className="h-4 w-4 shrink-0 text-primary" />
            )}
          </div>
          <p className="truncate text-sm text-on-surface-variant">
            {vendor.bio || "EcoMarket vendor"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-on-surface-variant">
        <span className="flex items-center gap-1">
          <Star aria-hidden="true" className="h-4 w-4 fill-primary text-primary" />
          {vendor.avgRating.toFixed(1)} ({vendor.reviewCount} reviews)
        </span>
        <span>
          {vendor.productCount} product{vendor.productCount === 1 ? "" : "s"}
        </span>
      </div>
    </Link>
  );
}

export default async function VendorsPage() {
  let vendors: TopVendor[] = [];
  try {
    vendors = await fetchTopVendors(48);
  } catch {
    // A data outage shows the empty state below instead of an error page.
    vendors = [];
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">EcoMarket</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Our vendors</h1>
          <p className="mt-2 max-w-2xl text-on-surface-variant">
            Independent sellers bringing sustainable products to EcoMarket. Open a shop to see
            everything they offer.
          </p>
        </header>

        {vendors.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container"
            >
              <Store className="h-8 w-8 text-primary" />
            </div>
            <p className="max-w-md text-base font-medium text-on-surface-variant">
              No vendor shops are available right now. Browse the marketplace instead.
            </p>
            <Link
              href="/marketplace"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((vendor) => (
              <VendorDirectoryCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
