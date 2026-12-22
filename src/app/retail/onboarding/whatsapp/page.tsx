'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Zap, Save, Store, Phone, Mail, Globe, Upload, CheckCircle2 } from 'lucide-react';

const STEPS = [
  '1. Store Info',
  '2. Meta & WABA',
  '3. Google Profile',
  '4. Store Hours',
  '5. Collections',
];

export default function RetailWhatsappOnboardingPage() {
  const [step, setStep] = useState(0);
  const [storeName, setStoreName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminRole, setAdminRole] = useState('Store Owner / Manager');
  const [adminPhone, setAdminPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">WhatsApp &amp; Meta Setup Saved</h2>
          <p className="mt-2 text-sm text-slate-600">
            Automation setup for <strong>{storeName || 'your retail store'}</strong> has been recorded.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link href="/dashboard?brand=retail" className="w-full py-3 rounded-2xl bg-slate-900 text-white text-sm font-extrabold">
              Go to Retail Dashboard →
            </Link>
            <Link href="/retail/onboarding" className="text-xs font-bold text-slate-500 hover:text-slate-900">
              ← Back to Onboarding Types
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-amber-600 text-white rounded-xl">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                Retail WhatsApp Automation
              </span>
              <h1 className="text-xl font-black text-slate-900 mt-1">
                AI Chatbot &amp; Meta Business Portal
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => alert('Draft saved locally.')}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Draft
            </button>
            <Link
              href="/retail/onboarding"
              className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50"
            >
              Exit
            </Link>
          </div>
        </div>

        {/* Stepper */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-2 overflow-x-auto shadow-2xs">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                idx === step
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Section Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Store className="h-5 w-5 text-amber-600" />
              <span>Section {step + 1}: {STEPS[step].replace(/^\d+\.\s*/, '')}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Collect foundational store identity, support channels, and primary administrator contact information.
            </p>
          </div>

          {step === 0 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Store / Showroom Name *</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g., Royal Silk &amp; Menswear"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Support Phone Number *</label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Support Email Address *</label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="support@store.com"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Store Physical Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Full street address, building number, city, state, and postal code..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Google Maps Location URL</label>
                <div className="relative">
                  <Globe className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="url"
                    value={mapsUrl}
                    onChange={(e) => setMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <label className="border-2 border-dashed border-slate-200 hover:border-amber-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer">
                <Upload className="h-5 w-5 text-amber-600 mb-1.5" />
                <span className="text-xs font-bold text-slate-700">Drag and drop official store logo or click to browse</span>
                <input type="file" accept="image/*" className="hidden" />
              </label>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                  Primary Contact Person (Administrator)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Contact Person Name"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    value={adminRole}
                    onChange={(e) => setAdminRole(e.target.value)}
                    placeholder="Store Owner / Manager"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                  <input
                    type="tel"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-sm text-slate-600">
              Configure <strong>{STEPS[step]}</strong> for <strong>{storeName || 'your retail store'}</strong>.
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 disabled:opacity-40 cursor-pointer"
            >
              ← Previous Section
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer"
              >
                Next Section →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
              >
                Submit Setup →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
