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

const pages: {
  view: NavView;
  filename: string;
  title: string;
  description: string;
  schemaType: string;
}[] = [
  {
    view: 'home',
    filename: 'index.html',
    title: 'British Sports IPTV | 4K Live Sports & UK TV Streaming | Free 24h Trial',
    description: 'Watch 20,000+ UK & international live sports channels, Premier League, movies, and TV in 4K Ultra HD with instant activation and zero buffering on Firestick, Smart TV, and mobile.',
    schemaType: 'WebSite',
  },
  {
    view: 'pricing',
    filename: 'pricing.html',
    title: 'Subscription Pricing Plans | British Sports IPTV UK 2026',
    description: 'Compare British Sports IPTV subscription plans: 3 Month (£19.99), 6 Month (£29.99), 12 Month (£45), and Lifetime Deal (£350). Fast UK sports servers with 4K streams.',
    schemaType: 'Product',
  },
  {
    view: 'channels',
    filename: 'channel-list.html',
    title: '20,000+ UK & Global Channel List | British Sports IPTV',
    description: 'Browse the complete 20,000+ live TV channel directory. Sky Sports, TNT Sports, Premier League 4K, UK Entertainment, Sky Cinema, and international networks.',
    schemaType: 'ItemList',
  },
  {
    view: 'devices',
    filename: 'devices.html',
    title: 'IPTV Device Setup Guides | Firestick, Smart TV, Android & Apple TV',
    description: 'Learn how to install British Sports IPTV on Amazon Fire TV Stick, Samsung/LG Smart TVs, Android Box, Apple TV, PC, and MAG in under 3 minutes.',
    schemaType: 'HowTo',
  },
  {
    view: 'guide',
    filename: 'iptv-guide.html',
    title: 'IPTV Beginner & Optimization Guide | British Sports IPTV UK',
    description: 'Master your IPTV streaming: Xtream Codes vs M3U playlists, EPG TV guide setup, buffer-free WiFi optimization, and UK ISP throttling solutions.',
    schemaType: 'Article',
  },
  {
    view: 'contact',
    filename: 'contact.html',
    title: '24/7 UK Support & WhatsApp Contact | British Sports IPTV',
    description: `Contact British Sports IPTV support 24/7 via WhatsApp (${CONTACT_INFO.whatsappNumber}), Telegram (@${CONTACT_INFO.telegramUsername}), or email for instant activation and technical assistance.`,
    schemaType: 'ContactPage',
  },
];

// Helper to render full page
function renderPage(view: NavView) {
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

// Find CSS file from dist/assets
const distDir = path.resolve('dist');
let cssFilename = '';
if (fs.existsSync(distDir)) {
  const assets = fs.readdirSync(path.join(distDir, 'assets'));
  const foundCss = assets.find((f) => f.endsWith('.css'));
  if (foundCss) cssFilename = `./assets/${foundCss}`;
}

const inlineScript = `
<script>
  // Universal standalone interactive script (runs even on file:/// with zero server)
  document.addEventListener('DOMContentLoaded', function() {
    // FAQ Accordion
    document.querySelectorAll('#faq-section button').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var panel = this.nextElementSibling;
        var arrow = this.querySelector('svg');
        if (panel) {
          var isHidden = panel.style.display === 'none' || !panel.style.display;
          panel.style.display = isHidden ? 'block' : 'none';
          if (arrow) arrow.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
        }
      });
    });

    // Navigation fallback
    document.querySelectorAll('a[href^="#"], button').forEach(function(el) {
      var text = (el.textContent || '').trim().toLowerCase();
      if (text.includes('channel list') || text.includes('directory')) {
        el.onclick = function() { window.location.href = 'channel-list.html'; };
      } else if (text.includes('device') || text.includes('firestick')) {
        el.onclick = function() { window.location.href = 'devices.html'; };
      } else if (text.includes('pricing') || text.includes('plans')) {
        el.onclick = function() { window.location.href = 'pricing.html'; };
      } else if (text.includes('guide') || text.includes('setup')) {
        el.onclick = function() { window.location.href = 'iptv-guide.html'; };
      } else if (text.includes('contact') || text.includes('support')) {
        el.onclick = function() { window.location.href = 'contact.html'; };
      } else if (text.includes('home')) {
        el.onclick = function() { window.location.href = 'index.html'; };
      }
    });

    // Trial and WhatsApp direct triggers
    document.querySelectorAll('button').forEach(function(b) {
      var t = (b.textContent || '').toLowerCase();
      if (t.includes('trial') || t.includes('pass')) {
        b.onclick = function(e) {
          e.preventDefault();
          window.open('https://wa.me/447418378240?text=' + encodeURIComponent('Hello British Sports IPTV team! I want a Free 24-Hour Trial for my device. Please send my credentials.'), '_blank');
        };
      } else if (t.includes('plan') || t.includes('select') || t.includes('switch')) {
        b.onclick = function(e) {
          e.preventDefault();
          window.open('https://wa.me/447418378240?text=' + encodeURIComponent('Hello British Sports IPTV team! I want to order a subscription. Please send payment options.'), '_blank');
        };
      }
    });
  });
</script>
`;

// Base template
pages.forEach((page) => {
  const contentHtml = renderToString(renderPage(page.view));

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
    <link rel="canonical" href="https://britishsportsiptv.com/${page.filename === 'index.html' ? '' : page.filename}" />

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />

    <!-- OpenGraph Social Cards -->
    <meta property="og:locale" content="en_GB" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="British Sports IPTV" />
    <meta property="og:url" content="https://britishsportsiptv.com/${page.filename === 'index.html' ? '' : page.filename}" />
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:image" content="https://britishsportsiptv.com/preview.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <!-- Twitter / X Cards -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@RanafaisalSKP" />
    <meta name="twitter:creator" content="@RanafaisalSKP" />
    <meta name="twitter:title" content="${page.title}" />
    <meta name="twitter:description" content="${page.description}" />

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap" rel="stylesheet">

    <!-- Stylesheet -->
    <link rel="stylesheet" href="${cssFilename}">

    <!-- Schema.org Structured Data -->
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
          "name": "British Sports IPTV Subscription",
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
    <div id="root">${contentHtml}</div>
    ${inlineScript}
  </body>
</html>`;

  fs.writeFileSync(path.join(distDir, page.filename), fullHtml, 'utf8');
  console.log(`Generated pre-rendered HTML: ${page.filename}`);
});

console.log('All static HTML pages pre-rendered successfully!');
