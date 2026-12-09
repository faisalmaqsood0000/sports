import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  MessageCircle,
  Send,
  ShieldCheck,
  Tv,
  Wifi,
} from 'lucide-react';
import { CONTACT_INFO, PLANS } from '../data/pricing';
import { FREE_TRIAL_UK_FAQS } from '../data/trialFaqs';
import { NavView } from '../components/Navbar';
import { buildWhatsAppLink } from '../utils/whatsapp';

interface FreeTrialViewProps {
  onNavigate: (view: NavView) => void;
}

const SUPPORTED_TRIAL_DEVICES = [
  {
    device: 'Amazon Fire TV Stick / 4K Max',
    apps: 'TiviMate, IPTV Smarters Pro, Downloader',
    loginFormat: 'Xtream Codes API',
    setupTime: '2 min',
  },
  {
    device: 'Samsung Smart TV (Tizen)',
    apps: 'IBO Player Pro, Smarters Player Lite',
    loginFormat: 'M3U Playlist / Xtream',
    setupTime: '3 min',
  },
  {
    device: 'LG Smart TV (webOS)',
    apps: 'IBO Player Pro, DuplexPlay, Smarters',
    loginFormat: 'M3U Playlist / Xtream',
    setupTime: '3 min',
  },
  {
    device: 'Android TV / Nvidia Shield / Box',
    apps: 'TiviMate, XCIPTV, IPTV Smarters Pro',
    loginFormat: 'Xtream Codes API',
    setupTime: '2 min',
  },
  {
    device: 'Apple TV 4K / iPhone / iPad',
    apps: 'UHF, GSE Smart IPTV, IPTV Smarters',
    loginFormat: 'Xtream Codes API',
    setupTime: '2 min',
  },
  {
    device: 'Windows PC / Mac / MAG Box',
    apps: 'VLC Media Player, Smarters Web, Portal',
    loginFormat: 'M3U / Portal MAC',
    setupTime: '3 min',
  },
];

const UK_ISPS = [
  'BT Broadband',
  'Virgin Media',
  'Sky Broadband',
  'TalkTalk',
  'Vodafone Fibre',
  'Hyperoptic',
  'EE Broadband',
  'Plusnet',
];

export const FreeTrialView: React.FC<FreeTrialViewProps> = ({ onNavigate }) => {
  const [device, setDevice] = useState('Amazon Fire TV Stick / 4K Max');
  const [playerApp, setPlayerApp] = useState('TiviMate IPTV Player');
  const [contactMethod, setContactMethod] = useState<'whatsapp' | 'email'>('whatsapp');
  const [contactValue, setContactValue] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [setupImgFailed, setSetupImgFailed] = useState(false);

  const referenceCode = useMemo(
    () => `BST-UK-${Math.floor(100000 + Math.random() * 900000)}`,
    []
  );

  const trialWhatsAppUrl = buildWhatsAppLink({
    source: 'Free IPTV Trial UK Page (/free-iptv-trial-uk)',
    message:
      'Hello! I am on the Free IPTV Trial UK page and would like to activate my Free 6-Hour 4K UK IPTV Trial (Xtream Codes / M3U).',
    details: [
      `Device: ${device}`,
      `Player App: ${playerApp}`,
      `Preferred Contact: ${contactValue.trim() || 'Via this WhatsApp chat'}`,
      `Trial Reference: ${referenceCode}`,
    ],
  });

  const handleGeneratePass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = contactValue.trim();
    if (trimmed) {
      if (contactMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        setFormError('Please enter a valid email address or leave blank to activate on WhatsApp.');
        return;
      }
      if (contactMethod === 'whatsapp' && !/^[+\d\s()-]{7,20}$/.test(trimmed)) {
        setFormError('Please enter a valid UK/international phone number or leave blank.');
        return;
      }
    }
    setFormError(null);
    setSubmitted(true);
  };

  const handleCopyRef = () => {
    navigator.clipboard.writeText(referenceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      {/* =====================================================================
          SECTION 1: HERO & INSTANT FREE TRIAL ACTIVATION FORM
      ====================================================================== */}
      <section className="relative border-b border-slate-800/80 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 20% 0%, rgba(37, 99, 235, 0.25), transparent 70%), radial-gradient(ellipse 50% 45% at 85% 15%, rgba(16, 185, 129, 0.16), transparent 65%)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-18">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-400">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="hover:text-white transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-200 font-medium">Free IPTV Trial UK</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Value Proposition */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-semibold text-blue-400 tracking-wide">
                  United Kingdom · 6-Hour Full Access · No Credit Card Required
                </p>

                <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.12] [text-wrap:balance]">
                  Free IPTV Trial UK — Test 4K Live Sports &amp; 20,000+ Channels for 6 Hours
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                  Experience our UK anti-freeze servers directly on your own Firestick, Smart TV, Android TV, or Apple TV before spending a penny. Watch Premier League in 4K 60fps, Sky Sports, TNT Sports, Formula 1, Boxing PPV, and 100,000+ on-demand movies with instant WhatsApp activation.
                </p>

                {/* Primary & Secondary Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={trialWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors shadow-lg shadow-emerald-950/50 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Start Free 6h UK Trial on WhatsApp</span>
                  </a>
                  <a
                    href="/channel-list"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('channels');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Browse 20,000+ Channels</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              </div>

              {/* Clean Quantitative Proof Strip (Unboxed, Tabular Numerals) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-800/90">
                <div>
                  <p className="text-2xl font-extrabold text-white tabular-nums">£0.00</p>
                  <p className="text-xs text-slate-400 mt-1">No card or signup fee</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white tabular-nums">6 Hours</p>
                  <p className="text-xs text-slate-400 mt-1">Full 4K server access</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white tabular-nums">2–3 Min</p>
                  <p className="text-xs text-slate-400 mt-1">WhatsApp dispatch time</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white tabular-nums">20,000+</p>
                  <p className="text-xs text-slate-400 mt-1">UK &amp; global channels</p>
                </div>
              </div>
            </div>

            {/* Right Column: Instant Free UK Trial Request Form */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="h-full rounded-2xl bg-slate-900/95 border border-slate-800 p-6 sm:p-7 flex flex-col justify-between">
                {!submitted ? (
                  <form onSubmit={handleGeneratePass} className="space-y-4">
                    <div className="space-y-1 pb-3 border-b border-slate-800">
                      <h2 className="text-lg font-bold text-white">
                        Request Your Free 6-Hour UK Trial
                      </h2>
                      <p className="text-xs text-slate-400">
                        Select your device and preferred IPTV player to receive Xtream Codes &amp; M3U credentials.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="trial-device"
                        className="block text-xs font-semibold text-slate-300 mb-1.5"
                      >
                        1. Select Your Streaming Device
                      </label>
                      <select
                        id="trial-device"
                        value={device}
                        onChange={(e) => setDevice(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="Amazon Fire TV Stick / 4K Max">
                          Amazon Fire TV Stick / 4K Max
                        </option>
                        <option value="Samsung Smart TV (Tizen)">Samsung Smart TV (Tizen)</option>
                        <option value="LG Smart TV (webOS)">LG Smart TV (webOS)</option>
                        <option value="Android TV / Nvidia Shield">
                          Android TV / Nvidia Shield Box
                        </option>
                        <option value="Apple TV 4K / iPhone / iPad">
                          Apple TV 4K / iPhone / iPad
                        </option>
                        <option value="Windows PC / Mac">Windows PC / Mac Computer</option>
                        <option value="MAG / Formuler Box">MAG / Formuler Set-Top Box</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="trial-app"
                        className="block text-xs font-semibold text-slate-300 mb-1.5"
                      >
                        2. Preferred IPTV Player App
                      </label>
                      <select
                        id="trial-app"
                        value={playerApp}
                        onChange={(e) => setPlayerApp(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="TiviMate IPTV Player">TiviMate IPTV Player</option>
                        <option value="IPTV Smarters Pro">IPTV Smarters Pro</option>
                        <option value="IBO Player Pro">IBO Player Pro</option>
                        <option value="XCIPTV Player">XCIPTV Player</option>
                        <option value="Need App Recommendation">Need App Recommendation</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="trial-contact"
                          className="text-xs font-semibold text-slate-300"
                        >
                          3. Delivery Contact (Optional)
                        </label>
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setContactMethod('whatsapp');
                              setFormError(null);
                            }}
                            className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                              contactMethod === 'whatsapp'
                                ? 'bg-emerald-600 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            WhatsApp
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setContactMethod('email');
                              setFormError(null);
                            }}
                            className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                              contactMethod === 'email'
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Email
                          </button>
                        </div>
                      </div>
                      <input
                        id="trial-contact"
                        type={contactMethod === 'whatsapp' ? 'tel' : 'email'}
                        value={contactValue}
                        onChange={(e) => {
                          setContactValue(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder={
                          contactMethod === 'whatsapp' ? '+44 7xxx xxxxxx' : 'name@example.co.uk'
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      {formError && (
                        <p className="mt-1.5 text-xs text-red-400 font-medium">{formError}</p>
                      )}
                    </div>

                    <div className="pt-2 space-y-2.5">
                      <a
                        href={trialWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Activate Instant Free Trial on WhatsApp</span>
                      </a>
                      <button
                        type="submit"
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
                      >
                        Generate Trial Pass &amp; Reference Code
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-500 text-center pt-1">
                      Zero auto-billing · Expires automatically after 6 hours · 24/7 UK support
                    </p>
                  </form>
                ) : (
                  <div className="py-4 space-y-5 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-xl font-bold text-white">Your UK Trial Pass Is Ready</h2>
                      <p className="text-xs text-slate-400">
                        Configured for <strong className="text-slate-200">{device}</strong> using{' '}
                        <strong className="text-slate-200">{playerApp}</strong>
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-start">
                      <div>
                        <span className="text-[11px] text-slate-400 block">Trial Reference</span>
                        <span className="font-mono text-sm font-bold text-blue-400 tabular-nums">
                          {referenceCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyRef}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <a
                        href={trialWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Send Code on WhatsApp for 2-Min Dispatch</span>
                      </a>
                      <a
                        href={CONTACT_INFO.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <Send className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>Or Activate via Telegram (@{CONTACT_INFO.telegramUsername})</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="text-xs text-slate-400 hover:text-white underline pt-1"
                      >
                        Change device or app selection
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: WHAT YOU CAN TEST DURING YOUR 6-HOUR UK FREE TRIAL (BENTO)
      ====================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Everything Unlocked During Your 6-Hour Free UK Trial
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            We never restrict free test accounts to low-bitrate demo channels. You test the exact production 4K UK servers used by annual and lifetime members.
          </p>
        </div>

        {/* Asymmetric 3-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Featured Marquee Card (2 cols) */}
          <div className="lg:col-span-2 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div className="relative h-56 sm:h-64 w-full bg-slate-950 overflow-hidden">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_premier_league_1792306503169.jpg"
                  alt="4K Premier League and UK live sports broadcast during British Sports IPTV free trial"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 flex items-center justify-center">
                  <Tv className="w-10 h-10 text-blue-400" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <p className="text-xs font-semibold text-blue-300">
                  True 50fps &amp; 60fps UK Sports Feeds
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                  Premier League, Sky Sports, TNT Sports &amp; Live PPV Events
                </h3>
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Every Premier League fixture including Saturday 3:00 PM UK kick-offs</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Sky Sports Main Event UHD, F1, Cricket, Golf &amp; Tennis channels</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>TNT Sports Ultimate, UEFA Champions League &amp; Europa League</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Boxing PPV fight nights, UFC numbered cards, Six Nations &amp; Premiership Rugby</span>
              </div>
            </div>
          </div>

          {/* Right Column Stacked Value Card */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-emerald-400">
                Complete Entertainment + VOD
              </p>
              <h3 className="text-xl font-bold text-white">
                UK Entertainment, Cinema &amp; 100,000+ On-Demand Titles
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Test live BBC, ITV, Channel 4, Sky Atlantic, Sky Cinema, kids networks, and international packages alongside our searchable movie and series library.
              </p>
            </div>
            <ul className="space-y-3 text-sm text-slate-300 pt-4 border-t border-slate-800">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Full 7-day Electronic Programme Guide (EPG) &amp; UK catch-up</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Sub-second channel switching with Xtream Codes API login</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Dedicated UK &amp; European anti-freeze CDN routing</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: HOW TO ACTIVATE IN 3 STEPS (MATCHES HOWTO JSON-LD)
      ====================================================================== */}
      <section className="border-y border-slate-800/80 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
              {!setupImgFailed ? (
                <img
                  src="/src/assets/images/devices_streaming_setup_1792306504547.jpg"
                  alt="Setting up Free IPTV Trial UK on Firestick, Samsung Smart TV, and Apple TV"
                  referrerPolicy="no-referrer"
                  onError={() => setSetupImgFailed(true)}
                  className="w-full h-full min-h-[260px] object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-center">
                  <Clock className="w-10 h-10 text-blue-400" />
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  How to Start Your Free IPTV Trial UK in Under 3 Minutes
                </h2>
                <p className="text-sm sm:text-base text-slate-400">
                  No technical background needed. Our UK support engineers guide you step-by-step if you need help installing TiviMate or IPTV Smarters.
                </p>
              </div>

              <ol className="space-y-5">
                <li className="pb-5 border-b border-slate-800/90">
                  <h3 className="text-base font-bold text-white">
                    01. Request Your Free 6-Hour UK Trial Pass
                  </h3>
                  <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                    Pick your device above and tap WhatsApp (or Telegram). Tell us which player app you have installed—no card or personal billing details required.
                  </p>
                </li>
                <li className="pb-5 border-b border-slate-800/90">
                  <h3 className="text-base font-bold text-white">
                    02. Receive Instant Xtream Codes &amp; M3U Credentials
                  </h3>
                  <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                    Within 2–3 minutes, our dispatch desk sends your Server URL, Username, Password, and M3U + EPG link tailored for your Firestick, Smart TV, or mobile app.
                  </p>
                </li>
                <li>
                  <h3 className="text-base font-bold text-white">
                    03. Watch Live 4K UK Sports &amp; Movies Free for 6 Hours
                  </h3>
                  <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                    Sign in once, test channel switching speed, EPG accuracy, and 4K sports stability on your own UK broadband connection before deciding on any paid plan.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: SUPPORTED DEVICES TABLE & UK ISP COMPATIBILITY
      ====================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Compatible Devices &amp; UK Broadband Providers
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Test British Sports IPTV on the exact screen you watch matchdays on. Works smoothly across all major UK fibre and 5G connections.
            </p>
          </div>
          <a
            href="/devices"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('devices');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
          >
            <span>View Full Device Installation Guides</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400">
                <th className="py-3.5 px-5">Device Platform</th>
                <th className="py-3.5 px-5">Recommended Apps</th>
                <th className="py-3.5 px-5">Login Format</th>
                <th className="py-3.5 px-5 text-right">Est. Setup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {SUPPORTED_TRIAL_DEVICES.map((row) => (
                <tr key={row.device} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-white">{row.device}</td>
                  <td className="py-3.5 px-5 text-slate-300">{row.apps}</td>
                  <td className="py-3.5 px-5 text-slate-400">{row.loginFormat}</td>
                  <td className="py-3.5 px-5 text-right font-mono text-emerald-400 tabular-nums">
                    {row.setupTime}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* UK ISP & Speed Note */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Wifi className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Tested on Every Major UK Broadband Provider</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Recommended download speed: <strong className="text-slate-200 tabular-nums">15 Mbps</strong> for Full HD 1080p 60fps and{' '}
              <strong className="text-slate-200 tabular-nums">25 Mbps+</strong> for 4K Ultra HD sports. Compatible with {UK_ISPS.join(', ')}.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300 shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Encrypted Anti-Freeze UK &amp; EU Routing</span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: FREE IPTV TRIAL UK FAQ (MATCHES FAQPAGE JSON-LD 100%)
      ====================================================================== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Free IPTV Trial UK — Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Clear answers about our 6-hour UK test line, live match availability, and zero-obligation trial terms.
          </p>
        </div>

        <div className="divide-y divide-slate-800 border-y border-slate-800">
          {FREE_TRIAL_UK_FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div key={faq.question} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-blue-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed pr-6">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: POST-TRIAL UPGRADE COMPARISON & FINAL CTA
      ====================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-6">
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-blue-950/35 to-slate-900 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold text-emerald-400">
              Loved Your 6-Hour Free Trial?
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Upgrade Anytime — UK Plans Starting From £{PLANS[0].priceGBP.toFixed(2)}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Choose 3 Months (£19.99), 6 Months (£29.99), 12 Months Pro (£45.00), or Lifetime Ultimate (£350.00) with up to 5 simultaneous family connections and 24/7 WhatsApp support.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={trialWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Claim Free 6h Trial Now</span>
            </a>
            <a
              href="/pricing"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('pricing');
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Compare Paid Plans</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
