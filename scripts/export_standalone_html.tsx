import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'fs';
import path from 'path';
import { Navbar, NavView } from '../src/components/Navbar';
import { Footer } from '../src/components/Footer';
import { HomeView } from '../src/views/HomeView';
import { ChannelListView } from '../src/views/ChannelListView';
import { DevicesView } from '../src/views/DevicesView';
import { GuideView } from '../src/views/GuideView';
import { ContactView } from '../src/views/ContactView';
import { FreeTrialModal } from '../src/components/FreeTrialModal';
import { CheckoutModal } from '../src/components/CheckoutModal';
import { CONTACT_INFO, PLANS } from '../src/data/pricing';
import { CHANNELS, CHANNEL_CATEGORIES } from '../src/data/channels';
import { DEVICES } from '../src/data/devices';

const exportDir = path.resolve('website-export');

const pages: {
  view: NavView;
  filename: string;
  title: string;
  description: string;
  canonicalPath: string;
}[] = [
  {
    view: 'home',
    filename: 'index.html',
    title: 'British Sports IPTV | 4K Live Sports & UK TV Streaming | Free 6h Trial',
    description: 'Watch 20,000+ UK & international live sports channels, Premier League, movies, and TV in 4K Ultra HD with instant activation and zero buffering on Firestick, Smart TV, and mobile.',
    canonicalPath: '',
  },
  {
    view: 'pricing',
    filename: 'pricing.html',
    title: 'Subscription Pricing Plans | British Sports IPTV UK 2026',
    description: 'Compare British Sports IPTV subscription plans: 3 Month (£19.99), 6 Month (£29.99), 12 Month (£45), and Lifetime Deal (£350). Fast UK sports servers with 4K streams.',
    canonicalPath: 'pricing.html',
  },
  {
    view: 'channels',
    filename: 'channel-list.html',
    title: '20,000+ UK & Global Channel List | British Sports IPTV',
    description: 'Browse the complete 20,000+ live TV channel directory. Sky Sports, TNT Sports, Premier League 4K, UK Entertainment, Sky Cinema, and international networks.',
    canonicalPath: 'channel-list.html',
  },
  {
    view: 'devices',
    filename: 'devices.html',
    title: 'IPTV Device Setup Guides | Firestick, Smart TV, Android & Apple TV',
    description: 'Learn how to install British Sports IPTV on Amazon Fire TV Stick, Samsung/LG Smart TVs, Android Box, Apple TV, PC, and MAG in under 3 minutes.',
    canonicalPath: 'devices.html',
  },
  {
    view: 'guide',
    filename: 'iptv-guide.html',
    title: 'IPTV Beginner & Optimization Guide | British Sports IPTV UK',
    description: 'Master your IPTV streaming: Xtream Codes vs M3U playlists, EPG TV guide setup, buffer-free WiFi optimization, and UK ISP throttling solutions.',
    canonicalPath: 'iptv-guide.html',
  },
  {
    view: 'contact',
    filename: 'contact.html',
    title: '24/7 UK Support & WhatsApp Contact | British Sports IPTV',
    description: `Contact British Sports IPTV support 24/7 via WhatsApp (${CONTACT_INFO.whatsappNumber}), Telegram (@${CONTACT_INFO.telegramUsername}), or email for instant activation and technical assistance.`,
    canonicalPath: 'contact.html',
  },
];

// Helper to render view
function renderView(view: NavView) {
  const dummyFn = () => {};
  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col font-sans">
      <Navbar
        currentView={view}
        onNavigate={dummyFn}
        onOpenTrialModal={dummyFn}
        currency="GBP"
        onCurrencyChange={dummyFn}
      />
      <main className="flex-1">
        {view === 'home' || view === 'pricing' ? (
          <HomeView
            onNavigate={dummyFn}
            onOpenTrialModal={dummyFn}
            onSelectPlan={dummyFn}
            currency="GBP"
          />
        ) : null}
        {view === 'channels' ? (
          <ChannelListView onOpenTrialModal={dummyFn} />
        ) : null}
        {view === 'devices' ? (
          <DevicesView onOpenTrialModal={dummyFn} />
        ) : null}
        {view === 'guide' ? (
          <GuideView onOpenTrialModal={dummyFn} />
        ) : null}
        {view === 'contact' ? <ContactView /> : null}
      </main>
      <Footer onNavigate={dummyFn} onOpenTrialModal={dummyFn} />
    </div>
  );
}

// Standalone Modals HTML
const standaloneModalsHtml = `
<!-- Standalone Interactive Free Trial Modal -->
<div id="trial-modal" style="display:none;" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
  <div class="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
    <div class="px-6 py-5 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-b border-slate-800 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div>
          <h3 class="text-base font-bold text-white">Free 6-Hour UK IPTV Trial</h3>
          <p class="text-xs text-slate-400">20,000+ Channels · Full 4K Sports · Zero Payment</p>
        </div>
      </div>
      <button data-close-modal class="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>

    <div class="p-6">
      <form id="trial-form" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">1. Which device will you use?</label>
          <select id="trial-device-select" class="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500">
            <option value="Amazon Firestick / Fire TV">Amazon Firestick / Fire TV (Recommended)</option>
            <option value="Samsung Smart TV (Tizen)">Samsung Smart TV (Tizen)</option>
            <option value="LG Smart TV (webOS)">LG Smart TV (webOS)</option>
            <option value="Android TV / Nvidia Shield">Android TV / Nvidia Shield</option>
            <option value="Apple TV 4K / iOS">Apple TV 4K / iOS (iPhone/iPad)</option>
            <option value="Windows PC / Mac">Windows PC / Mac</option>
            <option value="MAG Box / STB">MAG Box / Formuler STB</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">2. Preferred IPTV Player App</label>
          <select id="trial-app-select" class="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500">
            <option value="IPTV Smarters Pro">IPTV Smarters Pro (Standard & Easy)</option>
            <option value="TiviMate IPTV Player">TiviMate IPTV Player (Best for Firestick/Android)</option>
            <option value="IBO Player">IBO Player (Best for Samsung/LG Smart TVs)</option>
            <option value="XCIPTV Player">XCIPTV Player</option>
            <option value="I need recommendations">I need recommendations from support</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-300 mb-1.5">3. WhatsApp or Contact Number</label>
          <input id="trial-contact-input" type="text" placeholder="e.g. +44 7418 378240 or WhatsApp number" class="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" />
        </div>

        <div class="pt-2 flex flex-col gap-2.5">
          <a id="trial-wa-btn" href="https://wa.me/447418378240?text=Hello%20British%20Sports%20IPTV%20team!%20I%20want%20a%20Free%206-Hour%20Trial." target="_blank" rel="noopener noreferrer" class="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-center text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30">
            <span>Instant Trial via WhatsApp (+44 7418 378240)</span>
          </a>
          <button type="submit" class="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-center text-xs">
            Generate Trial Reference Code
          </button>
        </div>
      </form>

      <div id="trial-success" style="display:none;" class="text-center py-4 space-y-4">
        <div class="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
          <svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        </div>
        <h4 class="text-lg font-bold text-white">Your Trial Slot Is Reserved!</h4>
        <p class="text-xs text-slate-400">Click below to open WhatsApp with your trial details and receive your M3U and Xtream login instantly:</p>
        <a href="https://wa.me/447418378240?text=Hello%20British%20Sports%20IPTV%20team!%20I%20requested%20a%206-hour%20trial%20on%20the%20website.%20Please%20send%20my%20login%20details." target="_blank" rel="noopener noreferrer" class="block w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-center text-sm shadow-lg">
          Open WhatsApp to Receive Login
        </a>
      </div>
    </div>
  </div>
</div>

<!-- Standalone Interactive Checkout Modal -->
<div id="checkout-modal" style="display:none;" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
  <div class="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
    <div class="px-6 py-5 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-b border-slate-800 flex items-center justify-between">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-blue-400">Order Subscription</span>
        <h3 id="checkout-plan-title" class="text-lg font-bold text-white mt-0.5">6 Months — Premium Plan</h3>
      </div>
      <button data-close-modal class="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>

    <div class="p-6 space-y-5">
      <div class="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
        <div>
          <span class="text-xs text-slate-400 block">Subscription Total</span>
          <div id="checkout-price-display" class="text-2xl font-black text-white font-mono">
            £29.99 / 6 months
          </div>
        </div>
        <div class="text-right text-xs text-emerald-400 font-semibold">
          Instant 2-Min Activation
        </div>
      </div>

      <a id="checkout-wa-btn" href="https://wa.me/447418378240?text=Hello%20British%20Sports%20IPTV%20team!%20I%20want%20to%20order%20the%20Premium%20Plan.%20Please%20send%20payment%20options." target="_blank" rel="noopener noreferrer" class="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-center text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30">
        <span>Order via WhatsApp (+44 7418 378240)</span>
      </a>
      <p class="text-[11px] text-center text-slate-500">
        🔒 48h Money-back guarantee · 100% secure direct dispatch
      </p>
    </div>
  </div>
</div>

<!-- Floating WhatsApp & Telegram Quick Dial Buttons -->
<div class="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
  <a href="https://t.me/RanafaisalSKP" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 group relative" aria-label="Join Telegram @RanafaisalSKP">
    <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
  </a>
  <a href="https://wa.me/447418378240" target="_blank" rel="noopener noreferrer" class="w-13 h-13 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-xl shadow-emerald-900/40 flex items-center justify-center transition-all hover:scale-105 active:scale-95 group relative" aria-label="Chat on WhatsApp +447418378240">
    <svg class="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
    <span class="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 border-2 border-slate-900 rounded-full"></span>
  </a>
</div>
`;

pages.forEach((page) => {
  let rendered = renderToString(renderView(page.view));

  // Fix image paths: replace /src/assets/images/ with ./assets/images/
  rendered = rendered.replace(/\/src\/assets\/images\//g, './assets/images/');
  // Fix any root image links
  rendered = rendered.replace(/src="\/src\/assets\/images\/([^"]+)"/g, 'src="./assets/images/$1"');

  // Convert internal navigation triggers to direct HTML links
  rendered = rendered.replace(/onNavigate\('pricing'\)/g, "window.location.href='pricing.html'");
  rendered = rendered.replace(/onNavigate\('channels'\)/g, "window.location.href='channel-list.html'");
  rendered = rendered.replace(/onNavigate\('devices'\)/g, "window.location.href='devices.html'");
  rendered = rendered.replace(/onNavigate\('guide'\)/g, "window.location.href='iptv-guide.html'");
  rendered = rendered.replace(/onNavigate\('faq'\)/g, "window.location.href='index.html#faq-section'");
  rendered = rendered.replace(/onNavigate\('contact'\)/g, "window.location.href='contact.html'");
  rendered = rendered.replace(/onNavigate\('home'\)/g, "window.location.href='index.html'");

  // Add data attributes to plan buttons for standalone interactive script
  rendered = rendered.replace(/Select Starter Plan/g, 'Select Starter Plan');

  const fullHtml = `<!doctype html>
<html lang="en-GB" prefix="og: https://ogp.me/ns#">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5, viewport-fit=cover" />
    <title>${page.title}</title>
    <meta name="description" content="${page.description}" />
    <meta name="keywords" content="British Sports IPTV, British IPTV, Best IPTV UK 2026, Premier League 4K, UK sports streaming, IPTV Firestick UK, 4K IPTV UK, IPTV trial UK, Sky Sports IPTV, TNT Sports IPTV, TiviMate UK, IPTV Smarters UK" />
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
    <meta name="theme-color" content="#0B1120" />
    <meta name="language" content="en-GB" />
    <meta name="geo.region" content="GB" />
    <meta name="geo.placename" content="London, United Kingdom" />

    <!-- Canonical -->
    <link rel="canonical" href="https://britishsportsiptv.com/${page.canonicalPath}" />

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />

    <!-- OpenGraph Social Cards -->
    <meta property="og:locale" content="en_GB" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="British Sports IPTV" />
    <meta property="og:url" content="https://britishsportsiptv.com/${page.canonicalPath}" />
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:image" content="./assets/images/hero_premier_league.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <!-- Twitter / X Cards -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@RanafaisalSKP" />
    <meta name="twitter:creator" content="@RanafaisalSKP" />
    <meta name="twitter:title" content="${page.title}" />
    <meta name="twitter:description" content="${page.description}" />
    <meta name="twitter:image" content="./assets/images/hero_premier_league.jpg" />

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap" rel="stylesheet">

    <!-- Standalone Compiled Tailwind CSS -->
    <link rel="stylesheet" href="./assets/css/style.css">

    <!-- Schema.org JSON-LD Structured Data -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://britishsportsiptv.com/#organization",
          "name": "British Sports IPTV",
          "url": "https://britishsportsiptv.com/",
          "telephone": "${CONTACT_INFO.whatsappNumber}",
          "sameAs": [
            "${CONTACT_INFO.telegramUrl}"
          ],
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "${CONTACT_INFO.whatsappNumber}",
            "contactType": "customer service",
            "areaServed": "GB",
            "availableLanguage": ["English", "Arabic", "French"]
          }
        },
        {
          "@type": "WebSite",
          "@id": "https://britishsportsiptv.com/#website",
          "url": "https://britishsportsiptv.com/",
          "name": "British Sports IPTV",
          "inLanguage": "en-GB"
        },
        {
          "@type": "Product",
          "name": "British Sports IPTV 4K Subscription",
          "description": "${page.description}",
          "brand": {
            "@type": "Brand",
            "name": "British Sports IPTV"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "reviewCount": "1420"
          },
          "offers": {
            "@type": "AggregateOffer",
            "lowPrice": "19.99",
            "highPrice": "350.00",
            "priceCurrency": "GBP",
            "offerCount": "4"
          }
        }
      ]
    }
    </script>
  </head>
  <body class="bg-[#0B1120] text-slate-100 antialiased font-sans selection:bg-blue-600 selection:text-white">
    <div id="root">${rendered}</div>
    ${standaloneModalsHtml}
    <!-- Standalone Interactive Vanilla Script (Zero CORS, Zero Dependencies) -->
    <script src="./assets/js/app.js"></script>
  </body>
</html>`;

  fs.writeFileSync(path.join(exportDir, page.filename), fullHtml, 'utf8');
  console.log(`Generated standalone HTML: ${page.filename}`);
});

console.log('All standalone HTML pages generated successfully in website-export/!');
