import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Tv,
  CheckCircle,
  XCircle,
  Zap,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowRight,
  MessageCircle,
  ChevronDown,
  Monitor,
  Cpu,
  Smartphone,
  Laptop,
  Flame,
  Award,
  Layers,
} from 'lucide-react';
import { LiveTvSimulator } from '../components/LiveTvSimulator';
import { FadeSection } from '../components/MotionPrimitives';
import { PLANS, Plan, CurrencyCode, CURRENCIES } from '../data/pricing';
import { FAQS } from '../data/faqs';
import { NavView } from '../components/Navbar';
import { smoothScrollToId } from '../utils/smoothScroll';
import { useLanguage } from '../i18n/LanguageContext';
import { buildWhatsAppLink } from '../utils/whatsapp';

interface HomeViewProps {
  onNavigate: (view: NavView) => void;
  onOpenTrialModal: () => void;
  onSelectPlan: (plan: Plan) => void;
  currency: CurrencyCode;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenTrialModal,
  onSelectPlan,
  currency,
}) => {
  const { t } = useLanguage();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const currentCurrency = CURRENCIES[currency];

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const homeCtaWhatsAppUrl = buildWhatsAppLink({
    source: 'Home Page — Bottom CTA Banner',
    message:
      'Hello! I clicked the WhatsApp button in the British Sports IPTV Home Page bottom banner. Please help me choose a 4K subscription plan or start a free 6-hour trial.',
  });

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-12 lg:pt-16 overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-600/10 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-10 left-10 w-72 h-72 bg-red-600/10 blur-[100px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700/80 text-xs font-semibold text-slate-300 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>{t.home.badgeLeft}</span>
                <span className="text-slate-500">·</span>
                <span className="text-blue-400">{t.home.badgeRight}</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15] font-sans">
                {t.home.heroTitle1} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-red-400">
                  {t.home.heroTitle2}
                </span>
              </h1>

              {/* Description */}
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {t.home.heroDesc}
              </p>

              {/* Primary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  onClick={() => smoothScrollToId('pricing-section', 96, 1150)}
                  className="w-full sm:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-600/30 transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>{t.home.viewPlans}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  onClick={onOpenTrialModal}
                  className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-900/30 transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{t.home.freeTrialCta}</span>
                </button>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 max-w-lg mx-auto lg:mx-0">
                <div className="text-center lg:text-start">
                  <div className="text-2xl sm:text-3xl font-black text-white font-mono" dir="ltr">30K+</div>
                  <div className="text-xs text-slate-400 font-medium">{t.home.statChannels}</div>
                </div>
                <div className="text-center lg:text-start">
                  <div className="text-2xl sm:text-3xl font-black text-white font-mono" dir="ltr">100K+</div>
                  <div className="text-xs text-slate-400 font-medium">{t.home.statMovies}</div>
                </div>
                <div className="text-center lg:text-start">
                  <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono" dir="ltr">99.9%</div>
                  <div className="text-xs text-slate-400 font-medium">{t.home.statUptime}</div>
                </div>
              </div>
            </div>

            {/* Hero Right: Live TV Simulator Component */}
            <div className="lg:col-span-5 relative">
              <LiveTvSimulator />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Ticker Bar */}
      <FadeSection className="border-y border-slate-800/80 bg-slate-900/60 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-slate-300 text-center">
            <div className="flex items-center justify-center gap-2">
              <Zap className="w-4 h-4 text-blue-400 shrink-0" />
              <span>{t.home.trust1}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.home.trust2}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{t.home.trust3}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Award className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{t.home.trust4}</span>
            </div>
          </div>
        </div>
      </FadeSection>

      {/* How It Works (3 Steps) */}
      <FadeSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold tracking-wider uppercase text-blue-400 bg-blue-900/30 border border-blue-500/20 px-3 py-1 rounded-full">
            {t.home.stepsKicker}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t.home.stepsTitle}
          </h2>
          <p className="text-sm text-slate-400">
            {t.home.stepsSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="relative p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-mono font-black text-xl">
              1
            </div>
            <h3 className="text-lg font-bold text-white">{t.home.step1Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.home.step1Desc}
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-mono font-black text-xl">
              2
            </div>
            <h3 className="text-lg font-bold text-white">{t.home.step2Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.home.step2Desc}
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-mono font-black text-xl">
              3
            </div>
            <h3 className="text-lg font-bold text-white">{t.home.step3Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t.home.step3Desc}
            </p>
          </div>
        </div>
      </FadeSection>

      {/* Pricing Section */}
      <FadeSection id="pricing-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold tracking-wider uppercase text-blue-400 bg-blue-900/30 border border-blue-500/20 px-3 py-1 rounded-full">
            {t.home.pricingKicker}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t.home.pricingTitle}
          </h2>
          <p className="text-sm text-slate-400">
            {t.home.pricingSub}
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((plan) => {
            const price = (plan.priceGBP * currentCurrency.rate).toFixed(2);
            const monthly = plan.monthlyEquivalentGBP > 0
              ? (plan.monthlyEquivalentGBP * currentCurrency.rate).toFixed(2)
              : null;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all ${
                  plan.isPopular
                    ? 'bg-gradient-to-b from-blue-950 via-slate-900 to-slate-900 border-2 border-blue-500 shadow-xl shadow-blue-500/20 lg:-translate-y-2'
                    : plan.isLifetime
                    ? 'bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-2 border-amber-500/60 shadow-xl shadow-amber-500/10'
                    : 'bg-slate-900/90 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Popular or Lifetime Badge */}
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-md whitespace-nowrap ${
                        plan.isPopular
                          ? 'bg-blue-600 text-white'
                          : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="pt-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {plan.duration} IPTV
                    </div>
                    <div className="text-xl font-bold text-white">{plan.name}</div>
                  </div>

                  {/* Price Block */}
                  <div className="py-2 border-y border-slate-800/80">
                    <div className="flex items-baseline" dir="ltr">
                      <span className="text-lg font-bold text-slate-300">{currentCurrency.symbol}</span>
                      <span className="text-4xl font-black text-white font-mono ml-0.5">{price}</span>
                      <span className="text-xs text-slate-400 ml-1.5">{plan.periodLabel}</span>
                    </div>
                    {monthly && (
                      <div className="text-xs text-emerald-400 font-semibold mt-1">
                        ≈ {currentCurrency.symbol}{monthly} {t.home.monthEquiv}
                      </div>
                    )}
                    {plan.isLifetime && (
                      <div className="text-xs text-amber-400 font-semibold mt-1">
                        {t.home.lifetimeNote}
                      </div>
                    )}
                  </div>

                  {/* Features List */}
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2">
                        {feat.included ? (
                          <CheckCircle
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              feat.isHighlighted
                                ? plan.isLifetime
                                  ? 'text-amber-400'
                                  : 'text-blue-400'
                                : 'text-emerald-400'
                            }`}
                          />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-slate-600" />
                        )}
                        <span className={!feat.included ? 'text-slate-500 line-through' : feat.isHighlighted ? 'font-semibold text-white' : ''}>
                          {feat.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Plan Button */}
                <div className="pt-6">
                  <button
                    onClick={() => onSelectPlan(plan)}
                    className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 ${
                      plan.isPopular
                        ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30'
                        : plan.isLifetime
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold shadow-amber-500/20'
                        : 'bg-slate-800 hover:bg-slate-700 text-white'
                    }`}
                  >
                    {[t.home.selectPlanPrefix, plan.name, t.home.selectPlanSuffix].filter(Boolean).join(' ')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Free Trial Banner below pricing */}
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-blue-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-start space-y-1">
            <h4 className="text-base font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.home.trialBannerTitle}</span>
            </h4>
            <p className="text-xs text-slate-400">
              {t.home.trialBannerSub}
            </p>
          </div>
          <button
            onClick={onOpenTrialModal}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 flex items-center gap-2 shadow-lg shadow-emerald-900/30"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t.home.trialBannerBtn}</span>
          </button>
        </div>
      </FadeSection>

      {/* Live Sports Showcase Section */}
      <FadeSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 p-8 sm:p-12">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/80 via-slate-950/90 to-red-950/50 pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-4 h-4" />
              <span>{t.home.sportsKicker}</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight max-w-2xl">
              {t.home.sportsTitle}
            </h2>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {t.home.sportsDesc}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 border-t border-slate-800">
              <div>
                <span className="text-3xl font-black text-white font-mono" dir="ltr">500+</span>
                <p className="text-xs text-slate-400 font-medium">{t.home.sportsStat1}</p>
              </div>
              <div>
                <span className="text-3xl font-black text-blue-400 font-mono" dir="ltr">4K UHD</span>
                <p className="text-xs text-slate-400 font-medium">{t.home.sportsStat2}</p>
              </div>
              <div>
                <span className="text-3xl font-black text-emerald-400 font-mono" dir="ltr">0s</span>
                <p className="text-xs text-slate-400 font-medium">{t.home.sportsStat3}</p>
              </div>
              <div>
                <span className="text-3xl font-black text-amber-400 font-mono" dir="ltr">24/7</span>
                <p className="text-xs text-slate-400 font-medium">{t.home.sportsStat4}</p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('channels')}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2"
              >
                <span>{t.home.exploreChannelsBtn}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </FadeSection>

      {/* Social Proof / Lifestyle Moments */}
      <FadeSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold tracking-wider uppercase text-blue-400 bg-blue-900/30 border border-blue-500/20 px-3 py-1 rounded-full">
            {t.home.lifestyleKicker}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t.home.lifestyleTitle}
          </h2>
          <p className="text-sm text-slate-400">
            {t.home.lifestyleSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Sports with Friends */}
          <div className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl">
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src="/src/assets/images/friends_sports_viewing_1792306503581.jpg"
                alt="Friends watching live sports match on British Sports IPTV"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              />
            </div>
            <div className="p-6 bg-slate-900/95 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-950/60 border border-red-500/30 px-2 py-0.5 rounded">
                {t.home.card1Tag}
              </span>
              <h3 className="text-lg font-bold text-white">{t.home.card1Title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t.home.card1Desc}
              </p>
              <button
                onClick={() => onNavigate('pricing')}
                className="pt-2 text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>{t.home.card1Btn}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>

          {/* Card 2: Family Movie Night */}
          <div className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl">
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src="/src/assets/images/family_movie_night_1792306504453.jpg"
                alt="Family movie night streaming 4K cinema on British Sports IPTV"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              />
            </div>
            <div className="p-6 bg-slate-900/95 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-950/60 border border-blue-500/30 px-2 py-0.5 rounded">
                {t.home.card2Tag}
              </span>
              <h3 className="text-lg font-bold text-white">{t.home.card2Title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t.home.card2Desc}
              </p>
              <button
                onClick={() => onNavigate('channels')}
                className="pt-2 text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>{t.home.card2Btn}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </FadeSection>

      {/* Traditional Cable vs. British Sports IPTV Comparison Matrix */}
      <FadeSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold tracking-wider uppercase text-blue-400 bg-blue-900/30 border border-blue-500/20 px-3 py-1 rounded-full">
            {t.home.compareKicker}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t.home.compareTitle}
          </h2>
          <p className="text-sm text-slate-400">
            {t.home.compareSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Traditional Cable Card */}
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                {t.home.cableLabel}
              </span>
              <div className="text-3xl font-black text-slate-300 font-mono mt-1" dir="ltr">
                £80 – £120 <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{t.home.cableSub}</p>
            </div>

            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>Strict 18 to 24-month locked contracts with price hikes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>Limited to ~300 channels with costly sports add-ons</span>
              </li>
              <li className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>Expensive multi-room fees for extra TV sets (£15/mo each)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>Requires dish installation or engineer home visits</span>
              </li>
              <li className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>Expensive PPV boxing and UFC events charged separately (£25+)</span>
              </li>
            </ul>
          </div>

          {/* British Sports IPTV Card */}
          <div className="p-8 rounded-2xl bg-gradient-to-b from-blue-950/80 via-slate-900 to-slate-900 border-2 border-blue-500 shadow-xl shadow-blue-500/10 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">British Sports IPTV</span>
              <div className="text-3xl font-black text-white font-mono mt-1" dir="ltr">
                From £3.75 <span className="text-xs text-slate-400">{t.home.monthEquiv}</span>
              </div>
              <p className="text-xs text-emerald-400 font-semibold mt-1">{t.home.iptvSub}</p>
            </div>

            <ul className="space-y-3 text-xs text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Zero contracts — Cancel or renew whenever you want</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>30,000+ Channels including all UK Sky, TNT & Global feeds</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Up to 5 simultaneous screens included without extra charge</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Installs instantly on your existing Firestick or Smart TV</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>All major PPV events, boxing, and MMA included free</span>
              </li>
            </ul>

            <button
              onClick={() => onNavigate('pricing')}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider"
            >
              {t.home.switchBtn}
            </button>
          </div>
        </div>
      </FadeSection>

      {/* All Devices & Apps Workable — Opposing Dual Marquee */}
      <FadeSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-10 rounded-2xl bg-slate-900 border border-slate-800 space-y-8 overflow-hidden">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold tracking-wider uppercase text-blue-400">
              {t.home.compatKicker}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
              {t.home.compatTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              {t.home.compatSub}
            </p>
          </div>

          {/* Opposing Marquee Tracks */}
          <div className="space-y-4 marquee-group" dir="ltr">
            {/* Track 1: Devices (Scrolling Left) */}
            <div className="relative overflow-hidden py-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-slate-900 to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-slate-900 to-transparent z-10" />
              <div className="animate-marquee-left gap-3">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-3 pr-3">
                    {[
                      { label: 'Amazon Firestick 4K', sub: 'Fire TV & Cube', icon: <Tv className="w-4 h-4 text-blue-400" /> },
                      { label: 'Samsung Smart TV', sub: 'Tizen OS', icon: <Monitor className="w-4 h-4 text-indigo-400" /> },
                      { label: 'LG Smart TV', sub: 'webOS Direct', icon: <Monitor className="w-4 h-4 text-cyan-400" /> },
                      { label: 'Android TV & Shield', sub: 'Google TV Box', icon: <Cpu className="w-4 h-4 text-emerald-400" /> },
                      { label: 'Apple TV 4K & iOS', sub: 'iPhone & iPad', icon: <Smartphone className="w-4 h-4 text-pink-400" /> },
                      { label: 'Windows & macOS', sub: 'Desktop & Browser', icon: <Laptop className="w-4 h-4 text-amber-400" /> },
                      { label: 'MAG & Formuler STB', sub: 'Enigma2 / Portal', icon: <Layers className="w-4 h-4 text-purple-400" /> },
                      { label: 'Android Phones & Tablets', sub: 'Mobile 4G/5G', icon: <Smartphone className="w-4 h-4 text-teal-400" /> },
                    ].map((dev, i) => (
                      <button
                        key={`${dup}-${i}`}
                        onClick={() => onNavigate('devices')}
                        className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 transition-colors flex items-center gap-3 shrink-0 text-left"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                          {dev.icon}
                        </div>
                        <div className="whitespace-nowrap">
                          <div className="text-xs font-bold text-white">{dev.label}</div>
                          <div className="text-[11px] text-slate-400">{dev.sub}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Track 2: Workable Apps (Scrolling Right — Opposing Direction) */}
            <div className="relative overflow-hidden py-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-slate-900 to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-slate-900 to-transparent z-10" />
              <div className="animate-marquee-right gap-3">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-3 pr-3">
                    {[
                      { name: 'IPTV Smarters Pro', mode: 'Xtream & M3U' },
                      { name: 'TiviMate IPTV Player', mode: 'Multiview 4K' },
                      { name: 'IBO Player & IBO Pro', mode: 'Samsung & LG' },
                      { name: 'XCIPTV Player', mode: 'Built-in EPG' },
                      { name: 'SmartOne IPTV', mode: 'Smart TV App' },
                      { name: 'Flix IPTV', mode: 'Fast VOD Sync' },
                      { name: 'GSE Smart IPTV', mode: 'iOS & Apple TV' },
                      { name: 'VLC Media Player', mode: 'PC & Mac M3U' },
                      { name: 'Kodi PVR Simple', mode: 'Cross-Platform' },
                      { name: 'Net IPTV & Nanomid', mode: 'Tizen / webOS' },
                    ].map((appItem, i) => (
                      <button
                        key={`${dup}-${i}`}
                        onClick={() => onNavigate('devices')}
                        className="px-4 py-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-800/80 border border-blue-500/20 transition-colors flex items-center gap-3 shrink-0 text-left"
                      >
                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                        <div className="whitespace-nowrap">
                          <span className="text-xs font-bold text-white">{appItem.name}</span>
                          <span className="text-slate-500 mx-1.5">·</span>
                          <span className="text-[11px] text-blue-400 font-medium">{appItem.mode}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center pt-1">
            <button
              onClick={() => onNavigate('devices')}
              className="inline-flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
            >
              <span>{t.home.compatLink}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </FadeSection>

      {/* FAQ Accordion */}
      <FadeSection id="faq-section" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <span className="text-xs font-bold tracking-wider uppercase text-blue-400 bg-blue-900/30 border border-blue-500/20 px-3 py-1 rounded-full">
            {t.home.faqKicker}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t.home.faqTitle}
          </h2>
          <p className="text-sm text-slate-400">
            {t.home.faqSub}
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, index) => (
            <div
              key={faq.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden transition-colors duration-300 hover:border-slate-700"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full p-4 sm:p-5 text-start font-semibold text-sm sm:text-base text-white flex items-center justify-between gap-4 focus:outline-none"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-blue-400 shrink-0 transition-transform duration-300 ease-out ${
                    openFaqIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {openFaqIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </FadeSection>

      {/* Bottom CTA Banner */}
      <FadeSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 p-8 sm:p-12 text-center space-y-6 shadow-2xl">
          <div className="space-y-2 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {t.home.ctaTitle}
            </h2>
            <p className="text-sm text-blue-200">
              {t.home.ctaSub}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={onOpenTrialModal}
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t.home.ctaTrialBtn}</span>
            </button>
            <a
              href={homeCtaWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-3.5 bg-slate-900/80 hover:bg-slate-900 text-white font-bold rounded-xl text-sm border border-white/20 flex items-center justify-center gap-2 transition-colors duration-300"
            >
              <span>{t.home.ctaWhatsappBtn}</span>
            </a>
          </div>
        </div>
      </FadeSection>
    </div>
  );
};
