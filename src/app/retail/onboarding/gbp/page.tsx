'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Store,
  MapPin,
  Users,
  Image as ImageIcon,
  Upload,
  Plus,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  Globe,
  Tag,
} from 'lucide-react';

export default function RetailGbpOnboardingPage() {
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [primaryCategory, setPrimaryCategory] = useState('Clothing Store');
  const [serviceArea, setServiceArea] = useState('');
  const [productInput, setProductInput] = useState('');
  const [products, setProducts] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [hasExistingGbp, setHasExistingGbp] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const addItem = (
    value: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    setValue: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
    }
    setValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Store Registration Saved</h2>
          <p className="mt-2 text-sm text-slate-600">
            <strong>{storeName || 'Your retail store'}</strong> is ready for GBP optimization in{' '}
            <strong>{serviceArea || 'your target area'}</strong>.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/dashboard?brand=retail"
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold transition-colors"
            >
              Go to Retail Dashboard →
            </Link>
            <Link
              href="/retail/onboarding"
              className="text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              ← Back to Onboarding Types
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 mb-3">
          <Store className="h-3.5 w-3.5 text-amber-600" />
          <span className="text-[11px] font-extrabold text-amber-700 tracking-wider uppercase">
            Retail &amp; Store Setup
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
          Store Intake Registry
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Provide your store details, upload branding files, and link your Google profile so our team can optimize your presence on Google Maps.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8"
      >
        {/* 1. Store Identity */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-amber-700 font-extrabold text-sm">
            <Store className="h-4 w-4" />
            <span>Store Identity</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Official Store / Showroom Name
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g., Royal Silk &amp; Menswear"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Must exactly match your store signboard to pass Google Business verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Contact Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="store@example.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Store Phone Number
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Website URL (Optional)
            </label>
            <div className="relative">
              <Globe className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://www.example.com"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </section>

        {/* 2. Location & Categorization */}
        <section className="space-y-4 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 text-amber-700 font-extrabold text-sm">
            <MapPin className="h-4 w-4" />
            <span>Location &amp; Categorization</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Primary Google Category
              </label>
              <select
                value={primaryCategory}
                onChange={(e) => setPrimaryCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-amber-500"
              >
                <option value="Clothing Store">Clothing Store</option>
                <option value="Men's Clothing Store">Men&apos;s Clothing Store</option>
                <option value="Women's Clothing Store">Women&apos;s Clothing Store</option>
                <option value="Boutique">Boutique</option>
                <option value="Shoe Store">Shoe Store</option>
                <option value="Jewelry Store">Jewelry Store</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Target Location / City Area
              </label>
              <input
                type="text"
                value={serviceArea}
                onChange={(e) => setServiceArea(e.target.value)}
                placeholder="e.g., Sai Nagar, Anantapur"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Popular Products / Collections Offered
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={productInput}
                  onChange={(e) => setProductInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addItem(productInput, products, setProducts, setProductInput);
                    }
                  }}
                  placeholder="e.g., Ethnic Wear, Mens Formal, Sarees"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>
              <button
                type="button"
                onClick={() => addItem(productInput, products, setProducts, setProductInput)}
                className="px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {products.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {products.map((p) => (
                  <span key={p} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              SEO Target Keywords <span className="text-[10px] font-normal text-slate-400">(Optional)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addItem(keywordInput, keywords, setKeywords, setKeywordInput);
                  }
                }}
                placeholder="e.g., best clothing store in Anantapur, mens wear near me"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => addItem(keywordInput, keywords, setKeywords, setKeywordInput)}
                className="px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {keywords.map((k) => (
                  <span key={k} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {k}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. Creative & Media Assets */}
        <section className="space-y-4 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 text-amber-700 font-extrabold text-sm">
            <ImageIcon className="h-4 w-4" />
            <span>Creative &amp; Media Assets</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['Store Logo', 'Storefront Facade Photo', 'Interior / Display Photo', 'Team / Staff Photo'].map((label) => (
              <label
                key={label}
                className="border-2 border-dashed border-slate-200 hover:border-amber-300 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
              >
                <Upload className="h-5 w-5 text-slate-400 mb-2" />
                <span className="text-xs font-bold text-slate-700">{label}</span>
                <span className="text-[11px] text-slate-400 mt-0.5">PNG, JPG up to 5MB</span>
                <input type="file" accept="image/*" className="hidden" />
              </label>
            ))}
          </div>
        </section>

        <label className="flex items-start gap-2.5 text-xs text-slate-700 pt-2">
          <input
            type="checkbox"
            checked={hasExistingGbp}
            onChange={(e) => setHasExistingGbp(e.target.checked)}
            className="mt-0.5 rounded border-slate-300"
          />
          <span>
            <strong>We already have a Google Business Profile (GBP) listing</strong> — Keep this checked to link your existing Google listing.
          </span>
        </label>

        <button
          type="submit"
          className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Submit Registration</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
