import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Handshake,
  Layers,
  Megaphone,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AUDIT_SERVICES,
  BillingCurrency,
  BillingCycle,
  EVENT_ADDONS,
  EVENT_PRODUCTS,
  EVENT_SCALES,
  formatPrice,
  GEAR_PARTNER_CATEGORIES,
  SAAS_PLANS,
  SPONSOR_SLOTS,
} from '../data/monetization';
import { useLanguage } from '../i18n/LanguageContext';
import { triggerHaptic } from '../utils/haptics';

type RevenueTab = 'plans' | 'events' | 'services' | 'sponsors' | 'gear';

interface MonetizationSectionProps {
  onSelectInquiry: (payload: { subject: string; message: string }) => void;
}

export const MonetizationSection: React.FC<MonetizationSectionProps> = ({
  onSelectInquiry,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';

  const [activeTab, setActiveTab] = useState<RevenueTab>('plans');
  const [currency, setCurrency] = useState<BillingCurrency>('MAD');
  const [cycle, setCycle] = useState<BillingCycle>('annual');

  // Event package estimator state
  const [eventProductId, setEventProductId] = useState<string>(EVENT_PRODUCTS[0].id);
  const [eventScaleId, setEventScaleId] = useState<string>(EVENT_SCALES[1].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['official-archive']);

  const toggleAddon = (id: string) => {
    triggerHaptic('soft');
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const eventEstimate = useMemo(() => {
    const product =
      EVENT_PRODUCTS.find((p) => p.id === eventProductId) ?? EVENT_PRODUCTS[0];
    const scale =
      EVENT_SCALES.find((s) => s.id === eventScaleId) ?? EVENT_SCALES[0];
    const baseTotal = Math.round(product.baseMad * scale.multiplier);
    const addonTotal = EVENT_ADDONS.filter((a) =>
      selectedAddons.includes(a.id)
    ).reduce((sum, a) => sum + a.priceMad, 0);
    return {
      product,
      scale,
      baseTotal,
      addonTotal,
      grandTotal: baseTotal + addonTotal,
    };
  }, [eventProductId, eventScaleId, selectedAddons]);

  const sendPrefill = (subject: string, message: string) => {
    triggerHaptic('select');
    onSelectInquiry({ subject, message });
  };

  const tabs: { id: RevenueTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'plans',
      label: isFr ? 'Plans & Clubs' : 'Plans & Clubs',
      icon: <Layers className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      id: 'events',
      label: isFr ? 'Événements' : 'Event Packages',
      icon: <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      id: 'services',
      label: isFr ? 'Audits & Ateliers' : 'Audits & Workshops',
      icon: <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      id: 'sponsors',
      label: isFr ? 'Sponsors' : 'Sponsorships',
      icon: <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      id: 'gear',
      label: isFr ? 'Matériel' : 'Gear Partners',
      icon: <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <section
      id="pricing"
      aria-label={isFr ? 'Tarifs et offres commerciales' : 'Pricing and commercial offers'}
      className="relative py-20 sm:py-24 border-t border-white/10 bg-[#070710]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#24D9FF] mb-3 inline-flex items-center gap-2">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              {isFr
                ? 'Offres · Clubs · Compétitions · Partenariats'
                : 'Plans · Clubs · Events · Partnerships'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02] text-balance">
              {isFr
                ? 'Choisissez la formule adaptée à votre projet'
                : 'Work with MOTION AI'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-2xl">
              {isFr
                ? 'Abonnements individuels & clubs, forfaits régate/tournoi, audits biomécaniques, emplacements sponsors et partenariats matériel — devis immédiat pré-rempli.'
                : 'Individual and club subscriptions, per-event regatta/tournament packages, custom audits, sponsor placements, and equipment partnerships with instant quote prefill.'}
            </p>
          </div>

          {/* Currency Switcher */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              role="group"
              aria-label={isFr ? 'Devise' : 'Currency'}
              className="inline-flex items-center p-1 rounded-xl border border-white/10 bg-[#0D0E1B]"
            >
              {(['MAD', 'EUR', 'USD'] as BillingCurrency[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setCurrency(code);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-[#8D3CFF] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 5-Stream Tab Bar */}
        <div
          role="tablist"
          aria-label={isFr ? 'Catégories d’offres' : 'Offer categories'}
          className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 border-b border-white/10"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  triggerHaptic('soft');
                  setActiveTab(tab.id);
                }}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#24D9FF]/15 text-[#24D9FF] border border-[#24D9FF]/40'
                    : 'text-slate-400 hover:text-white border border-transparent hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SaaS Freemium & Club Licenses */}
        {activeTab === 'plans' && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div
                role="group"
                aria-label={isFr ? 'Cycle de facturation' : 'Billing cycle'}
                className="inline-flex items-center p-1 rounded-xl border border-white/10 bg-[#0D0E1B]"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setCycle('monthly');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    cycle === 'monthly'
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isFr ? 'Mensuel' : 'Monthly'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('soft');
                    setCycle('annual');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    cycle === 'annual'
                      ? 'bg-[#24D9FF]/20 text-[#24D9FF]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isFr ? 'Annuel (-20 %)' : 'Annual (-20%)'}
                </button>
              </div>
              <p className="text-xs text-slate-400">
                {isFr
                  ? 'Paiement par virement bancaire (clubs Maroc) · CMI / Stripe / Lemon Squeezy sur activation.'
                  : 'Bank-transfer invoicing for Moroccan clubs · Stripe / Lemon Squeezy / CMI ready on activation.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {SAAS_PLANS.map((plan) => {
                const effectiveMad =
                  cycle === 'annual'
                    ? Math.round(plan.monthlyMad * 0.8)
                    : plan.monthlyMad;
                const annualTotalMad = effectiveMad * 12;
                const label = isFr ? plan.tierFr : plan.tierEn;
                const features = isFr ? plan.featuresFr : plan.featuresEn;

                return (
                  <article
                    key={plan.id}
                    className={`rounded-2xl p-6 flex flex-col justify-between bg-[#0D0E1B] border transition-colors ${
                      plan.highlighted
                        ? 'border-[#FF6B1A]/60 shadow-[0_0_40px_-16px_rgba(255,107,26,0.45)]'
                        : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                          {label}
                        </h3>
                        {plan.highlighted && (
                          <span className="text-[11px] font-mono uppercase tracking-wider text-[#FF8A45]">
                            {isFr ? 'Recommandé' : 'Best B2B'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 min-h-[32px]">
                        {isFr ? plan.audienceFr : plan.audienceEn}
                      </p>

                      <div className="mt-5 pb-5 border-b border-white/10">
                        <p
                          className="font-display text-4xl font-extrabold tabular-nums text-white"
                          style={
                            plan.highlighted ? { color: '#FF8A45' } : undefined
                          }
                        >
                          {formatPrice(effectiveMad, currency)}
                          <span className="text-xs font-sans font-normal text-slate-400 ml-1.5">
                            / {isFr ? 'mois' : 'mo'}
                          </span>
                        </p>
                        <p className="mt-1 text-[11px] font-mono text-slate-400">
                          {plan.monthlyMad === 0
                            ? isFr
                              ? 'Sans carte bancaire'
                              : 'No card required'
                            : cycle === 'annual'
                              ? `${formatPrice(annualTotalMad, currency)} / ${
                                  isFr ? 'an' : 'yr'
                                }`
                              : isFr
                                ? 'Facturation mensuelle'
                                : 'Billed monthly'}
                        </p>
                      </div>

                      <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-300">
                        {features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{ color: plan.accentHex }}
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        sendPrefill(
                          `${isFr ? 'Demande formule' : 'Plan inquiry'}: ${label} (${cycle})`,
                          isFr
                            ? `Bonjour Mouad,\nJe souhaite activer / recevoir un devis pour la formule ${label} (${formatPrice(effectiveMad, currency)}/mois, facturation ${cycle === 'annual' ? 'annuelle' : 'mensuelle'}).\nNom du club / athlète : `
                            : `Hello Mouad,\nI would like to activate / request a quote for the ${label} plan (${formatPrice(effectiveMad, currency)}/mo, ${cycle} billing).\nClub / athlete name: `
                        )
                      }
                      className={`mt-7 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                        plan.highlighted
                          ? 'bg-[#FF6B1A] text-white hover:bg-[#ff7f38]'
                          : 'bg-white/5 text-white border border-white/15 hover:border-[#24D9FF]/60 hover:bg-white/10'
                      }`}
                    >
                      <span>{isFr ? plan.ctaFr : plan.ctaEn}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Event Packages (Interactive Estimator) */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D0E1B] p-6 space-y-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-slate-400 mb-3">
                  1 · {isFr ? 'Compétition & application' : 'Competition & platform'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {EVENT_PRODUCTS.map((prod) => {
                    const active = eventProductId === prod.id;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('soft');
                          setEventProductId(prod.id);
                        }}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-white/[0.06] border-[#24D9FF]/60 text-white'
                            : 'bg-[#070710] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <p className="text-xs font-semibold">
                          {isFr ? prod.labelFr : prod.labelEn}
                        </p>
                        <p
                          className="mt-1 text-[11px] font-mono tabular-nums"
                          style={{ color: prod.accentHex }}
                        >
                          {formatPrice(prod.baseMad, currency)} {isFr ? 'base' : 'base'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-slate-400 mb-3">
                  2 · {isFr ? 'Envergure de l’événement' : 'Event scale'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {EVENT_SCALES.map((sc) => {
                    const active = eventScaleId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('soft');
                          setEventScaleId(sc.id);
                        }}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#8D3CFF]/15 border-[#8D3CFF]/60 text-white'
                            : 'bg-[#070710] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <p className="text-xs font-semibold">
                          {isFr ? sc.labelFr : sc.labelEn}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {isFr ? sc.noteFr : sc.noteEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-slate-400 mb-3">
                  3 · {isFr ? 'Options complémentaires' : 'Optional add-ons'}
                </p>
                <div className="space-y-2.5">
                  {EVENT_ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-white/[0.05] border-[#24D9FF]/50'
                            : 'bg-[#070710] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-xs sm:text-sm text-slate-200">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="accent-[#24D9FF] w-4 h-4 cursor-pointer"
                          />
                          {isFr ? addon.labelFr : addon.labelEn}
                        </span>
                        <span className="font-mono text-xs text-[#24D9FF] shrink-0 tabular-nums">
                          +{formatPrice(addon.priceMad, currency)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#24D9FF]/30 bg-[#0D0E1B] p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#24D9FF]">
                  {isFr ? 'Estimation indicative' : 'Estimated package'}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white mt-2">
                  {isFr
                    ? eventEstimate.product.labelFr
                    : eventEstimate.product.labelEn}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {isFr ? eventEstimate.scale.labelFr : eventEstimate.scale.labelEn}
                </p>

                <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>{isFr ? 'Forfait plateforme' : 'Platform package'}</span>
                    <span className="font-mono tabular-nums">
                      {formatPrice(eventEstimate.baseTotal, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>{isFr ? 'Options sélectionnées' : 'Selected add-ons'}</span>
                    <span className="font-mono tabular-nums">
                      {formatPrice(eventEstimate.addonTotal, currency)}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      {isFr ? 'Total estimé' : 'Estimated total'}
                    </span>
                    <span className="font-display text-4xl font-extrabold text-white tabular-nums">
                      {formatPrice(eventEstimate.grandTotal, currency)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const addonsList = EVENT_ADDONS.filter((a) =>
                    selectedAddons.includes(a.id)
                  )
                    .map((a) => (isFr ? a.labelFr : a.labelEn))
                    .join(', ');
                  sendPrefill(
                    `${isFr ? 'Devis événement' : 'Event quote'}: ${
                      isFr
                        ? eventEstimate.product.labelFr
                        : eventEstimate.product.labelEn
                    }`,
                    isFr
                      ? `Bonjour Mouad,\nJe souhaite un devis officiel pour un événement :\n- Solution : ${eventEstimate.product.labelFr}\n- Envergure : ${eventEstimate.scale.labelFr}\n- Options : ${addonsList || 'Aucune'}\n- Estimation : ${formatPrice(eventEstimate.grandTotal, currency)}\nDate / lieu prévu : `
                      : `Hello Mouad,\nI would like an official quote for an event:\n- Platform: ${eventEstimate.product.labelEn}\n- Scale: ${eventEstimate.scale.labelEn}\n- Add-ons: ${addonsList || 'None'}\n- Estimate: ${formatPrice(eventEstimate.grandTotal, currency)}\nTarget date / venue: `
                  );
                }}
                className="mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider bg-[#24D9FF] text-[#070710] hover:bg-[#49e0ff] transition-colors cursor-pointer"
              >
                <span>
                  {isFr ? 'Demander ce devis événement' : 'Request Event Quote'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: Custom Audits & Workshops */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {AUDIT_SERVICES.map((svc) => (
              <article
                key={svc.id}
                className="rounded-2xl border border-white/10 hover:border-white/25 bg-[#0D0E1B] p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <p
                    className="text-xs font-mono uppercase tracking-[0.16em]"
                    style={{ color: svc.accentHex }}
                  >
                    {isFr ? 'Prestation directe' : 'Direct service'}
                  </p>
                  <h3 className="font-display text-2xl font-bold uppercase text-white mt-2 leading-tight">
                    {isFr ? svc.titleFr : svc.titleEn}
                  </h3>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    {isFr ? svc.summaryFr : svc.summaryEn}
                  </p>
                  <p className="mt-5 font-display text-3xl font-extrabold text-white tabular-nums">
                    {formatPrice(svc.rateMad, currency)}
                    <span className="text-xs font-sans font-normal text-slate-400 ml-2">
                      / {isFr ? svc.unitFr : svc.unitEn}
                    </span>
                  </p>
                  <ul className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs sm:text-sm text-slate-300">
                    {(isFr ? svc.deliverablesFr : svc.deliverablesEn).map(
                      (item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: svc.accentHex }}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    sendPrefill(
                      `${isFr ? 'Prestation' : 'Service'}: ${
                        isFr ? svc.titleFr : svc.titleEn
                      }`,
                      isFr
                        ? `Bonjour Mouad,\nJe souhaite réserver : ${svc.titleFr} (à partir de ${formatPrice(svc.rateMad, currency)} / ${svc.unitFr}).\nSport / objectif : `
                        : `Hello Mouad,\nI would like to book: ${svc.titleEn} (starting at ${formatPrice(svc.rateMad, currency)} / ${svc.unitEn}).\nSport / goal: `
                    )
                  }
                  className="mt-7 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-white/5 text-white border border-white/15 hover:border-[#24D9FF]/60 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>{isFr ? 'Réserver' : 'Book Service'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}

        {/* TAB 4: Sponsorships */}
        {activeTab === 'sponsors' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {SPONSOR_SLOTS.map((slot) => (
              <article
                key={slot.id}
                className="rounded-2xl border border-white/10 hover:border-white/25 bg-[#0D0E1B] p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <p
                    className="text-xs font-mono uppercase tracking-[0.16em]"
                    style={{ color: slot.accentHex }}
                  >
                    {isFr ? 'Espace Sponsor' : 'Sponsor Inventory'}
                  </p>
                  <h3 className="font-display text-2xl font-bold uppercase text-white mt-2">
                    {isFr ? slot.slotFr : slot.slotEn}
                  </h3>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    {isFr ? slot.placementFr : slot.placementEn}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    {isFr ? slot.visibilityFr : slot.visibilityEn}
                  </p>
                  <p className="mt-5 font-display text-3xl font-extrabold text-white tabular-nums">
                    {formatPrice(slot.rateMad, currency)}
                    <span className="text-xs font-sans font-normal text-slate-400 ml-2">
                      / {isFr ? slot.periodFr : slot.periodEn}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    sendPrefill(
                      `${isFr ? 'Sponsoring' : 'Sponsorship'}: ${
                        isFr ? slot.slotFr : slot.slotEn
                      }`,
                      isFr
                        ? `Bonjour Mouad,\nNotre marque est intéressée par l’emplacement « ${slot.slotFr} » (${formatPrice(slot.rateMad, currency)} / ${slot.periodFr}).\nMarque / période souhaitée : `
                        : `Hello Mouad,\nOur brand is interested in the "${slot.slotEn}" placement (${formatPrice(slot.rateMad, currency)} / ${slot.periodEn}).\nBrand / preferred window: `
                    )
                  }
                  className="mt-7 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-[#8D3CFF] text-white hover:bg-[#7A28F0] transition-colors cursor-pointer"
                >
                  <span>
                    {isFr ? 'Réserver cet emplacement' : 'Reserve Sponsor Slot'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}

        {/* TAB 5: Gear & Affiliate Partners */}
        {activeTab === 'gear' && (
          <div>
            <div className="mb-6 rounded-xl border border-white/10 bg-[#0D0E1B] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-300">
                {isFr
                  ? 'Espace affiliation transparent : recommandations matériel testées pour l’aviron, le basketball et la voile. Prêt à accueillir vos liens partenaires trackés.'
                  : 'Transparent affiliate showcase: curated field gear categories for rowing, basketball, and sailing. Ready for verified partner tracking links.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  sendPrefill(
                    isFr
                      ? 'Partenariat équipementier / affiliation'
                      : 'Gear / Affiliate Partnership',
                    isFr
                      ? 'Bonjour Mouad,\nNous souhaitons devenir partenaire matériel / affiliation sur MOTION AI.\nCatalogue / commission proposée : '
                      : 'Hello Mouad,\nWe would like to join MOTION AI as a gear / affiliate partner.\nCatalog / proposed commission: '
                  )
                }
                className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider bg-[#FF6B1A] text-white hover:bg-[#ff7f38] transition-colors cursor-pointer"
              >
                <Handshake className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isFr ? 'Devenir partenaire' : 'Apply as Partner'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {GEAR_PARTNER_CATEGORIES.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#0D0E1B] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono mb-2">
                      <span style={{ color: item.accentHex }}>
                        {isFr ? item.categoryFr : item.categoryEn}
                      </span>
                      <span className="text-slate-400">{item.sportTag}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold uppercase text-white leading-snug">
                      {isFr ? item.titleFr : item.titleEn}
                    </h3>
                    <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                      {isFr ? item.whyFr : item.whyEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      sendPrefill(
                        `${isFr ? 'Lien partenaire matériel' : 'Gear partner slot'}: ${
                          isFr ? item.titleFr : item.titleEn
                        }`,
                        isFr
                          ? `Bonjour Mouad,\nJe souhaite obtenir des recommandations ou proposer un produit pour : ${item.titleFr}.`
                          : `Hello Mouad,\nI would like recommendations or to feature a product in: ${item.titleEn}.`
                      )
                    }
                    className="mt-5 text-left inline-flex items-center gap-1.5 text-xs font-medium text-[#24D9FF] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>
                      {isFr ? 'Proposer / Demander' : 'Feature / Inquire'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
