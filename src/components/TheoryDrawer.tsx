import { X, BookOpen, Sparkles, Scale, Zap, Flame } from 'lucide-react';
import { Y_REF, DIGNITY_SCALAR } from '../constants';

interface TheoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TheoryDrawer({ isOpen, onClose }: TheoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#161F38] border border-[#2A375E] p-6 sm:p-8 text-[#EDEEF2] shadow-2xl space-y-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1D2846] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#F2B705]/10 text-[#F2B705] border border-[#F2B705]/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-semibold text-[#EDEEF2]">
                Model Formulation & Theoretical Foundations
              </h2>
              <p className="text-xs font-mono-math text-[#8E9BB4]">
                Energy Dignity Index — Microeconomic & Distributional Architecture
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#0F1729] hover:bg-[#1D2846] text-[#8E9BB4] hover:text-[#EDEEF2] border border-[#1D2846] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Blocks */}
        <div className="space-y-5 text-sm text-[#8E9BB4] leading-relaxed">
          
          {/* 1. Amartya Sen's Capability Unlocks & The Discontinuity */}
          <div className="p-4 rounded-xl bg-[#0F1729] border border-[#1D2846] space-y-2">
            <h3 className="text-sm font-mono-math font-bold text-[#F2B705] flex items-center gap-2">
              <Zap className="w-4 h-4" />
              1. The Energy Dignity Value (EDV) Curve: e = 0 → e &gt; 0
            </h3>
            <p>
              Standard linear economics prices electricity as a raw commodity (kWh). However, in developmental welfare economics (Sen’s Capability Approach), electricity serves as an enabler for core human capabilities.
            </p>
            <div className="p-2.5 rounded-lg bg-[#161F38] font-mono-math text-xs text-[#EDEEF2] border border-[#2A375E]">
              EDV(e) = α · 𝟏(e &gt; 0) + (1 - α) · Σⱼ wⱼ · Cⱼ(e)
            </div>
            <ul className="list-disc list-inside text-xs space-y-1 pt-1">
              <li>
                <strong className="text-[#EDEEF2]">α (Dignity-of-Connection):</strong> The qualitative step jump that occurs the moment a rural home gains formal grid or microgrid access.
              </li>
              <li>
                <strong className="text-[#EDEEF2]">Cⱼ(e) = 1 / (1 + exp(-(e - μⱼ)/sⱼ)):</strong> Sigmoid capability activation functions (Lighting, Connectivity, Education, Health, Safety, Income-generation).
              </li>
            </ul>
          </div>

          {/* 2. Atkinson Distributional Social Welfare Weights */}
          <div className="p-4 rounded-xl bg-[#0F1729] border border-[#1D2846] space-y-2">
            <h3 className="text-sm font-mono-math font-bold text-[#E07A44] flex items-center gap-2">
              <Scale className="w-4 h-4" />
              2. Distributional Inequality Aversion: SWW(y)
            </h3>
            <p>
              When a corporation spends ₹1,000,000 on carbon offsets versus electrifying an unserved village of ₹55,000/yr families, standard GDP accounting treats the ₹1,000,000 identically.
            </p>
            <div className="p-2.5 rounded-lg bg-[#161F38] font-mono-math text-xs text-[#EDEEF2] border border-[#2A375E]">
              SWW(y) = (y_ref / y)^η ,  where y_ref = ₹{Y_REF.toLocaleString('en-IN')}/year
            </div>
            <p className="text-xs">
              Under <strong className="text-[#EDEEF2]">η = 1.2</strong>, a rupee of welfare delivered to a rural household earning ₹55,000/year carries a social weight of ~1.22×, whereas a rupee absorbed by a buyer earning ₹2,400,000/year carries a weight of ~0.013×.
            </p>
          </div>

          {/* 3. Dignity-Adjusted Welfare Return (DAWR) */}
          <div className="p-4 rounded-xl bg-[#0F1729] border border-[#1D2846] space-y-2">
            <h3 className="text-sm font-mono-math font-bold text-[#38BDF8] flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              3. Dignity-Adjusted Welfare Return (DAWR)
            </h3>
            <div className="p-2.5 rounded-lg bg-[#161F38] font-mono-math text-xs text-[#EDEEF2] border border-[#2A375E]">
              DAWR = Welfare / Cost
            </div>
            <p className="text-xs">
              DAWR measures the net social welfare generated per rupee of capital expended. By comparing <span className="text-[#F2B705] font-mono-math">DAWR_elec</span> against <span className="text-[#E07A44] font-mono-math">DAWR_carbon</span>, energy transition funds can prioritize interventions that maximize human flourishing per dollar.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-[#1D2846] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#F2B705] text-[#0F1729] font-mono-math font-semibold text-xs hover:bg-[#FFC837] transition-colors"
          >
            Close Overview
          </button>
        </div>

      </div>
    </div>
  );
}
