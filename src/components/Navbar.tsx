import React, { useState } from 'react';
import { Menu, X, Tv, Send, MessageCircle, Globe } from 'lucide-react';
import { CONTACT_INFO, CurrencyCode, CURRENCIES } from '../data/pricing';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES, LanguageCode } from '../i18n/translations';
import { buildWhatsAppLink } from '../utils/whatsapp';

export type NavView =
  | 'home'
  | 'pricing'
  | 'channels'
  | 'devices'
  | 'guide'
  | 'blog'
  | 'free-trial'
  | 'faq'
  | 'contact'
  | 'admin';

interface NavbarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenTrialModal: () => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenTrialModal,
  currency,
  onCurrencyChange,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const handleNavClick = (view: NavView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  const topBarWhatsAppUrl = buildWhatsAppLink({
    source: 'Top Header Bar',
    message:
      'Hello! I clicked the WhatsApp support number in the British Sports IPTV top header bar. Please share plan details or help me start a free 6-hour trial.',
  });

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-800/80 transition-colors">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-blue-900/60 via-indigo-950/80 to-blue-900/60 text-xs py-1.5 px-4 text-center border-b border-blue-500/20 text-slate-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="hidden lg:flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-slate-300 font-medium">{t.nav.serversOnline}</span>
            <span className="text-slate-500">·</span>
            <span>{t.nav.topHighlight}</span>
          </div>
          <div className="w-full lg:w-auto flex flex-wrap items-center justify-center lg:justify-end gap-2.5 sm:gap-3">
            {/* Currency Switcher */}
            <div className="inline-flex items-center gap-1.5">
              <span className="hidden sm:inline text-slate-400">{t.nav.currency}:</span>
              <div className="inline-flex rounded-md bg-slate-900/80 p-0.5 border border-slate-700">
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => onCurrencyChange(c)}
                    className={`px-2 py-0.5 text-xs font-semibold rounded transition-colors ${
                      currency === c
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {CURRENCIES[c].symbol} {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Switcher */}
            <label className="inline-flex items-center gap-1.5 rounded-md bg-slate-900/90 px-2 py-0.5 border border-slate-700 text-slate-200">
              <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="sr-only">{t.nav.language}</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label={t.nav.language}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer pr-1"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.flag} {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <a
              href={topBarWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1 text-xs whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span dir="ltr">{CONTACT_INFO.whatsappNumber}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Top Bar (3-Zone Contract) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 shrink-0 text-start group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg p-1"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-red-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:brightness-110 transition-all duration-300 ease-out">
            <Tv className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight text-white font-sans" dir="ltr">
                BritishSports<span className="text-red-500">IPTV</span>
              </span>
            </div>
            <span className="text-[10px] font-semibold tracking-wider text-blue-400 uppercase">
              Premium • 4K Sports UK
            </span>
          </div>
        </button>

        {/* Zone 2: Navigation Links (single-line, whitespace-nowrap) */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={() => handleNavClick('home')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'home' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.home}
          </button>
          <button
            onClick={() => handleNavClick('pricing')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'pricing' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.pricing}
          </button>
          <button
            onClick={() => handleNavClick('channels')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'channels' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.channels}
          </button>
          <button
            onClick={() => handleNavClick('devices')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'devices' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.devices}
          </button>
          <button
            onClick={() => handleNavClick('guide')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'guide' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.guide}
          </button>
          <button
            onClick={() => handleNavClick('blog')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'blog' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.blog}
          </button>
          <button
            onClick={() => handleNavClick('faq')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'faq' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.faq}
          </button>
          <button
            onClick={() => handleNavClick('contact')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'contact' ? 'text-blue-400 font-semibold' : ''
            }`}
          >
            {t.nav.contact}
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="hidden sm:flex items-center gap-3 shrink-0">
          <a
            href={CONTACT_INFO.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden xl:inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5 text-blue-400" />
            <span>{t.nav.joinTelegram}</span>
          </a>
          <a
            href="/free-iptv-trial-uk"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              handleNavClick('free-trial');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white rounded-lg shadow-md shadow-emerald-900/30 transition-all hover:shadow-lg active:scale-95 whitespace-nowrap ${
              currentView === 'free-trial'
                ? 'bg-emerald-500 ring-2 ring-emerald-300/60'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.nav.freeTrial}</span>
          </a>
        </div>

        {/* Mobile menu hamburger button */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href="/free-iptv-trial-uk"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              handleNavClick('free-trial');
            }}
            className="sm:hidden px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg whitespace-nowrap"
          >
            {t.nav.trialShort}
          </a>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-400 hover:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900/98 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-fadeIn">
          {/* Quick Language Picker for Mobile */}
          <div className="pb-2 border-b border-slate-800">
            <span className="block text-[11px] font-semibold text-slate-400 mb-2">
              {t.nav.language}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border ${
                    language === lang.code
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.nativeLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col space-y-1">
            <button
              onClick={() => handleNavClick('home')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'home' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.home}
            </button>
            <button
              onClick={() => handleNavClick('pricing')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'pricing' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.pricing}
            </button>
            <button
              onClick={() => handleNavClick('channels')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'channels' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.channels}
            </button>
            <button
              onClick={() => handleNavClick('devices')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'devices' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.devices}
            </button>
            <button
              onClick={() => handleNavClick('guide')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'guide' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.guide}
            </button>
            <button
              onClick={() => handleNavClick('blog')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'blog' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.blog}
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'faq' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.faq}
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === 'contact' ? 'bg-blue-600/20 text-blue-400 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t.nav.contact}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            <a
              href="/free-iptv-trial-uk"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                handleNavClick('free-trial');
              }}
              className="w-full py-3 text-center text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.nav.mobileFreeTrial}</span>
            </a>
            <a
              href={CONTACT_INFO.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 text-center text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5 text-blue-400" />
              <span>{t.nav.mobileTelegram}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
