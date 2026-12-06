"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Headphones, Leaf, LockKeyhole, Truck, Zap } from "lucide-react";

const benefits = [
  { icon: Truck, title: "Free shipping", text: "On orders over ৳5,000" },
  { icon: LockKeyhole, title: "Secure payments", text: "100% secure checkout" },
  { icon: Leaf, title: "Easy returns", text: "30-day return policy" },
  { icon: Headphones, title: "24/7 support", text: "Always here to help" },
];

export default function ReferenceStorefrontHero() {
  return (
    <>
      <div className="bg-[#171717] px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 overflow-hidden whitespace-nowrap sm:justify-between">
          <span>🚚 Free worldwide shipping over ৳5,000</span>
          <Link href="/deals#flash-sales" className="text-[#ffb08f] transition-colors hover:text-white">🔥 Summer sale up to 70% off</Link>
          <Link href="/deals#flash-sales" className="hidden text-[#ffd45c] sm:inline-flex">⚡ Limited-time flash deals</Link>
        </div>
      </div>

      <section className="overflow-hidden bg-[#faf8f4] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12">
          <div className="animate-fade-up order-2 space-y-5 lg:order-1">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary"><Zap className="h-4 w-4 fill-current" /> Trending now</span>
            <h1 className="max-w-xl text-5xl font-black leading-[0.95] tracking-[-0.06em] text-primary sm:text-6xl lg:text-7xl">Shop better.<br /><span className="text-primary-container">Live greener.</span></h1>
            <p className="max-w-md text-base leading-7 text-on-surface-variant sm:text-lg">Discover beautiful, ethical products from trusted local sellers—curated for a more conscious lifestyle.</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/marketplace" className="group inline-flex items-center gap-2 rounded-xl bg-[#df5b31] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#df5b31]/20 transition-all hover:-translate-y-1 hover:bg-[#c94e29]">Shop now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
              <Link href="/deals#flash-sales" className="inline-flex items-center rounded-xl border border-[#d8d0c7] bg-white px-5 py-3 text-sm font-bold text-[#262626] transition-all hover:-translate-y-1 hover:border-[#df5b31]">Explore flash deals</Link>
            </div>
            <div className="flex items-center gap-3 pt-2 text-xs text-primary"><div className="flex -space-x-2"><span className="h-7 w-7 rounded-full border-2 border-[#faf8f4] bg-[#d7a37d]" /><span className="h-7 w-7 rounded-full border-2 border-[#faf8f4] bg-[#7c9e75]" /><span className="h-7 w-7 rounded-full border-2 border-[#faf8f4] bg-[#e4c07b]" /></div><span>Loved by conscious shoppers worldwide</span></div>
          </div>

          <div className="animate-fade-up relative order-1 min-h-[390px] sm:min-h-[520px] lg:order-2">
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-[#dbe8d8] shadow-2xl shadow-[#53634e]/10"><Image src="/home/component1.png" alt="Fresh produce from an EcoMarket farm" fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover object-center transition-transform duration-[1200ms] hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-tr from-[#183b2a]/35 via-transparent to-white/10" /></div>
            <div className="animate-float absolute left-3 top-5 rounded-2xl border border-white/70 bg-white/95 p-3 text-primary shadow-xl backdrop-blur sm:left-6 sm:top-8"><BadgeCheck className="mb-2 h-5 w-5 text-primary" /><p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Verified</p><p className="text-sm font-bold text-primary">Eco-sellers</p></div>
            <div className="animate-float-delayed absolute bottom-5 right-3 rounded-2xl border border-white/70 bg-white/95 p-3 text-primary shadow-xl backdrop-blur sm:bottom-8 sm:right-6"><p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Fresh today</p><p className="text-base font-black text-primary">Farm-to-home</p><p className="mt-1 text-xs text-primary-container">Small choices, big impact</p></div>
          </div>
        </div>
      </section>

      <div className="border-b border-[#e7e2dc] bg-white px-4 py-5 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-5 sm:grid-cols-2 lg:grid-cols-4">{benefits.map(({ icon: Icon, title, text }) => <div key={title} className="flex items-center gap-3 border-[#e7e2dc] sm:border-r sm:last:border-0 sm:px-5 first:pl-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff0e9] text-[#df5b31]"><Icon className="h-5 w-5" /></span><span><strong className="block text-sm text-[#252525]">{title}</strong><span className="text-xs text-[#817b74]">{text}</span></span></div>)}</div>
      </div>
    </>
  );
}

