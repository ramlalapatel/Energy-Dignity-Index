import { useState } from 'react';
import { Capability, ElectrificationInputs, CarbonCreditInputs } from './types';
import { DEFAULT_CAPABILITIES, DEFAULT_ELECTRIFICATION, DEFAULT_CARBON_CREDIT } from './constants';
import { HeroHeader } from './components/HeroHeader';
import { CurveSection } from './components/CurveSection';
import { ComparatorSection } from './components/ComparatorSection';
import { TheoryDrawer } from './components/TheoryDrawer';
import { Zap, Flame, Sparkles, Scale, Info } from 'lucide-react';

export default function App() {
  // Lamplight Hero State
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [isTheoryOpen, setIsTheoryOpen] = useState<boolean>(false);

  // Section 1: Curve Model Parameters
  const [alpha, setAlpha] = useState<number>(0.35); // Default dignity-of-connection share
  const [currentEnergy, setCurrentEnergy] = useState<number>(2.5); // Inspector energy access in kWh/day
  const [capabilities, setCapabilities] = useState<Capability[]>(DEFAULT_CAPABILITIES);

  // Section 2: Comparator Inputs & Shared Parameter
  const [eta, setEta] = useState<number>(1.2); // Shared inequality-aversion parameter
  const [elecInputs, setElecInputs] = useState<ElectrificationInputs>(DEFAULT_ELECTRIFICATION);
  const [carbonInputs, setCarbonInputs] = useState<CarbonCreditInputs>(DEFAULT_CARBON_CREDIT);

  // Reset Capabilities to default
  const handleResetCapabilities = () => {
    setCapabilities(DEFAULT_CAPABILITIES);
  };

  // Sync energy from Section 1 into Section 2
  const handleApplyEnergyToComparator = (kwh: number) => {
    setElecInputs((prev) => ({
      ...prev,
      energyAfter: kwh,
    }));
    // Smooth scroll down to Section 2
    const elem = document.getElementById('section-2-comparator');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`min-h-screen bg-[#0F1729] text-[#EDEEF2] flex flex-col selection:bg-[#F2B705]/30 selection:text-[#F2B705] transition-colors duration-700 ${lampOn ? 'theme-lit' : 'theme-dim'}`}>
      
      {/* Hero Header with Clickable Lamplight Bulb (e = 0 -> e > 0) */}
      <HeroHeader
        lampOn={lampOn}
        setLampOn={setLampOn}
        onOpenTheory={() => setIsTheoryOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-12">
        
        {/* SECTION 1: The Energy Dignity Value Curve Visualizer */}
        <CurveSection
          alpha={alpha}
          setAlpha={setAlpha}
          currentEnergy={currentEnergy}
          setCurrentEnergy={setCurrentEnergy}
          capabilities={capabilities}
          setCapabilities={setCapabilities}
          onResetCapabilities={handleResetCapabilities}
          onApplyEnergyToComparator={handleApplyEnergyToComparator}
        />

        {/* SECTION 2: Electrification vs. Carbon Credit Comparator */}
        <ComparatorSection
          alpha={alpha}
          eta={eta}
          setEta={setEta}
          capabilities={capabilities}
          elecInputs={elecInputs}
          setElecInputs={setElecInputs}
          carbonInputs={carbonInputs}
          setCarbonInputs={setCarbonInputs}
        />

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#1D2846] bg-[#0F1729]/90 py-8 px-4 sm:px-6 lg:px-8 mt-12 text-xs font-mono-math text-[#8E9BB4]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#F2B705]">
              <Zap className="w-3.5 h-3.5" />
              Energy Dignity Index
            </span>
            <span className="text-[#2A375E]">•</span>
            <span>Atkinson Social Welfare Weighting Model</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>α = {alpha.toFixed(2)}</span>
            <span>η = {eta.toFixed(1)}</span>
            <button
              onClick={() => setIsTheoryOpen(true)}
              className="text-[#F2B705] hover:underline"
            >
              Theory &amp; Proofs
            </button>
          </div>
        </div>
      </footer>

      {/* Theory & Mathematical Proofs Modal Drawer */}
      <TheoryDrawer
        isOpen={isTheoryOpen}
        onClose={() => setIsTheoryOpen(false)}
      />

    </div>
  );
}
