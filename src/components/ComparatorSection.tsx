import React, { useMemo } from 'react';
import {
  ElectrificationInputs,
  CarbonCreditInputs,
  Capability,
  CarbonPricePreset,
  ModelOutputs,
} from '../types';
import { CARBON_PRICES, ETA_PRESETS, Y_REF, DIGNITY_SCALAR } from '../constants';
import { computeModelOutputs, formatINR, formatNumber } from '../utils/math';
import {
  Zap,
  Flame,
  Scale,
  DollarSign,
  Users,
  Building2,
  TrendingUp,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Calculator,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface ComparatorSectionProps {
  alpha: number;
  eta: number;
  setEta: (val: number) => void;
  capabilities: Capability[];
  elecInputs: ElectrificationInputs;
  setElecInputs: React.Dispatch<React.SetStateAction<ElectrificationInputs>>;
  carbonInputs: CarbonCreditInputs;
  setCarbonInputs: React.Dispatch<React.SetStateAction<CarbonCreditInputs>>;
}

export function ComparatorSection({
  alpha,
  eta,
  setEta,
  capabilities,
  elecInputs,
  setElecInputs,
  carbonInputs,
  setCarbonInputs,
}: ComparatorSectionProps) {
  // Solve model outputs
  const outputs: ModelOutputs = useMemo(() => {
    return computeModelOutputs(elecInputs, carbonInputs, alpha, eta, capabilities);
  }, [elecInputs, carbonInputs, alpha, eta, capabilities]);

  // Carbon price preset handler
  const handleCarbonPresetChange = (preset: CarbonPricePreset) => {
    const info = CARBON_PRICES[preset];
    setCarbonInputs((prev) => {
      const newPrice = info.price;
      const newCost = Math.round(prev.tonnes * newPrice);
      return {
        ...prev,
        pricePreset: preset,
        pricePerTonne: newPrice,
        creditCost: newCost,
      };
    });
  };

  const handleCarbonTonnesChange = (newTonnes: number) => {
    const safeTonnes = Math.max(0, newTonnes);
    setCarbonInputs((prev) => ({
      ...prev,
      tonnes: safeTonnes,
      creditCost: Math.round(safeTonnes * prev.pricePerTonne),
    }));
  };

  const handleCarbonPriceChange = (newPrice: number) => {
    const safePrice = Math.max(0, newPrice);
    setCarbonInputs((prev) => ({
      ...prev,
      pricePreset: 'custom',
      pricePerTonne: safePrice,
      creditCost: Math.round(prev.tonnes * safePrice),
    }));
  };

  // Bar heights calculation for relative visualization
  const maxDAWR = Math.max(0.001, outputs.dawrElec, outputs.dawrCarbon);
  const elecBarHeightPct = Math.min(100, (outputs.dawrElec / maxDAWR) * 100);
  const carbonBarHeightPct = Math.min(100, (outputs.dawrCarbon / maxDAWR) * 100);

  // Verdict statement text
  const verdictText = useMemo(() => {
    const multStr = outputs.multiple.toFixed(1);
    if (outputs.winner === 'electrification') {
      return (
        <span>
          Under inequality-aversion parameter <strong className="text-[#F2B705] font-mono-math">η = {eta.toFixed(1)}</strong> and connection dignity <strong className="text-[#F2B705] font-mono-math">α = {alpha.toFixed(2)}</strong>,{' '}
          <strong className="text-[#F2B705]">village electrification</strong> returns{' '}
          <strong className="text-[#F2B705] font-mono-math text-base sm:text-lg">{multStr}× more social welfare</strong> per rupee invested than purchasing carbon offsets.
        </span>
      );
    } else {
      return (
        <span>
          Under inequality-aversion parameter <strong className="text-[#E07A44] font-mono-math">η = {eta.toFixed(1)}</strong> and connection dignity <strong className="text-[#E07A44] font-mono-math">α = {alpha.toFixed(2)}</strong>,{' '}
          <strong className="text-[#E07A44]">carbon credits</strong> return{' '}
          <strong className="text-[#E07A44] font-mono-math text-base sm:text-lg">{multStr}× more welfare</strong> per rupee invested than electrification under these cost assumptions.
        </span>
      );
    }
  }, [outputs, eta, alpha]);

  return (
    <section id="section-2-comparator" className="w-full py-8 space-y-6">
      
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1D2846] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono-math text-[#E07A44] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#E07A44]" />
            SECTION 2 — WELFARE COMPARATOR & DECISION MATRIX
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#EDEEF2]">
            Village Electrification vs. Carbon Credit
          </h2>
          <p className="text-sm text-[#8E9BB4] mt-1 max-w-3xl">
            Comparing Dignity-Adjusted Welfare Return (<span className="text-[#EDEEF2] font-mono-math">DAWR = Welfare / Cost</span>) across 
            marginal rupee allocations under distributional social welfare weighting (<span className="text-[#EDEEF2] font-mono-math">SWW(y) = (y_ref / y)^η</span>).
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono-math bg-[#161F38] border border-[#1D2846] px-3.5 py-2 rounded-xl text-[#8E9BB4]">
          <Scale className="w-4 h-4 text-[#F2B705]" />
          <span>Reference Income: <strong>{formatINR(Y_REF)}/yr</strong></span>
        </div>
      </div>

      {/* Shared Control: Slider for Inequality Aversion (eta) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#161F38] border border-[#2A375E] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#F2B705]" />
            <div>
              <h3 className="text-sm font-mono-math font-semibold text-[#EDEEF2]">
                Shared Distributional Aversion Parameter (η)
              </h3>
              <p className="text-xs text-[#8E9BB4]">
                Governs how much society prioritizes welfare improvements for low-income rural households over high-income entities.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-mono-math text-[#8E9BB4]">CURRENT η:</span>
            <span className="px-3 py-1 rounded-lg bg-[#1D2846] text-[#F2B705] font-mono-math font-bold text-base border border-[#F2B705]/40">
              η = {eta.toFixed(1)}
            </span>
          </div>
        </div>

        {/* The eta Slider */}
        <div className="space-y-1.5 pt-1">
          <input
            id="slider-eta-parameter"
            type="range"
            min="0"
            max="2.0"
            step="0.1"
            value={eta}
            onChange={(e) => setEta(parseFloat(e.target.value))}
            className="w-full accent-[#F2B705] bg-[#1D2846] h-2.5 rounded-lg cursor-pointer"
          />

          {/* Preset Buttons for Easy Economic Calibration */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2">
            {ETA_PRESETS.map((preset) => {
              const active = Math.abs(eta - preset.value) < 0.05;
              return (
                <button
                  key={`eta-preset-${preset.value}`}
                  type="button"
                  onClick={() => setEta(preset.value)}
                  className={`p-2 rounded-xl text-left border transition-all ${
                    active
                      ? 'bg-[#1D2846] border-[#F2B705] text-[#F2B705] glow-gold-subtle'
                      : 'bg-[#0F1729]/60 border-[#1D2846] text-[#8E9BB4] hover:border-[#2A375E] hover:text-[#EDEEF2]'
                  }`}
                >
                  <div className="text-xs font-mono-math font-bold">
                    η = {preset.value.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-[#8E9BB4] truncate mt-0.5">
                    {preset.value === 0 ? 'Utilitarian' : preset.value === 1 ? 'Logarithmic' : preset.value === 1.2 ? 'Dev. Norm' : preset.value === 2 ? 'Rawlsian' : 'Weighted'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Two Input Panels Side by Side (Gold Left vs Ember Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Panel: Electrification (Gold Theme) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#161F38] border-2 border-[#F2B705]/40 shadow-xl space-y-4 relative overflow-hidden">
          {/* Subtle gold radiance */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-[#F2B705]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between border-b border-[#1D2846] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#F2B705]/10 text-[#F2B705] border border-[#F2B705]/30">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono-math text-[#F2B705] uppercase tracking-wider font-semibold">
                  OPTION A
                </span>
                <h3 className="text-lg font-display font-semibold text-[#EDEEF2]">
                  Village Electrification
                </h3>
              </div>
            </div>
            <span className="text-xs font-mono-math px-2.5 py-1 rounded-full bg-[#F2B705]/10 border border-[#F2B705]/30 text-[#F2B705]">
              Rural Intervention
            </span>
          </div>

          {/* Electrification Input Fields */}
          <div className="space-y-3.5">
            {/* Households connected */}
            <div>
              <label htmlFor="elec-households" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                Households connected (N)
              </label>
              <div className="relative">
                <input
                  id="elec-households"
                  type="number"
                  min="1"
                  max="10000"
                  value={elecInputs.households}
                  onChange={(e) =>
                    setElecInputs((prev) => ({
                      ...prev,
                      households: Math.max(1, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#F2B705] text-sm font-mono-math text-[#EDEEF2] focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono-math text-[#8E9BB4]">
                  households
                </span>
              </div>
            </div>

            {/* Energy access before & after (2 columns) */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="elec-energy-before" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                  Energy before (e_before)
                </label>
                <div className="relative">
                  <input
                    id="elec-energy-before"
                    type="number"
                    step="0.1"
                    min="0"
                    max="8"
                    value={elecInputs.energyBefore}
                    onChange={(e) =>
                      setElecInputs((prev) => ({
                        ...prev,
                        energyBefore: Math.max(0, parseFloat(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#F2B705] text-xs font-mono-math text-[#EDEEF2] focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-2.5 text-[11px] font-mono-math text-[#8E9BB4]">
                    kWh/d
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="elec-energy-after" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                  Energy after (e_after)
                </label>
                <div className="relative">
                  <input
                    id="elec-energy-after"
                    type="number"
                    step="0.1"
                    min="0"
                    max="8"
                    value={elecInputs.energyAfter}
                    onChange={(e) =>
                      setElecInputs((prev) => ({
                        ...prev,
                        energyAfter: Math.max(0, parseFloat(e.target.value) || 0),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#F2B705] text-xs font-mono-math text-[#EDEEF2] focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-2.5 text-[11px] font-mono-math text-[#8E9BB4]">
                    kWh/d
                  </span>
                </div>
              </div>
            </div>

            {/* Village per-capita income */}
            <div>
              <label htmlFor="elec-village-income" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                Village per-capita income (y_village)
              </label>
              <div className="relative">
                <input
                  id="elec-village-income"
                  type="number"
                  step="1000"
                  min="1000"
                  value={elecInputs.villageIncome}
                  onChange={(e) =>
                    setElecInputs((prev) => ({
                      ...prev,
                      villageIncome: Math.max(1000, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#F2B705] text-sm font-mono-math text-[#EDEEF2] focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono-math text-[#8E9BB4]">
                  ₹/year ({formatINR(elecInputs.villageIncome)})
                </span>
              </div>
            </div>

            {/* Total connection cost */}
            <div>
              <label htmlFor="elec-connection-cost" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                Total connection cost (Cost_elec)
              </label>
              <div className="relative">
                <input
                  id="elec-connection-cost"
                  type="number"
                  step="50000"
                  min="10000"
                  value={elecInputs.connectionCost}
                  onChange={(e) =>
                    setElecInputs((prev) => ({
                      ...prev,
                      connectionCost: Math.max(1000, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#F2B705] text-sm font-mono-math text-[#EDEEF2] focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono-math text-[#F2B705] font-semibold">
                  {formatINR(elecInputs.connectionCost)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Callout for Electrification */}
          <div className="pt-3 border-t border-[#1D2846] grid grid-cols-2 gap-2 text-xs font-mono-math">
            <div className="p-2 rounded-lg bg-[#0F1729] border border-[#1D2846]">
              <span className="text-[#8E9BB4] text-[10px]">ΔEDV GAIN:</span>
              <div className="text-sm font-bold text-[#F2B705]">
                +{outputs.deltaEDV.toFixed(3)} pts
              </div>
            </div>
            <div className="p-2 rounded-lg bg-[#0F1729] border border-[#1D2846]">
              <span className="text-[#8E9BB4] text-[10px]">SWW(y_village):</span>
              <div className="text-sm font-bold text-[#F2B705]">
                {outputs.swwVillage.toFixed(2)}×
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Carbon Credit (Ember Theme) */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#161F38] border-2 border-[#C4622D]/40 shadow-xl space-y-4 relative overflow-hidden">
          {/* Subtle ember radiance */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-[#C4622D]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between border-b border-[#1D2846] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#C4622D]/10 text-[#E07A44] border border-[#C4622D]/30">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono-math text-[#E07A44] uppercase tracking-wider font-semibold">
                  OPTION B
                </span>
                <h3 className="text-lg font-display font-semibold text-[#EDEEF2]">
                  Carbon Credit Offset
                </h3>
              </div>
            </div>
            <span className="text-xs font-mono-math px-2.5 py-1 rounded-full bg-[#C4622D]/10 border border-[#C4622D]/30 text-[#E07A44]">
              Market Offset
            </span>
          </div>

          {/* Carbon Inputs */}
          <div className="space-y-3.5">
            {/* Tonnes CO2 purchased */}
            <div>
              <label htmlFor="carbon-tonnes" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                Tonnes CO₂ purchased (Tonnes)
              </label>
              <div className="relative">
                <input
                  id="carbon-tonnes"
                  type="number"
                  min="1"
                  max="100000"
                  value={carbonInputs.tonnes}
                  onChange={(e) => handleCarbonTonnesChange(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#C4622D] text-sm font-mono-math text-[#EDEEF2] focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono-math text-[#8E9BB4]">
                  tCO₂e
                </span>
              </div>
            </div>

            {/* Price Preset Toggle (EU ETS vs Social Cost of Carbon) */}
            <div>
              <span className="block text-xs font-mono-math text-[#8E9BB4] mb-1.5">
                Carbon Price Valuation Standard
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="toggle-eu-ets-price"
                  onClick={() => handleCarbonPresetChange('eu_ets')}
                  className={`p-2.5 rounded-xl text-left border transition-all ${
                    carbonInputs.pricePreset === 'eu_ets'
                      ? 'bg-[#1D2846] border-[#C4622D] text-[#E07A44] glow-ember-subtle'
                      : 'bg-[#0F1729] border-[#1D2846] text-[#8E9BB4] hover:border-[#2A375E]'
                  }`}
                >
                  <div className="text-xs font-mono-math font-bold">
                    EU ETS Market
                  </div>
                  <div className="text-[11px] font-mono-math text-[#E07A44] mt-0.5">
                    ₹6,975 / tonne
                  </div>
                </button>

                <button
                  type="button"
                  id="toggle-scc-price"
                  onClick={() => handleCarbonPresetChange('scc')}
                  className={`p-2.5 rounded-xl text-left border transition-all ${
                    carbonInputs.pricePreset === 'scc'
                      ? 'bg-[#1D2846] border-[#C4622D] text-[#E07A44] glow-ember-subtle'
                      : 'bg-[#0F1729] border-[#1D2846] text-[#8E9BB4] hover:border-[#2A375E]'
                  }`}
                >
                  <div className="text-xs font-mono-math font-bold">
                    Social Cost (SCC)
                  </div>
                  <div className="text-[11px] font-mono-math text-[#E07A44] mt-0.5">
                    ₹11,160 / tonne
                  </div>
                </button>
              </div>
            </div>

            {/* Buyer / Reference Income */}
            <div>
              <label htmlFor="carbon-buyer-income" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                Buyer / reference income (y_buyer)
              </label>
              <div className="relative">
                <input
                  id="carbon-buyer-income"
                  type="number"
                  step="100000"
                  min="10000"
                  value={carbonInputs.buyerIncome}
                  onChange={(e) =>
                    setCarbonInputs((prev) => ({
                      ...prev,
                      buyerIncome: Math.max(10000, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#C4622D] text-sm font-mono-math text-[#EDEEF2] focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono-math text-[#8E9BB4]">
                  ₹/year ({formatINR(carbonInputs.buyerIncome)})
                </span>
              </div>
            </div>

            {/* Total Credit Cost */}
            <div>
              <label htmlFor="carbon-credit-cost" className="block text-xs font-mono-math text-[#8E9BB4] mb-1">
                Total credit cost (Cost_carbon)
              </label>
              <div className="relative">
                <input
                  id="carbon-credit-cost"
                  type="number"
                  step="50000"
                  min="1000"
                  value={carbonInputs.creditCost}
                  onChange={(e) =>
                    setCarbonInputs((prev) => ({
                      ...prev,
                      creditCost: Math.max(1, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F1729] border border-[#1D2846] focus:border-[#C4622D] text-sm font-mono-math text-[#EDEEF2] focus:outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-mono-math text-[#E07A44] font-semibold">
                  {formatINR(carbonInputs.creditCost)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Callout for Carbon */}
          <div className="pt-3 border-t border-[#1D2846] grid grid-cols-2 gap-2 text-xs font-mono-math">
            <div className="p-2 rounded-lg bg-[#0F1729] border border-[#1D2846]">
              <span className="text-[#8E9BB4] text-[10px]">CARBON PRICE:</span>
              <div className="text-sm font-bold text-[#E07A44]">
                {formatINR(carbonInputs.pricePerTonne)}/t
              </div>
            </div>
            <div className="p-2 rounded-lg bg-[#0F1729] border border-[#1D2846]">
              <span className="text-[#8E9BB4] text-[10px]">SWW(y_buyer):</span>
              <div className="text-sm font-bold text-[#E07A44]">
                {outputs.swwBuyer.toFixed(4)}×
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Primary Results: Two-Bar Chart & Plain Language Verdict */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#161F38] border border-[#2A375E] shadow-2xl space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1D2846] pb-4">
          <div>
            <span className="text-xs font-mono-math text-[#F2B705] uppercase tracking-wider font-semibold">
              Comparative Analysis Output
            </span>
            <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#EDEEF2]">
              Dignity-Adjusted Welfare Return (DAWR)
            </h3>
          </div>
          <span className="text-xs font-mono-math text-[#8E9BB4]">
            Units: Welfare value returned per ₹1.00 expended
          </span>
        </div>

        {/* The Two-Bar Visualization */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-2">
          
          {/* Bar 1: Electrification (Gold) */}
          <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[#0F1729]/80 border border-[#F2B705]/30">
            <div className="text-xs font-mono-math uppercase tracking-wider text-[#F2B705] font-semibold flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#F2B705]" />
              DAWR_electrification
            </div>

            {/* Vertical Bar Track */}
            <div className="w-full max-w-[200px] h-48 bg-[#161F38] rounded-xl flex items-end p-2 relative overflow-hidden border border-[#1D2846]">
              {/* Gold Bar Fill */}
              <div
                className="w-full rounded-lg bg-gradient-to-t from-[#D99E00] to-[#F2B705] glow-gold-subtle transition-all duration-500 relative flex items-center justify-center"
                style={{ height: `${Math.max(8, elecBarHeightPct)}%` }}
              >
                <span className="text-xs font-mono-math font-bold text-[#0F1729] rotate-0 px-1 truncate">
                  {outputs.dawrElec >= 1 ? `${outputs.dawrElec.toFixed(2)}x` : outputs.dawrElec.toFixed(3)}
                </span>
              </div>
            </div>

            {/* Numeric DAWR Value prominently displayed under bar */}
            <div className="flex flex-col items-center">
              <div className="text-2xl sm:text-3xl font-mono-math font-bold text-[#F2B705] tracking-tight">
                {outputs.dawrElec.toFixed(3)}
              </div>
              <span className="text-xs font-mono-math text-[#8E9BB4]">
                ₹ welfare / ₹ spent
              </span>
              <span className="text-[11px] font-mono-math text-[#8E9BB4]/80 mt-0.5">
                Total Welfare: {formatINR(outputs.welfareElec)}
              </span>
            </div>
          </div>

          {/* Bar 2: Carbon Credit (Ember) */}
          <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[#0F1729]/80 border border-[#C4622D]/30">
            <div className="text-xs font-mono-math uppercase tracking-wider text-[#E07A44] font-semibold flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#E07A44]" />
              DAWR_carbon
            </div>

            {/* Vertical Bar Track */}
            <div className="w-full max-w-[200px] h-48 bg-[#161F38] rounded-xl flex items-end p-2 relative overflow-hidden border border-[#1D2846]">
              {/* Ember Bar Fill */}
              <div
                className="w-full rounded-lg bg-gradient-to-t from-[#A8481B] to-[#E07A44] glow-ember-subtle transition-all duration-500 relative flex items-center justify-center"
                style={{ height: `${Math.max(8, carbonBarHeightPct)}%` }}
              >
                <span className="text-xs font-mono-math font-bold text-[#0F1729] px-1 truncate">
                  {outputs.dawrCarbon >= 1 ? `${outputs.dawrCarbon.toFixed(2)}x` : outputs.dawrCarbon.toFixed(3)}
                </span>
              </div>
            </div>

            {/* Numeric DAWR Value prominently displayed under bar */}
            <div className="flex flex-col items-center">
              <div className="text-2xl sm:text-3xl font-mono-math font-bold text-[#E07A44] tracking-tight">
                {outputs.dawrCarbon.toFixed(3)}
              </div>
              <span className="text-xs font-mono-math text-[#8E9BB4]">
                ₹ welfare / ₹ spent
              </span>
              <span className="text-[11px] font-mono-math text-[#8E9BB4]/80 mt-0.5">
                Total Welfare: {formatINR(outputs.welfareCarbon)}
              </span>
            </div>
          </div>
        </div>

        {/* Plain-Language Verdict Banner */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#0F1729] border-2 border-[#F2B705]/50 flex items-start sm:items-center gap-3.5 shadow-lg">
          <div className="p-2.5 rounded-xl bg-[#F2B705]/10 text-[#F2B705] shrink-0 mt-0.5 sm:mt-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="text-sm sm:text-base text-[#EDEEF2] font-sans leading-relaxed">
            {verdictText}
          </div>
        </div>

        {/* Exact Monospace Arithmetic Diagnostic Proof (No Black Boxes) */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#0F1729] border border-[#1D2846] space-y-3 font-mono-math text-xs">
          <div className="flex items-center justify-between border-b border-[#1D2846] pb-2 text-[#8E9BB4]">
            <span className="flex items-center gap-1.5 text-[#EDEEF2] font-semibold">
              <Calculator className="w-4 h-4 text-[#F2B705]" />
              Exact Arithmetic Derivation (Audit Ledger)
            </span>
            <span className="text-[11px]">Zero Black Boxes</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-[#EDEEF2]/90 leading-relaxed">
            
            {/* Electrification Math */}
            <div className="space-y-1.5 bg-[#161F38]/50 p-3 rounded-lg border border-[#1D2846]">
              <div className="text-[#F2B705] font-bold">1. Electrification Pathway:</div>
              <div>• ΔEDV = EDV({elecInputs.energyAfter.toFixed(1)}) - EDV({elecInputs.energyBefore.toFixed(1)}) = {outputs.edvAfter.toFixed(4)} - {outputs.edvBefore.toFixed(4)} = <strong className="text-[#F2B705]">{outputs.deltaEDV.toFixed(4)}</strong></div>
              <div>• SWW(y_village) = ({Y_REF} / {elecInputs.villageIncome})^{eta.toFixed(1)} = <strong className="text-[#F2B705]">{outputs.swwVillage.toFixed(4)}</strong></div>
              <div>• Welfare_elec = {outputs.deltaEDV.toFixed(4)} × {DIGNITY_SCALAR} × {elecInputs.households} × {outputs.swwVillage.toFixed(4)} = <strong className="text-[#F2B705]">{formatINR(outputs.welfareElec)}</strong> ({outputs.welfareElec.toFixed(2)})</div>
              <div>• DAWR_elec = {outputs.welfareElec.toFixed(2)} / {elecInputs.connectionCost} = <strong className="text-[#F2B705] text-sm">{outputs.dawrElec.toFixed(4)}</strong></div>
            </div>

            {/* Carbon Math */}
            <div className="space-y-1.5 bg-[#161F38]/50 p-3 rounded-lg border border-[#1D2846]">
              <div className="text-[#E07A44] font-bold">2. Carbon Credit Pathway:</div>
              <div>• SWW(y_buyer) = ({Y_REF} / {carbonInputs.buyerIncome})^{eta.toFixed(1)} = <strong className="text-[#E07A44]">{outputs.swwBuyer.toFixed(4)}</strong></div>
              <div>• Welfare_carbon = {carbonInputs.pricePerTonne} × {carbonInputs.tonnes} × {outputs.swwBuyer.toFixed(4)} = <strong className="text-[#E07A44]">{formatINR(outputs.welfareCarbon)}</strong> ({outputs.welfareCarbon.toFixed(2)})</div>
              <div>• Cost_carbon = <strong className="text-[#E07A44]">{formatINR(carbonInputs.creditCost)}</strong> ({carbonInputs.creditCost})</div>
              <div>• DAWR_carbon = {outputs.welfareCarbon.toFixed(2)} / {carbonInputs.creditCost} = <strong className="text-[#E07A44] text-sm">{outputs.dawrCarbon.toFixed(4)}</strong></div>
            </div>

          </div>

          <div className="pt-2 border-t border-[#1D2846] flex flex-wrap items-center justify-between text-[11px] text-[#8E9BB4]">
            <span>Ratio = DAWR_elec / DAWR_carbon = {outputs.dawrElec.toFixed(4)} / {outputs.dawrCarbon.toFixed(4)} = <strong className="text-[#F2B705]">{outputs.multiple.toFixed(2)}×</strong></span>
            <span>y_ref = ₹{Y_REF.toLocaleString('en-IN')}/yr | Base scalar = ₹{DIGNITY_SCALAR.toLocaleString('en-IN')}/EDV</span>
          </div>
        </div>

      </div>

    </section>
  );
}
