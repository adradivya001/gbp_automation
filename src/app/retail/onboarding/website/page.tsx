'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Globe, CheckCircle2, ArrowRight, ArrowLeft, Save, Upload } from 'lucide-react';

const STEPS = [
  '1. Business Essentials',
  '2. Branding & Design',
  '3. Structure & Features',
  '4. Story & Team',
  '5. Media & Content',
  '6. Tech & Booking',
  '7. Marketing & Legal',
  '8. Review & Submit',
];

const RETAIL_PAGES = [
  'Home',
  'About Us',
  'Collections / Catalog',
  'Store Locations',
  'Lookbook / Gallery',
  'Customer Reviews',
  'FAQ',
  'Blog / Style Guide',
  'Offers / Packages',
  'Contact Us',
  'Book Store Visit',
  'Privacy Policy',
  'Terms & Conditions',
  'Careers / Jobs',
  'Custom Page',
];

const RETAIL_MEDIA_CATEGORIES = [
  'Storefront & Facade',
  'Interior & Display',
  'Product Collections',
  'Lookbook & Mannequins',
  'Staff & Team Photos',
  'Billing & Trial Rooms',
  'Festive Offers & Events',
  'Other Store Assets',
];

export default function RetailWebsiteOnboardingPage() {
  const [step, setStep] = useState(0);
  const [storeName, setStoreName] = useState('');
  const [tagline, setTagline] = useState('');
  const [businessType, setBusinessType] = useState('Clothing Store');
  const [yearEst, setYearEst] = useState('2026');
  const [targetAudience, setTargetAudience] = useState('');
  const [description, setDescription] = useState('');
  const [usp, setUsp] = useState('');

  const [primaryColor, setPrimaryColor] = useState('#D97706');
  const [secondaryColor, setSecondaryColor] = useState('#1E293B');
  const [fontStyle, setFontStyle] = useState('Inter / Modern Sans');
  const [inspiration, setInspiration] = useState('');

  const [selectedPages, setSelectedPages] = useState<string[]>(['Home', 'Collections / Catalog', 'FAQ', 'Contact Us']);

  const [story, setStory] = useState('');
  const [mission, setMission] = useState('');
  const [vision, setVision] = useState('');
  const [values, setValues] = useState('');

  const [mediaCounts, setMediaCounts] = useState<Record<string, number>>({});
  const [domain, setDomain] = useState('');
  const [whatsappOrder, setWhatsappOrder] = useState(true);
  const [seoKeywords, setSeoKeywords] = useState('');
  const [returnPolicy, setReturnPolicy] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const togglePage = (page: string) => {
    setSelectedPages((prev) =>
      prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page]
    );
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Website Onboarding Submitted</h2>
          <p className="mt-2 text-sm text-slate-600">
            All 8 phases for <strong>{storeName || 'your retail store'}</strong> have been saved.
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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3 shrink-0">
          <div className="p-2 bg-slate-900 text-white rounded-xl">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-900">Retail Store — Website Onboarding</p>
            <p className="text-[11px] text-slate-500">
              Phase {step + 1} of {STEPS.length}:{' '}
              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold">{STEPS[step]}</span>
            </p>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                idx === step ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/retail/onboarding"
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <button
            type="button"
            onClick={() => alert('Draft saved locally.')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
        </div>
      </header>

      {/* Main Card */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          {step === 0 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Basic Business Information</h1>
                <p className="text-xs text-slate-500 mt-1">Tell us about your retail brand identity and core store operations.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Store / Brand Name *</label>
                  <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="e.g., Royal Silk &amp; Menswear" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tagline / Slogan (Optional)</label>
                    <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="e.g., Timeless Ethnic &amp; Formal Wear" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Business Type</label>
                    <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white">
                      <option value="Clothing Store">Clothing Store</option>
                      <option value="Boutique">Boutique</option>
                      <option value="Showroom">Showroom</option>
                      <option value="Jewelry &amp; Accessories">Jewelry &amp; Accessories</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Year Established</label>
                    <input type="text" value={yearEst} onChange={(e) => setYearEst(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Target Audience</label>
                    <input type="text" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} placeholder="e.g., Families, Wedding Shoppers, Youth" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Short Store Description</label>
                  <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide a brief overview of your store and core collections..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">What makes your store unique? (USP)</label>
                  <textarea rows={2} value={usp} onChange={(e) => setUsp(e.target.value)} placeholder="e.g., Custom tailoring, pure handloom silk, same-day alterations..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Branding &amp; Visuals</h1>
                <p className="text-xs text-slate-500 mt-1">Upload your store logo and define your color palette and font style.</p>
              </div>
              <label className="border-2 border-dashed border-slate-200 hover:border-amber-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer">
                <Upload className="h-5 w-5 text-amber-600 mb-1.5" />
                <span className="text-xs font-bold text-amber-700">Click to upload logo file</span>
                <span className="text-[11px] text-slate-400 mt-0.5">Transparent PNG or high-res JPG recommended</span>
                <input type="file" accept="image/*" className="hidden" />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Primary Brand Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer" />
                    <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Secondary Brand Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer" />
                    <input type="text" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Fonts / Typography Style</label>
                <input type="text" value={fontStyle} onChange={(e) => setFontStyle(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Share websites you like for design inspiration</label>
                <textarea rows={3} value={inspiration} onChange={(e) => setInspiration(e.target.value)} placeholder="Paste URLs of retail or boutique websites whose design, layout, or color schemes you love..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Website Pages Required</h1>
                <p className="text-xs text-slate-500 mt-1">Select all pages you want included in your retail website sitemap:</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {RETAIL_PAGES.map((page) => {
                  const active = selectedPages.includes(page);
                  return (
                    <button
                      key={page}
                      type="button"
                      onClick={() => togglePage(page)}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer transition-colors ${
                        active ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input type="checkbox" checked={active} readOnly className="rounded" />
                      <span>{page}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">About Your Store</h1>
                <p className="text-xs text-slate-500 mt-1">Share your store story, mission, vision, and core values.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Store Story / History</label>
                  <textarea rows={3} value={story} onChange={(e) => setStory(e.target.value)} placeholder="Tell us how your store started, your heritage, and what drives your craftsmanship..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Mission Statement</label>
                    <textarea rows={2} value={mission} onChange={(e) => setMission(e.target.value)} placeholder="e.g., To bring authentic handloom and modern fashion at fair prices..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Vision Statement</label>
                    <textarea rows={2} value={vision} onChange={(e) => setVision(e.target.value)} placeholder="e.g., To be the most trusted clothing destination in the city..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Core Values</label>
                  <input type="text" value={values} onChange={(e) => setValues(e.target.value)} placeholder="e.g., Authentic Fabrics, Honest Pricing, Customer-First Service" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Media &amp; Photo Gallery</h1>
                <p className="text-xs text-slate-500 mt-1">Upload photos for each retail category to build your website image gallery:</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {RETAIL_MEDIA_CATEGORIES.map((cat) => (
                  <div key={cat} className="border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{cat}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                        {mediaCounts[cat] || 0} files
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">
                        {mediaCounts[cat] ? `${mediaCounts[cat]} selected` : 'No photos uploaded'}
                      </span>
                      <label className="px-3 py-1 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer">
                        + Add Photos
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            setMediaCounts((prev) => ({
                              ...prev,
                              [cat]: e.target.files?.length || 0,
                            }))
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Tech &amp; Store Booking</h1>
                <p className="text-xs text-slate-500 mt-1">Domain setup and customer inquiry/WhatsApp ordering options.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Domain Name</label>
                  <input type="text" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="e.g., royalsilkstore.in" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
                <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <input type="checkbox" checked={whatsappOrder} onChange={(e) => setWhatsappOrder(e.target.checked)} className="rounded" />
                  <span>Enable WhatsApp &ldquo;Inquire / Order&rdquo; button on product collections</span>
                </label>
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Marketing &amp; Legal</h1>
                <p className="text-xs text-slate-500 mt-1">Local SEO keywords and store exchange/return policy.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Local SEO Target Keywords</label>
                  <input type="text" value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} placeholder="e.g., best clothing store in Anantapur, silk sarees near me" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Exchange / Return Policy Summary</label>
                  <textarea rows={3} value={returnPolicy} onChange={(e) => setReturnPolicy(e.target.value)} placeholder="e.g., 7-day exchange with original bill and tags intact..." className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
                </div>
              </div>
            </>
          )}

          {step === 7 && (
            <>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Review &amp; Submit</h1>
                <p className="text-xs text-slate-500 mt-1">Confirm your retail website onboarding details before submitting.</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 text-xs space-y-2 text-slate-700">
                <p><strong>Store Name:</strong> {storeName || '—'}</p>
                <p><strong>Business Type:</strong> {businessType}</p>
                <p><strong>Selected Pages:</strong> {selectedPages.join(', ')}</p>
                <p><strong>Domain:</strong> {domain || '—'}</p>
              </div>
            </>
          )}
        </div>

        <div className="w-full max-w-2xl flex items-center justify-between mt-6">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 disabled:opacity-40 cursor-pointer"
          >
            ‹ Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer"
            >
              Submit Onboarding →
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
