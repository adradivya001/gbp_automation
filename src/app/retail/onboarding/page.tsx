'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Globe,
  Zap,
  ShieldCheck,
  Sparkles,
  Star,
  MessageSquare,
  Store,
  ArrowLeft,
} from 'lucide-react';

export default function RetailOnboardingHub() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-3xl text-center relative z-10 mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 shadow-2xs mb-4">
          <Store className="h-3.5 w-3.5 text-amber-600" />
          <span className="text-xs font-extrabold text-amber-700 tracking-wider uppercase">
            Retail &amp; Local Store Portal
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
          Select Onboarding Type
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-xl mx-auto font-medium">
          Choose your retail store or showroom onboarding service below.
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-6xl relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Google Business Profile (GBP) */}
        <Link
          href="/retail/onboarding/gbp"
          className="group bg-white border border-slate-200 hover:border-amber-300 rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="p-3 bg-slate-900 text-white rounded-2xl">
                <MapPin className="h-6 w-6" />
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> Local SEO
              </span>
            </div>

            <h2 className="text-xl font-black text-slate-900 group-hover:text-amber-600 transition-colors">
              Google Business Profile (GBP)
            </h2>
            <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Maps Ranking &amp; AI Post Automation
            </p>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Verify your store location on Google Maps, link your live OAuth credentials, and activate automated weekly AI-generated posts, Q&amp;A seeding, and review management.
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700 font-semibold">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
                Live Google Maps Store Verification
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-600 shrink-0" />
                Weekly AI Offer &amp; Collection Posts
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                Shopper Search FAQ &amp; Keyword Optimization
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-slate-900 group-hover:text-amber-600 transition-colors">
            <span>Start GBP Onboarding</span>
            <span>→</span>
          </div>
        </Link>

        {/* Card 2: Website Development */}
        <Link
          href="/retail/onboarding/website"
          className="group bg-white border border-slate-200 hover:border-amber-300 rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="p-3 bg-slate-900 text-white rounded-2xl">
                <Globe className="h-6 w-6" />
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Custom Web
              </span>
            </div>

            <h2 className="text-xl font-black text-amber-600">
              Website Development
            </h2>
            <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Storefront &amp; Catalog Intake
            </p>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Design a modern, responsive website for your store or showroom. Provide your branding preferences, product categories, store locations, and domain details.
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700 font-semibold">
              <li className="flex items-center gap-2">
                <Store className="h-4 w-4 text-amber-600 shrink-0" />
                Product Collections &amp; Lookbook Setup
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-600 shrink-0" />
                Store Hours, Directions &amp; Inquiry Forms
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500 shrink-0" />
                Local SEO &amp; Schema Markup Ready
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-slate-900 group-hover:text-amber-600 transition-colors">
            <span>Start Website Onboarding</span>
            <span>→</span>
          </div>
        </Link>

        {/* Card 3: WhatsApp & Meta Automation */}
        <Link
          href="/retail/onboarding/whatsapp"
          className="group bg-white border border-slate-200 hover:border-amber-300 rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="p-3 bg-amber-600 text-white rounded-2xl">
                <Zap className="h-6 w-6" />
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> AI Chatbot
              </span>
            </div>

            <h2 className="text-xl font-black text-slate-900 group-hover:text-amber-600 transition-colors">
              WhatsApp &amp; Meta Automation
            </h2>
            <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Customer Engagement &amp; Reviews
            </p>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Configure AI Chatbots, WhatsApp Cloud API, Meta Business Manager, and automated 5-Star Google Review invitations for your retail store.
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700 font-semibold">
              <li className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-amber-600 shrink-0" />
                Meta WABA &amp; API Credentials
              </li>
              <li className="flex items-center gap-2">
                <Store className="h-4 w-4 text-amber-600 shrink-0" />
                Product Catalog &amp; Offer Broadcasts
              </li>
              <li className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-500 shrink-0" />
                Automated Google Review Collection
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-slate-900 group-hover:text-amber-600 transition-colors">
            <span>Start WhatsApp Automation</span>
            <span>→</span>
          </div>
        </Link>
      </div>

      <div className="mt-10 text-center relative z-10">
        <Link
          href="/"
          className="text-xs font-bold text-slate-500 hover:text-slate-900 underline underline-offset-4 transition-colors"
        >
          ← Back to Brand Selector
        </Link>
      </div>
    </div>
  );
}
