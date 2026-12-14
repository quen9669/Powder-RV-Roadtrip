import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Beer,
  Calculator,
  CheckCircle2,
  Compass,
  DollarSign,
  Download,
  ExternalLink,
  Fuel,
  Plus,
  RefreshCw,
  ShoppingCart,
  Snowflake,
  Ticket,
  Trash2,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import { RENTAL_INFO } from '../data/rentalInfo';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { FALLBACK_FX_RATES, fetchLiveFxRates, type LiveFxRates } from '../services/currency';
import type { TabId } from '../types';

interface BudgetViewProps {
  totalTripKm: number;
  activeScenarioName: string;
  totalSkiDays: number;
  passUsage: Record<string, [boolean, boolean]>;
  onNavigateTab: (tab: TabId) => void;
}

type PassMode = 'full_mc' | 'mc_extra' | 'no_pass';
type FoodMode = 'groceries' | 'mixed' | 'full_restos';
type RvMode = 'autonomous' | 'mixed' | 'full_parks';

interface GroupExpense {
  id: string;
  label: string;
  amount: number;
  currency: 'USD' | 'CAD' | 'EUR';
  paidBy: string;
}

const TRIP_DAYS = 11;
const GROUP_SIZE = RENTAL_INFO.passengers; // 5
const AVG_WINDOW_TICKET_USD = 290; // Tarifs guichet 2026-27 (JH $374, Big Sky $289, etc.)
const MC_PASS_COST_USD = 759; // Coût déjà payé par adulte
const DEFAULT_TRAVELERS = ['Skieur 1 (Jean-R.)', 'Skieur 2', 'Skieur 3', 'Skieur 4', 'Skieur 5'];

export function BudgetView({
  totalTripKm,
  activeScenarioName,
  totalSkiDays,
  passUsage,
  onNavigateTab,
}: BudgetViewProps) {
  const [fx, setFx] = useState<LiveFxRates>(FALLBACK_FX_RATES);
  const [fxLoading, setFxLoading] = useState(false);

  const [passMode, setPassMode] = useLocalStorage<PassMode>('powder_budget_pass_mode', 'full_mc');
  const [extraHalfPriceDays, setExtraHalfPriceDays] = useLocalStorage<number>('powder_budget_extra_days', 2);
  const [foodMode, setFoodMode] = useLocalStorage<FoodMode>('powder_budget_food_mode', 'mixed');
  const [dailyFoodPerPersonUsd, setDailyFoodPerPersonUsd] = useLocalStorage<number>('powder_budget_daily_food', 75);
  const [rvMode, setRvMode] = useLocalStorage<RvMode>('powder_budget_rv_mode', 'mixed');
  const [rvParksTotalUsd, setRvParksTotalUsd] = useLocalStorage<number>('powder_budget_rv_usd', 390);
  const [secondDriver, setSecondDriver] = useLocalStorage<boolean>('powder_budget_second_driver', true);
  const [fuelConsumptionL100, setFuelConsumptionL100] = useLocalStorage<number>('powder_budget_l100', 32);
  const [fuelPriceCadPerL, setFuelPriceCadPerL] = useLocalStorage<number>('powder_budget_fuel_cad_v2', 1.2);
  const [includeEstaI94, setIncludeEstaI94] = useLocalStorage<boolean>('powder_budget_esta_i94', true);
  const [utaBusDays, setUtaBusDays] = useLocalStorage<number>('powder_budget_uta_days', 2);
  const [yellowstonePass, setYellowstonePass] = useLocalStorage<boolean>('powder_budget_yell_pass', false);
  const [activitiesPerPersonUsd, setActivitiesPerPersonUsd] = useLocalStorage<number>('powder_budget_act_usd', 75);

  // Partage des dépenses à 5
  const [travelers, setTravelers] = useLocalStorage<string[]>('powder_split_names', DEFAULT_TRAVELERS);
  const [expenses, setExpenses] = useLocalStorage<GroupExpense[]>('powder_split_expenses', []);
  const [newExpLabel, setNewExpLabel] = useState('');
  const [newExpAmount, setNewExpAmount] = useState('');
  const [newExpCurrency, setNewExpCurrency] = useState<'USD' | 'CAD' | 'EUR'>('USD');
  const [newExpPayer, setNewExpPayer] = useState(travelers[0] ?? DEFAULT_TRAVELERS[0]);

  const loadFx = async (force = false) => {
    setFxLoading(true);
    try {
      const next = await fetchLiveFxRates(force);
      setFx(next);
    } finally {
      setFxLoading(false);
    }
  };

  useEffect(() => {
    loadFx(false);
  }, []);

  const handleSelectFoodMode = (mode: FoodMode) => {
    setFoodMode(mode);
    if (mode === 'groceries') setDailyFoodPerPersonUsd(35);
    else if (mode === 'mixed') setDailyFoodPerPersonUsd(75);
    else setDailyFoodPerPersonUsd(125);
  };

  const handleSelectRvMode = (mode: RvMode) => {
    setRvMode(mode);
    if (mode === 'autonomous') setRvParksTotalUsd(200);
    else if (mode === 'mixed') setRvParksTotalUsd(390);
    else setRvParksTotalUsd(680);
  };

  const checkedMcDays = useMemo(
    () => Object.values(passUsage).reduce((sum, pair) => sum + (pair[0] ? 1 : 0) + (pair[1] ? 1 : 0), 0),
    [passUsage]
  );

  const calc = useMemo(() => {
    const rentalBaseCad = RENTAL_INFO.pricing.totalCad;
    const secondDriverCad = secondDriver ? 150 : 0;
    const kmOver = Math.max(0, totalTripKm - RENTAL_INFO.includedKm.totalKm);
    const extraKmCad = Math.round(kmOver * RENTAL_INFO.pricing.extraKmRateCad);
    const rvBaseAndOptionsCad = rentalBaseCad + secondDriverCad + extraKmCad;

    const litersUsed = Math.round((totalTripKm / 100) * fuelConsumptionL100);
    const fuelCad = Math.round(litersUsed * fuelPriceCadPerL);
    const propaneCad = 150;
    const fuelAndPropaneCad = fuelCad + propaneCad;

    const rvSitesCad = Math.round(rvParksTotalUsd * fx.cadPerUsd);

    const foodGroupUsd = dailyFoodPerPersonUsd * TRIP_DAYS * GROUP_SIZE;
    const foodGroupCad = Math.round(foodGroupUsd * fx.cadPerUsd);

    // 50 % off applies to 2026-27 window rate (~$145 Big Sky to $187 JH -> ~$165 avg)
    let extraLiftUsd = 0;
    if (passMode === 'mc_extra') {
      extraLiftUsd = extraHalfPriceDays * 165 * GROUP_SIZE;
    } else if (passMode === 'no_pass') {
      extraLiftUsd = totalSkiDays * AVG_WINDOW_TICKET_USD * GROUP_SIZE;
    }

    // Audits : ESTA ($40) + I-94 ($30) = $70/pers = $350 groupe
    const estaI94Usd = includeEstaI94 ? 70 * GROUP_SIZE : 0;
    // Bus UTA : $5/aller * 2 = $10/pers/jour * 5 = $50/j (non inclus MC)
    const utaBusUsd = utaBusDays * 10 * GROUP_SIZE;
    // Pass Yellowstone Non-résident 2026+ : $250 (au lieu de $535)
    const parkPassUsd = yellowstonePass ? 250 : 0;

    const activitiesGroupUsd = activitiesPerPersonUsd * GROUP_SIZE + estaI94Usd + utaBusUsd + parkPassUsd;
    const passesAndFeesCad = Math.round((extraLiftUsd + activitiesGroupUsd) * fx.cadPerUsd);

    const grandTotalCad =
      rvBaseAndOptionsCad + fuelAndPropaneCad + rvSitesCad + foodGroupCad + passesAndFeesCad;
    const grandTotalUsd = Math.round(grandTotalCad / fx.cadPerUsd);
    const grandTotalEur = Math.round(grandTotalCad / fx.cadPerEur);

    const perPersonCad = Math.round(grandTotalCad / GROUP_SIZE);
    const perPersonUsd = Math.round(grandTotalUsd / GROUP_SIZE);
    const perPersonEur = Math.round(grandTotalEur / GROUP_SIZE);

    const mcGrossSavingsUsd =
      passMode === 'no_pass' ? 0 : checkedMcDays * GROUP_SIZE * AVG_WINDOW_TICKET_USD;
    const mcPassesPaidUsd = GROUP_SIZE * MC_PASS_COST_USD;
    const mcNetSavingsUsd = mcGrossSavingsUsd - mcPassesPaidUsd;

    const items = [
      {
        label: 'Location MH-A + Options',
        cad: Math.round(rvBaseAndOptionsCad),
        color: 'bg-[#0F233A]',
        detail: secondDriver ? 'Devis SOZ885450-1 + 2e conducteur ($150)' : 'Devis SOZ885450-1 de base',
      },
      {
        label: `Essence (${fuelConsumptionL100}L/100) + Propane`,
        cad: Math.round(fuelAndPropaneCad),
        color: 'bg-sky-500',
        detail: `~${litersUsed} L à $${fuelPriceCadPerL.toFixed(2)} CAD/L (~$3.26/gal US)`,
      },
      {
        label: 'RV Parks & Nuits Hiver',
        cad: Math.round(rvSitesCad),
        color: 'bg-emerald-500',
        detail: `$${rvParksTotalUsd} USD au total`,
      },
      {
        label: 'Courses, Restos, IPA & Pourboires (18%)',
        cad: Math.round(foodGroupCad),
        color: 'bg-amber-500',
        detail: `$${dailyFoodPerPersonUsd}/pers/j × 11j`,
      },
      {
        label: 'ESTA/I-94, Bus UTA, Parcs & Activités',
        cad: Math.round(passesAndFeesCad),
        color: 'bg-purple-500',
        detail: `ESTA/I-94 ($${estaI94Usd}) · UTA ($${utaBusUsd}) · Parcs ($${parkPassUsd}) + act.`,
      },
    ];

    return {
      kmOver,
      extraKmCad,
      litersUsed,
      fuelCad,
      propaneCad,
      rvSitesCad,
      foodGroupCad,
      extraLiftUsd,
      estaI94Usd,
      utaBusUsd,
      parkPassUsd,
      passesAndFeesCad,
      grandTotalCad,
      grandTotalUsd,
      grandTotalEur,
      perPersonCad,
      perPersonUsd,
      perPersonEur,
      mcGrossSavingsUsd,
      mcPassesPaidUsd,
      mcNetSavingsUsd,
      items,
    };
  }, [
    secondDriver,
    totalTripKm,
    fuelConsumptionL100,
    fuelPriceCadPerL,
    rvParksTotalUsd,
    dailyFoodPerPersonUsd,
    passMode,
    extraHalfPriceDays,
    totalSkiDays,
    includeEstaI94,
    utaBusDays,
    yellowstonePass,
    activitiesPerPersonUsd,
    checkedMcDays,
    fx,
  ]);

  // Calcul partage des dépenses à 5 (converti en EUR via taux live)
  const splitSummary = useMemo(() => {
    const toEur = (amount: number, cur: 'USD' | 'CAD' | 'EUR') => {
      if (cur === 'EUR') return amount;
      if (cur === 'CAD') return amount / fx.cadPerEur;
      return (amount * fx.cadPerUsd) / fx.cadPerEur;
    };

    const paidByPerson: Record<string, number> = {};
    travelers.forEach((t) => {
      paidByPerson[t] = 0;
    });

    let totalEur = 0;
    expenses.forEach((e) => {
      const eur = toEur(e.amount, e.currency);
      totalEur += eur;
      paidByPerson[e.paidBy] = (paidByPerson[e.paidBy] || 0) + eur;
    });

    const shareEur = totalEur / travelers.length;
    const balances = travelers.map((name) => ({
      name,
      paidEur: paidByPerson[name] || 0,
      netEur: (paidByPerson[name] || 0) - shareEur,
    }));

    return { totalEur, shareEur, balances };
  }, [expenses, travelers, fx]);

  const handleAddExpense = () => {
    const amt = parseFloat(newExpAmount);
    if (!newExpLabel.trim() || Number.isNaN(amt) || amt <= 0) return;
    setExpenses((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        label: newExpLabel.trim(),
        amount: amt,
        currency: newExpCurrency,
        paidBy: newExpPayer,
      },
    ]);
    setNewExpLabel('');
    setNewExpAmount('');
  };

  const handleExportCsv = () => {
    const header = 'Libelle,Montant,Devise,PayePar\n';
    const rows = expenses
      .map((e) => `"${e.label.replace(/"/g, '""')}",${e.amount},${e.currency},"${e.paidBy}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `depenses-roadtrip-${RENTAL_INFO.quoteRef}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* HEADER + GRAND TOTAL STICKY SUMMARY CARD */}
      <section className="rounded-[2rem] bg-[#0F233A] text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-sky-200 mb-2">
              <Calculator className="w-3.5 h-3.5" />
              Simulateur Budget Audité · {GROUP_SIZE} Skieurs · {TRIP_DAYS} Jours
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              💰 Budget Camping-Car, Douane (ESTA/I-94), Bus UTA &amp; Parcs
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/85 mt-1">
              Synchronisé sur <strong>{activeScenarioName}</strong> ({totalTripKm.toLocaleString('fr-FR')} km · {totalSkiDays}j
              ski) et devis CanaDream <strong>#{RENTAL_INFO.quoteRef}</strong> (CAD $
              {RENTAL_INFO.pricing.totalCad.toLocaleString('en-US')}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => loadFx(true)}
              disabled={fxLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 cursor-pointer"
              title="Actualiser les taux de change BCE"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fxLoading ? 'animate-spin' : ''}`} />
              FX {fx.isLive ? 'Direct' : 'Secours'} : 1€={fx.cadPerEur} CAD
            </button>
            <button
              onClick={() => onNavigateTab('itinerary')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Changer d’itinéraire
            </button>
          </div>
        </div>

        {/* TOP KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white text-[#0F233A] p-4 shadow-sm">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-600" />
              Coût Estimé / Personne (sur place, ÷ 5)
            </div>
            <div className="font-mono-tech text-3xl font-extrabold mt-1">
              ~{calc.perPersonEur.toLocaleString('fr-FR')} €
            </div>
            <div className="text-xs font-mono-tech font-bold text-slate-600 mt-1">
              ${calc.perPersonCad.toLocaleString('fr-FR')} CAD · ${calc.perPersonUsd.toLocaleString('fr-FR')} USD
            </div>
            <div className="text-[10px] text-slate-500 mt-1">
              {fx.updatedAt} · 1 USD = {fx.cadPerUsd} CAD · 1 EUR = {fx.cadPerEur} CAD
            </div>
          </div>

          <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
              Total Groupe (5 pers. · Hors vols &amp; pass déjà payés)
            </div>
            <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold mt-1 text-white">
              ~{calc.grandTotalEur.toLocaleString('fr-FR')} €
            </div>
            <div className="text-xs font-mono-tech text-sky-200 mt-1">
              ${calc.grandTotalCad.toLocaleString('fr-FR')} CAD · ${calc.grandTotalUsd.toLocaleString('fr-FR')} USD
            </div>
            <div className="text-[11px] text-sky-100/80 mt-1">
              Inclut ${calc.estaI94Usd} ESTA/I-94 + ${calc.utaBusUsd} Bus UTA + ${calc.parkPassUsd} Parcs
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-500/20 border border-emerald-300/30 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
              🎟️ Économie NETTE Mountain Collective (5 pass déjà payés)
            </div>
            <div className="font-mono-tech text-2xl sm:text-3xl font-extrabold mt-1 text-emerald-300">
              {calc.mcNetSavingsUsd >= 0 ? `+${calc.mcNetSavingsUsd.toLocaleString('en-US')}` : calc.mcNetSavingsUsd} $
            </div>
            <div className="text-xs text-emerald-100 mt-1">
              Brut ~${calc.mcGrossSavingsUsd.toLocaleString('en-US')} USD ({checkedMcDays}j × 5 × ~${AVG_WINDOW_TICKET_USD}) − ${calc.mcPassesPaidUsd.toLocaleString('en-US')} pass payés
            </div>
            <div className="text-[11px] text-emerald-200/90 mt-1">
              Note : Tram Big Sky ($10–$40) en supplément Autocharge
            </div>
          </div>
        </div>

        {/* VISUAL PROPORTION BAR */}
        <div className="mt-5">
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-white/15">
            {calc.items.map((item) => {
              const pct = Math.max(2, Math.round((item.cad / calc.grandTotalCad) * 100));
              return (
                <div
                  key={item.label}
                  style={{ width: `${pct}%` }}
                  className={item.color}
                  title={`${item.label}: $${item.cad} CAD (${pct}%)`}
                />
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 mt-2.5 text-[11px] text-sky-100">
            {calc.items.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${item.color} border border-white/40`} />
                {item.label} : <strong className="font-mono-tech">${item.cad.toLocaleString('fr-FR')} CAD</strong>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE CONTROLS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. MOUNTAIN COLLECTIVE PASS MODE */}
        <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0F233A] flex items-center gap-2">
              <Ticket className="w-5 h-5 text-sky-600" />
              1. Forfaits Ski &amp; Mountain Collective (Déjà payés : 5 × $759)
            </h2>
            <span className="text-xs font-mono-tech font-bold text-sky-700">
              {passMode === 'full_mc' ? '$0 guichet' : `+$${calc.extraLiftUsd.toLocaleString('en-US')} USD`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: 'full_mc' as PassMode,
                title: '🎟️ 100% Mountain Collective',
                sub: '2j gratuits/station, $0 extra forfait',
              },
              {
                id: 'mc_extra' as PassMode,
                title: '⚡ Pass + Jours -50%',
                sub: '3e jour ~$145 (Big Sky) – $187 (JH)',
              },
              {
                id: 'no_pass' as PassMode,
                title: '💸 Comparatif Sans Pass',
                sub: `Guichet (~$${AVG_WINDOW_TICKET_USD} × ${totalSkiDays}j)`,
              },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setPassMode(opt.id)}
                className={`text-left rounded-2xl border p-3 transition cursor-pointer ${
                  passMode === opt.id
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-500/20'
                    : 'bg-slate-50/70 border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="text-xs font-extrabold text-[#0F233A]">{opt.title}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>

          {passMode === 'mc_extra' && (
            <label className="block rounded-2xl bg-sky-50/60 border border-sky-200 p-3.5">
              <div className="flex justify-between text-xs font-bold text-[#0F233A]">
                <span>Jours à −50 % (~$165 USD/j moyen 2026-27)</span>
                <span className="font-mono-tech text-sky-700">{extraHalfPriceDays} jour(s)</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                step="1"
                value={extraHalfPriceDays}
                onChange={(e) => setExtraHalfPriceDays(Number(e.target.value))}
                className="w-full mt-2 accent-sky-600"
              />
            </label>
          )}
        </section>

        {/* 2. FOOD: GROCERIES VS RESTAURANTS & TIPS */}
        <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0F233A] flex items-center gap-2">
              <Beer className="w-5 h-5 text-amber-500" />
              2. Courses RV vs Restos US, IPA &amp; Pourboires (18–20 %)
            </h2>
            <span className="text-xs font-mono-tech font-bold text-amber-700">
              ${calc.foodGroupCad.toLocaleString('fr-FR')} CAD / groupe
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: 'groceries' as FoodMode,
                title: '🛒 100% Courses RV',
                sub: 'WinCo (cash USD!) cuisiné (~$35/j)',
              },
              {
                id: 'mixed' as FoodMode,
                title: '🍔 Mix Courses + Restos',
                sub: 'Courses + 1 resto/IPA + 18% tip (~$75/j)',
              },
              {
                id: 'full_restos' as FoodMode,
                title: '🥩 Full Restos & IPA',
                sub: 'Steakhouses + tips 20% (~$125/j)',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectFoodMode(opt.id)}
                className={`text-left rounded-2xl border p-3 transition cursor-pointer ${
                  foodMode === opt.id
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-500/20'
                    : 'bg-slate-50/70 border-slate-200 hover:border-amber-300'
                }`}
              >
                <div className="text-xs font-extrabold text-[#0F233A]">{opt.title}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>

          <label className="block rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
            <div className="flex justify-between text-xs font-bold text-[#0F233A]">
              <span className="inline-flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
                Budget ajusté / personne / jour (pourboires US inclus)
              </span>
              <span className="font-mono-tech text-amber-700">${dailyFoodPerPersonUsd} USD/j</span>
            </div>
            <input
              type="range"
              min="25"
              max="150"
              step="5"
              value={dailyFoodPerPersonUsd}
              onChange={(e) => setDailyFoodPerPersonUsd(Number(e.target.value))}
              className="w-full mt-2 accent-amber-500"
            />
          </label>
        </section>

        {/* 3. RV CAMPING NIGHTS & FUEL (32 L/100 @ 1.20 CAD/L) */}
        <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0F233A] flex items-center gap-2">
              <Truck className="w-5 h-5 text-emerald-600" />
              3. Campings Hiver &amp; Carburant V8 (~30–35 L/100 km)
            </h2>
            <span className="text-xs font-mono-tech font-bold text-emerald-700">
              ${rvParksTotalUsd} USD nuit + ${calc.fuelCad} CAD essence
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'autonomous' as RvMode, title: '❄️ Max Autonome', sub: 'Targhee $43.20 + haltes (~$200)' },
              { id: 'mixed' as RvMode, title: '⚖️ Mix Réaliste', sub: '6 nuits hookup + 4 autonomes (~$390)' },
              { id: 'full_parks' as RvMode, title: '🔌 100% RV Parks', sub: '10 nuits 30A/50A (~$680)' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelectRvMode(opt.id)}
                className={`text-left rounded-2xl border p-3 transition cursor-pointer ${
                  rvMode === opt.id
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20'
                    : 'bg-slate-50/70 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="text-xs font-extrabold text-[#0F233A]">{opt.title}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div className="flex justify-between text-xs font-bold text-[#0F233A]">
                <span>⛽ Conso. MH-A hiver</span>
                <span className="font-mono-tech text-sky-700">{fuelConsumptionL100} L/100km</span>
              </div>
              <input
                type="range"
                min="24"
                max="38"
                step="1"
                value={fuelConsumptionL100}
                onChange={(e) => setFuelConsumptionL100(Number(e.target.value))}
                className="w-full mt-2 accent-sky-600"
              />
              <div className="text-[10px] text-slate-500">~{calc.litersUsed} L sur {totalTripKm} km</div>
            </label>

            <label className="block rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div className="flex justify-between text-xs font-bold text-[#0F233A]">
                <span className="inline-flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-sky-600" />
                  Prix essence US Rockies
                </span>
                <span className="font-mono-tech text-sky-700">${fuelPriceCadPerL.toFixed(2)} CAD/L</span>
              </div>
              <input
                type="range"
                min="1.05"
                max="1.85"
                step="0.05"
                value={fuelPriceCadPerL}
                onChange={(e) => setFuelPriceCadPerL(Number(e.target.value))}
                className="w-full mt-2 accent-sky-600"
              />
              <div className="text-[10px] text-slate-500">EIA Déc. 2026 : ~$3.26/gal ≈ $1.20 CAD/L</div>
            </label>
          </div>
        </section>

        {/* 4. MANDATORY US FEES: ESTA + I-94 + UTA BUS + NATIONAL PARKS */}
        <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[#0F233A]">
            4. Douane US (ESTA + I-94), Bus UTA, Parcs &amp; Options
          </h2>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3 cursor-pointer">
            <div className="text-xs">
              <div className="font-extrabold text-[#0F233A]">🛂 5 × ESTA ($40) + I-94 terrestre ($30) = +$350 USD</div>
              <div className="text-[11px] text-slate-600">Obligatoires tous les deux par la route (tarifs sept. 2025+)</div>
            </div>
            <input
              type="checkbox"
              checked={includeEstaI94}
              onChange={(e) => setIncludeEstaI94(e.target.checked)}
              className="w-4 h-4 accent-sky-600 shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3 cursor-pointer">
            <div className="text-xs">
              <div className="font-extrabold text-[#0F233A]">🐺 Pass Annuel Nonresident Parcs US (+$250 USD)</div>
              <div className="text-[11px] text-slate-600">
                Indispensable si vous entrez à Yellowstone Lamar Valley (évite $35 + 5×$100 = $535 !)
              </div>
            </div>
            <input
              type="checkbox"
              checked={yellowstonePass}
              onChange={(e) => setYellowstonePass(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 shrink-0"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div className="flex justify-between text-xs font-bold text-[#0F233A]">
                <span>🚌 Jours Bus UTA 994/CS1</span>
                <span className="font-mono-tech text-purple-700">${calc.utaBusUsd} USD</span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                step="1"
                value={utaBusDays}
                onChange={(e) => setUtaBusDays(Number(e.target.value))}
                className="w-full mt-2 accent-purple-600"
              />
              <div className="text-[10px] text-slate-500">{utaBusDays}j × 5 × $10 A/R (non inclus MC)</div>
            </label>

            <label className="block rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div className="flex justify-between text-xs font-bold text-[#0F233A]">
                <span>♨️ Bains, Tram Big Sky, Elk</span>
                <span className="font-mono-tech text-purple-700">${activitiesPerPersonUsd} USD/pers</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                step="5"
                value={activitiesPerPersonUsd}
                onChange={(e) => setActivitiesPerPersonUsd(Number(e.target.value))}
                className="w-full mt-2 accent-purple-600"
              />
              <div className="text-[10px] text-slate-500">Tram JH/Big Sky Autocharge, bains, etc.</div>
            </label>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3 cursor-pointer">
            <div className="flex items-center gap-2 text-xs">
              <UserPlus className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="font-bold text-[#0F233A]">2e Conducteur CanaDream (+$150 CAD estimé au comptoir)</span>
            </div>
            <input
              type="checkbox"
              checked={secondDriver}
              onChange={(e) => setSecondDriver(e.target.checked)}
              className="w-4 h-4 accent-sky-600 shrink-0"
            />
          </label>
        </section>
      </div>

      {/* DETAILED LINE-ITEM TABLE */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-extrabold text-[#0F233A] flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            Détail Poste par Poste (Taux {fx.isLive ? 'direct BCE' : 'secours 1.54 / 1.40'})
          </h2>
          <a
            href={RENTAL_INFO.pickup.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:underline"
          >
            Dépôt CanaDream Calgary <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Poste de dépense</th>
                <th className="py-2.5 px-2">Hypothèse active</th>
                <th className="py-2.5 px-2 text-right">Total Groupe (CAD)</th>
                <th className="py-2.5 px-2 text-right">Par Skieur (CAD)</th>
                <th className="py-2.5 pl-2 text-right">Par Skieur (€ live)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {calc.items.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-bold text-[#0F233A] flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${row.color}`} />
                    {row.label}
                  </td>
                  <td className="py-3 px-2 text-xs text-slate-600">{row.detail}</td>
                  <td className="py-3 px-2 text-right font-mono-tech font-bold text-[#0F233A]">
                    ${row.cad.toLocaleString('fr-FR')} CAD
                  </td>
                  <td className="py-3 px-2 text-right font-mono-tech text-slate-700">
                    ${Math.round(row.cad / GROUP_SIZE).toLocaleString('fr-FR')} CAD
                  </td>
                  <td className="py-3 pl-2 text-right font-mono-tech font-semibold text-sky-800">
                    ~{Math.round(row.cad / GROUP_SIZE / fx.cadPerEur).toLocaleString('fr-FR')} €
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-900 text-white font-bold">
                <td className="py-3.5 px-3 rounded-l-xl">TOTAL SUR PLACE ESTIMÉ</td>
                <td className="py-3.5 px-2 text-xs text-sky-200">
                  {activeScenarioName} · 11j / 5 pers.
                </td>
                <td className="py-3.5 px-2 text-right font-mono-tech">
                  ${calc.grandTotalCad.toLocaleString('fr-FR')} CAD
                </td>
                <td className="py-3.5 px-2 text-right font-mono-tech">
                  ${calc.perPersonCad.toLocaleString('fr-FR')} CAD
                </td>
                <td className="py-3.5 px-3 text-right font-mono-tech text-emerald-300 rounded-r-xl">
                  ~{calc.perPersonEur.toLocaleString('fr-FR')} € / pers
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-3 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>
            ℹ️ {RENTAL_INFO.pricing.extraKmRateNote}
          </span>
          <button
            onClick={() => onNavigateTab('rv')}
            className="inline-flex items-center gap-1 font-bold text-[#0F233A] hover:text-sky-700 cursor-pointer"
          >
            <Snowflake className="w-3.5 h-3.5 text-sky-600" />
            Contrat CanaDream &amp; vidanges <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* PARTAGE DES DÉPENSES À 5 ("QUI A PAYÉ QUOI") */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F233A] flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-600" />
              🧾 Carnet de Dépenses à 5 (« Qui a payé quoi » · Mode Splitwise local)
            </h2>
            <p className="text-xs text-slate-600">
              Enregistrez vos courses, pleins, RV parks et restaus en USD, CAD ou EUR : l’équilibre du groupe est calculé en direct.
            </p>
          </div>
          {expenses.length > 0 && (
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0F233A] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}
        </div>

        {/* Rename 5 travelers */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {travelers.map((t, i) => (
            <input
              key={i}
              type="text"
              value={t}
              onChange={(e) => {
                const next = [...travelers];
                next[i] = e.target.value;
                setTravelers(next);
              }}
              aria-label={`Prénom skieur ${i + 1}`}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-[#0F233A]"
            />
          ))}
        </div>

        {/* Add expense */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            value={newExpLabel}
            onChange={(e) => setNewExpLabel(e.target.value)}
            placeholder="Ex: WinCo Bozeman / Essences / Targhee Lot 2"
            className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={newExpAmount}
            onChange={(e) => setNewExpAmount(e.target.value)}
            placeholder="Montant"
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono-tech"
          />
          <select
            value={newExpCurrency}
            onChange={(e) => setNewExpCurrency(e.target.value as 'USD' | 'CAD' | 'EUR')}
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
          >
            <option value="USD">USD ($)</option>
            <option value="CAD">CAD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
          <select
            value={newExpPayer}
            onChange={(e) => setNewExpPayer(e.target.value)}
            className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
          >
            {travelers.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button
            onClick={handleAddExpense}
            className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#0F233A] hover:bg-[#19385b] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {splitSummary.balances.map((b) => (
            <div key={b.name} className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-xs">
              <div className="font-extrabold text-[#0F233A] truncate">{b.name}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Avancé : {b.paidEur.toFixed(0)} €
              </div>
              <div
                className={`font-mono-tech font-extrabold mt-1 ${
                  b.netEur >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {b.netEur >= 0 ? `+${b.netEur.toFixed(1)} € à recevoir` : `${b.netEur.toFixed(1)} € à rendre`}
              </div>
            </div>
          ))}
        </div>

        {expenses.length > 0 && (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between gap-2 text-xs bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/70"
              >
                <div>
                  <span className="font-bold text-[#0F233A]">{exp.label}</span>
                  <span className="text-slate-500 ml-2">payé par {exp.paidBy}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tech font-bold">
                    {exp.amount} {exp.currency}
                  </span>
                  <button
                    onClick={() => setExpenses((prev) => prev.filter((x) => x.id !== exp.id))}
                    className="text-rose-600 hover:text-rose-800 cursor-pointer"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 12 BONS PLANS ÉCONOMIES AUDITÉS */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#0F233A] flex items-center gap-2">
            💸 12 Plans Vérifiés pour Réduire les Coûts à 5 (Audit 2026-27)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Chiffres exacts 2026-27 : frais parcs non-résidents, navettes, essence Wyoming &amp; astuces locales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            {
              title: '1. Pass Yellowstone Nonresident $250 (au lieu de $535 !)',
              text: 'Depuis 2026, 5 non-résidents paient $35 + 5×$100 = $535 à l’entrée de Yellowstone/Grand Teton. Prenez 1 seul pass annuel Nonresident à $250 (couvre le conducteur + les 4 passagers) → -$285 USD !',
            },
            {
              title: '2. Faune de Grand Teton GRATUITE via US-89/191',
              text: 'La route US-89/191 longeant Grand Teton (Moose Junction, Antelope Flats) et le National Elk Refuge ne passent par AUCUN péage : observez orignaux, bisons et wapitis pour $0 (-$535).',
            },
            {
              title: '3. Grand Targhee Lot 2 en ligne ($43.20 vs $48) · jusqu’à 5 nuits',
              text: 'À $43.20/nuit réservé en ligne (+ pool pass pour douches), le Lot 2 de Targhee coûte moitié moins cher que Fireside ($75–$105) et peut servir de base même pour Jackson par Teton Pass sec (62 km).',
            },
            {
              title: '4. Big Sky : comparez le 3e jour −50 % (~$145) aux billets à $84',
              text: 'Le 3e jour −50 % (~$145 sur $289 guichet) est souvent plus cher que certains billets datés en ligne vendus dès $84 à Big Sky.',
            },
            {
              title: '5. Essence au Wyoming hors Jackson (Alpine / Afton ~ $2.73/gal)',
              text: 'Faites le plein à Alpine ou Afton plutôt qu’à Big Sky Meadow ou Teton Village ($0.60 à $1.00/gal plus chers). Aux US Rockies fin 2026, comptez ~$1.20 CAD/L.',
            },
            {
              title: '6. WinCo Bozeman (0 % taxe MT) — PRÉVOYEZ DU CASH USD !',
              text: 'WinCo Bozeman est 20–30 % moins cher et sans taxe de vente, MAIS n’accepte aucune carte de crédit (débit US PIN ou cash USD uniquement).',
            },
            {
              title: '7. Navettes SkiBig3 gratuites à Banff + Billet Jour Parks Canada',
              text: 'Laissez le MH-A à Banff et prenez la navette SkiBig3 incluse avec votre pass MC. Pour 1–2 jours, le billet journalier Parks Canada coûte moins cher que le Discovery Pass ($167.50 CAD).',
            },
            {
              title: '8. Louer & farter en vallée (−40 % vs pied des pistes)',
              text: 'Chez Ski ’N See (Sandy), Peaked Sports (Driggs) ou Gallatin Alpine (canyon Big Sky), économisez ~40 % par rapport aux boutiques d’altitude.',
            },
            {
              title: '9. Alta en semaine (lun–jeu) = Parking gratuit ($25 ven–dim)',
              text: 'Le parking d’Alta coûte $25 ven–dim/fériés (8h–13h, $150 amende). En MH-A 9 m, prenez plutôt les bus UTA 994 / CS1 / CS2 ($5/aller = $100 pour 5 sur 2j).',
            },
            {
              title: '10. Carte sans frais (Wise/Revolut) + eSIM Data + Cartes hors ligne',
              text: 'Évitez les frais bancaires étrangers et téléchargez Google Maps hors ligne : réseau quasi nul dans Gallatin Canyon, Snake River Canyon et Lamar Valley.',
            },
            {
              title: '11. Courses sèches à Balzac (Costco) · frais APRÈS la frontière',
              text: 'Les douanes USDA confisquent viandes, fruits et légumes achetés au Canada. Gardez vos achats frais pour Walmart Great Falls.',
            },
            {
              title: '12. Suivre votre compteur réel sous les 3 900 km',
              text: 'Gardez au moins ~300 km de marge de sécurité : évitez le détour Alpine (118 km) uniquement si Teton Pass est officiellement sec et déneigé.',
            },
          ].map((tip) => (
            <div key={tip.title} className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold text-[#0F233A] mb-0.5">{tip.title}</div>
                <p className="text-slate-600 leading-relaxed">{tip.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
