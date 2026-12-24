"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Play, ShieldCheck, Store, Users } from "lucide-react";

const stats = [
  { icon: Users, value: "Happy", label: "Customers" },
  { icon: Store, value: "Trusted", label: "Sellers" },
  { icon: ShieldCheck, value: "Secure", label: "Shopping" },
];

export default function ReferenceStorefrontHero() {
  return (
    <section aria-label="Featured marketplace offer" className="relative overflow-hidden bg-gradient-to-r from-white via-[#f4fbf2] to-[#dff3df]">
      {/* soft leaf-like shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-16 h-64 w-40 rotate-[24deg] rounded-[100%] bg-[#cdeed2]/70 blur-[1px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-24 h-[560px] w-[62%] rounded-bl-[55%] bg-gradient-to-br from-[#35c759] via-[#0a9b3c] to-[#056b28] opacity-95 lg:w-[54%]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-10 h-[480px] w-[58%] rounded-bl-[55%] border-[28px] border-white/25 lg:w-[50%]" />

      <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-6 px-4 pb-10 pt-8 sm:px-6 lg:min-h-[430px] lg:grid-cols-[0.92fr_1.08fr] lg:px-10 lg:py-10">
        <div className="animate-fade-up relative z-10 order-2 lg:order-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#123524] shadow-sm ring-1 ring-green-100">
            Welcome to EcoMarket 🚀
          </span>
          <h1 className="mt-4 text-[44px] font-black leading-[1.02] tracking-tight text-[#101812] sm:text-6xl lg:text-[68px]">
            Buy More,<br />
            <span className="text-[#078233]">Save More!</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] font-medium leading-6 text-[#33463a] sm:text-base">
            Your trusted multi-vendor marketplace<br className="hidden sm:block" /> for the best products and deals.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/marketplace" className="group inline-flex items-center gap-2 rounded-full bg-[#0a9b3c] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-600/30 transition-all hover:-translate-y-0.5 hover:bg-[#078233]">
              Start Shopping <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/deals" className="inline-flex items-center gap-2 rounded-full bg-white/90 px-5 py-3 text-sm font-bold text-[#123524] shadow-sm ring-1 ring-green-100 transition-all hover:-translate-y-0.5 hover:text-[#078233]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#123524]"><Play aria-hidden="true" className="ml-0.5 h-3 w-3 fill-current" /></span>
              Watch Video
            </Link>
          </div>
          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <Icon aria-hidden="true" className="h-7 w-7 text-[#078233]" />
                <div className="leading-tight">
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-base font-black text-[#101812]">{value}</dd>
                  <dd className="text-[11px] font-medium text-[#5b6b60]">{label}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div className="animate-fade-up relative z-10 order-1 mx-auto h-[300px] w-full max-w-[640px] sm:h-[360px] lg:order-2 lg:h-[400px]">
          {/* product pedestals */}
          <div aria-hidden="true" className="absolute bottom-8 left-[4%] h-16 w-[38%] rounded-[50%] bg-white shadow-[0_18px_30px_rgba(0,60,25,0.25)]" />
          <div aria-hidden="true" className="absolute bottom-4 right-[2%] h-20 w-[46%] rounded-[50%] bg-white shadow-[0_18px_30px_rgba(0,60,25,0.25)]" />
          <div className="absolute bottom-16 left-[6%] h-[62%] w-[34%] overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/70">
            <Image src="/home/component4-im1.jpg" alt="Featured marketplace product" fill priority sizes="(min-width:1024px) 22vw, 34vw" className="object-cover" />
          </div>
          <div className="absolute bottom-20 left-[38%] h-[78%] w-[34%] overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/80">
            <Image src="/home/component1.png" alt="Fresh products from EcoMarket sellers" fill priority sizes="(min-width:1024px) 22vw, 34vw" className="object-cover" />
          </div>
          <div className="absolute bottom-14 right-[3%] h-[58%] w-[30%] overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/70">
            <Image src="/home/component4-im2.jpg" alt="Popular marketplace pick" fill priority sizes="(min-width:1024px) 20vw, 30vw" className="object-cover" />
          </div>
          <div className="animate-float absolute right-0 top-0 flex h-24 w-24 rotate-6 flex-col items-center justify-center rounded-full bg-[#12b76a] text-center text-white shadow-xl ring-4 ring-white/50 sm:h-28 sm:w-28" style={{ clipPath: "polygon(50% 0%, 61% 8%, 74% 4%, 79% 16%, 92% 16%, 92% 29%, 100% 38%, 94% 50%, 100% 62%, 92% 71%, 92% 84%, 79% 84%, 74% 96%, 61% 92%, 50% 100%, 39% 92%, 26% 96%, 21% 84%, 8% 84%, 8% 71%, 0% 62%, 6% 50%, 0% 38%, 8% 29%, 8% 16%, 21% 16%, 26% 4%, 39% 8%)" }}>
            <span className="text-[11px] font-bold leading-tight">Special<br />Offer</span>
            <span className="text-xl font-black leading-tight sm:text-2xl">25% OFF</span>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="relative z-10 hidden justify-center gap-1.5 pb-4 lg:flex">
        <span className="h-2 w-6 rounded-full bg-[#0a9b3c]" /><span className="h-2 w-2 rounded-full bg-[#9fc7a8]" /><span className="h-2 w-2 rounded-full bg-[#9fc7a8]" /><span className="h-2 w-2 rounded-full bg-[#9fc7a8]" />
      </div>
      <span aria-hidden="true" className="absolute left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#123524] shadow lg:flex"><ChevronLeft className="h-5 w-5" /></span>
      <span aria-hidden="true" className="absolute right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#123524] shadow lg:flex"><ChevronRight className="h-5 w-5" /></span>
    </section>
  );
}
