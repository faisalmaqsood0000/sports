import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { Navbar, NavView } from './components/Navbar';
import { Footer } from './components/Footer';
import { FreeTrialModal } from './components/FreeTrialModal';
import { CheckoutModal } from './components/CheckoutModal';
import { PageTransition } from './components/MotionPrimitives';
import { HomeView } from './views/HomeView';
import { ChannelListView } from './views/ChannelListView';
import { DevicesView } from './views/DevicesView';
import { GuideView } from './views/GuideView';
import { BlogView } from './views/BlogView';
import { FreeTrialView } from './views/FreeTrialView';
import { AdminView } from './views/AdminView';
import { ContactView } from './views/ContactView';
import { CurrencyCode, Plan, CONTACT_INFO } from './data/pricing';
import { MessageCircle, Send } from 'lucide-react';
import { usePageSeo } from './hooks/usePageSeo';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { buildWhatsAppLink } from './utils/whatsapp';
import { INITIAL_BLOG_POSTS } from './data/initialBlogs';
import { BlogPost } from './types/blog';
import {
  initSmoothWheelScroll,
  smoothScrollToId,
  smoothScrollToTop,
} from './utils/smoothScroll';

const extractBlogSlug = (pathname: string): string | null => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/blog/')) {
    return decodeURIComponent(clean.slice('/blog/'.length)) || null;
  }
  return null;
};

const pathToView = (pathname: string): NavView => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/blog' || clean.startsWith('/blog/')) {
    return 'blog';
  }
  switch (clean) {
    case '/pricing':
      return 'pricing';
    case '/channel-list':
    case '/channels':
      return 'channels';
    case '/devices':
      return 'devices';
    case '/iptv-guide':
    case '/guide':
      return 'guide';
    case '/free-iptv-trial-uk':
    case '/free-trial':
    case '/trial':
      return 'free-trial';
    case '/faq':
      return 'faq';
    case '/contact':
      return 'contact';
    case '/admin':
      return 'admin';
    default:
      return 'home';
  }
};

const viewToPath = (view: NavView): string => {
  switch (view) {
    case 'pricing':
      return '/pricing';
    case 'channels':
      return '/channel-list';
    case 'devices':
      return '/devices';
    case 'guide':
      return '/iptv-guide';
    case 'blog':
      return '/blog';
    case 'free-trial':
      return '/free-iptv-trial-uk';
    case 'faq':
      return '/faq';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
    case 'home':
    default:
      return '/';
  }
};

const VIEW_LABELS: Record<NavView, string> = {
  home: 'Home Page',
  pricing: 'Pricing Section',
  channels: 'Global Content Explorer',
  devices: 'Devices & Apps Page',
  guide: 'Setup Guide Page',
  blog: 'British Sports Blog',
  'free-trial': 'Free IPTV Trial UK Page',
  faq: 'FAQ Section',
  contact: 'Contact Support Page',
  admin: 'Admin Panel',
};

function AppContent() {
  const { isRtl } = useLanguage();
  const initialRouteView = typeof window !== 'undefined' ? pathToView(window.location.pathname) : 'home';
  const [currentView, setCurrentView] = useState<NavView>(
    initialRouteView === 'pricing' || initialRouteView === 'faq' ? 'home' : initialRouteView
  );
  const [seoView, setSeoView] = useState<NavView>(initialRouteView);
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractBlogSlug(window.location.pathname) : null
  );
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);
  const [currency, setCurrency] = useState<CurrencyCode>('GBP');
  const [isTrialModalOpen, setIsTrialModalOpen] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<Plan | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/blogs')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { posts?: BlogPost[] } | null) => {
        if (active && data && Array.isArray(data.posts) && data.posts.length > 0) {
          setBlogPosts(data.posts);
        }
      })
      .catch(() => {
        // Keep seeded posts when offline
      });
    return () => {
      active = false;
    };
  }, [currentView]);

  const activeBlogPost = activeBlogSlug
    ? blogPosts.find((post) => post.slug === activeBlogSlug) || null
    : null;

  // Dynamically manage on-page SEO, meta keywords, OpenGraph, and live Blog/Site JSON-LD
  usePageSeo(seoView, {
    activeBlogSlug,
    activeBlogPost,
    blogPosts,
  });

  useEffect(() => {
    const cleanup = initSmoothWheelScroll();
    if (initialRouteView === 'pricing') {
      setTimeout(() => smoothScrollToId('pricing-section', 96, 1000), 180);
    } else if (initialRouteView === 'faq') {
      setTimeout(() => smoothScrollToId('faq-section', 96, 1100), 180);
    }
    return cleanup;
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const target = pathToView(window.location.pathname);
      setActiveBlogSlug(extractBlogSlug(window.location.pathname));
      setSeoView(target);
      if (target === 'pricing') {
        setCurrentView('home');
        setTimeout(() => smoothScrollToId('pricing-section', 96, 950), 120);
      } else if (target === 'faq') {
        setCurrentView('home');
        setTimeout(() => smoothScrollToId('faq-section', 96, 950), 120);
      } else {
        setCurrentView(target);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const isModalOpen = isTrialModalOpen || selectedPlanForCheckout !== null;
    document.body.dataset.scrollLocked = isModalOpen ? 'true' : 'false';
    return () => {
      document.body.dataset.scrollLocked = 'false';
    };
  }, [isTrialModalOpen, selectedPlanForCheckout]);

  const handleNavigate = (view: NavView) => {
    const nextPath = viewToPath(view);
    setSeoView(view);
    if (view === 'blog') {
      setActiveBlogSlug(null);
    }
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({ view }, '', nextPath);
    }

    if (view === 'pricing') {
      if (currentView !== 'home') {
        setCurrentView('home');
        setTimeout(() => smoothScrollToId('pricing-section', 96, 1150), 260);
      } else {
        smoothScrollToId('pricing-section', 96, 1150);
      }
      return;
    }
    if (view === 'faq') {
      if (currentView !== 'home') {
        setCurrentView('home');
        setTimeout(() => smoothScrollToId('faq-section', 96, 1200), 260);
      } else {
        smoothScrollToId('faq-section', 96, 1200);
      }
      return;
    }
    setCurrentView(view);
    smoothScrollToTop(750);
  };

  const handleSelectBlogSlug = (slug: string | null) => {
    setSeoView('blog');
    setActiveBlogSlug(slug);
    if (typeof window !== 'undefined') {
      const nextPath = slug ? `/blog/${encodeURIComponent(slug)}` : '/blog';
      if (window.location.pathname !== nextPath) {
        window.history.pushState({ view: 'blog', slug }, '', nextPath);
      }
    }
  };

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlanForCheckout(plan);
  };

  const floatingWhatsAppUrl = buildWhatsAppLink({
    source: `Floating WhatsApp Button (${VIEW_LABELS[currentView]})`,
    message: `Hello! I am browsing the ${VIEW_LABELS[currentView]} on British Sports IPTV and would like assistance with plans or a free 6-hour trial.`,
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col font-sans">
        {/* Top Navigation Bar */}
        <Navbar
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenTrialModal={() => setIsTrialModalOpen(true)}
          currency={currency}
          onCurrencyChange={setCurrency}
        />

        {/* Main Content Area */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <PageTransition viewKey={currentView}>
              {currentView === 'home' && (
                <HomeView
                  onNavigate={handleNavigate}
                  onOpenTrialModal={() => setIsTrialModalOpen(true)}
                  onSelectPlan={handleSelectPlan}
                  currency={currency}
                />
              )}

              {currentView === 'channels' && (
                <ChannelListView onOpenTrialModal={() => setIsTrialModalOpen(true)} />
              )}

              {currentView === 'devices' && (
                <DevicesView onOpenTrialModal={() => setIsTrialModalOpen(true)} />
              )}

              {currentView === 'guide' && (
                <GuideView onOpenTrialModal={() => setIsTrialModalOpen(true)} />
              )}

              {currentView === 'blog' && (
                <BlogView
                  onOpenTrialModal={() => setIsTrialModalOpen(true)}
                  initialSlug={activeBlogSlug}
                  onSelectSlug={handleSelectBlogSlug}
                  onPostsLoaded={setBlogPosts}
                />
              )}

              {currentView === 'free-trial' && (
                <FreeTrialView onNavigate={handleNavigate} />
              )}

              {currentView === 'admin' && (
                <AdminView
                  onOpenBlogSlug={(slug) => {
                    setCurrentView('blog');
                    handleSelectBlogSlug(slug);
                    smoothScrollToTop(450);
                  }}
                  onGoToPublicBlog={() => handleNavigate('blog')}
                />
              )}

              {currentView === 'contact' && <ContactView />}
            </PageTransition>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <Footer
          onNavigate={handleNavigate}
          onOpenTrialModal={() => setIsTrialModalOpen(true)}
        />

        {/* Interactive Overlays / Modals */}
        <FreeTrialModal
          isOpen={isTrialModalOpen}
          onClose={() => setIsTrialModalOpen(false)}
        />

        <CheckoutModal
          plan={selectedPlanForCheckout}
          isOpen={selectedPlanForCheckout !== null}
          onClose={() => setSelectedPlanForCheckout(null)}
          currency={currency}
        />

        {/* Floating Quick Action Widget (WhatsApp & Telegram) */}
        <div
          className={`fixed bottom-5 z-40 flex flex-col items-end gap-2.5 ${
            isRtl ? 'left-5' : 'right-5'
          }`}
        >
          <a
            href={CONTACT_INFO.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg flex items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 group relative"
            aria-label="Join Telegram"
          >
            <Send className="w-5 h-5 text-white" />
            <span
              className={`absolute top-1/2 -translate-y-1/2 bg-slate-900 border border-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-md ${
                isRtl ? 'left-12' : 'right-12'
              }`}
            >
              Telegram (@{CONTACT_INFO.telegramUsername})
            </span>
          </a>

          <a
            href={floatingWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-13 h-13 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-xl shadow-emerald-900/40 flex items-center justify-center transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 group relative"
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle className="w-7 h-7 text-white" />
            <span
              className={`absolute top-1/2 -translate-y-1/2 bg-slate-900 border border-slate-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-lg ${
                isRtl ? 'left-16' : 'right-16'
              }`}
            >
              WhatsApp ({CONTACT_INFO.whatsappNumber})
            </span>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 border-2 border-slate-900 rounded-full" />
          </a>
        </div>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
