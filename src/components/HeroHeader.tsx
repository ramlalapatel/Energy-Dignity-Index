import { useState } from 'react';
import { Lightbulb, Zap, Flame, Info, Sparkles } from 'lucide-react';

interface HeroHeaderProps {
  lampOn: boolean;
  setLampOn: (val: boolean | ((prev: boolean) => boolean)) => void;
  onOpenTheory: () => void;
}

export function HeroHeader({ lampOn, setLampOn, onOpenTheory }: HeroHeaderProps) {
  const [pulse, setPulse] = useState(false);

  const toggleLamp = () => {
    setLampOn((prev) => !prev);
    setPulse(true);
    setTimeout(() => setPulse(false), 600);
  };

  return (
    <header className="relative w-full border-b border-[#1D2846] bg-[#0F1729]/95 backdrop-blur-md transition-all duration-700">
      {/* Dynamic Lamplight Ambience Glow */}
      <div
        className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[800px] h-[350px] rounded-full blur-3xl transition-opacity duration-1000 ${
          lampOn
            ? 'opacity-35 bg-gradient-to-b from-[#F2B705] via-[#F2B705]/20 to-transparent'
            : 'opacity-5 bg-gradient-to-b from-[#1D2846] to-transparent'
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Title & Brand */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono-math font-medium bg-[#161F38] border border-[#2A375E] text-[#F2B705]">
                <Zap className="w-3.5 h-3.5 text-[#F2B705]" />
                WELFARE DIGNITY MODEL
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono-math text-[#8E9BB4] bg-[#161F38]/60 border border-[#1D2846]">
                ATKINSON η-DISTRIBUTION
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-semibold tracking-tight text-[#EDEEF2]">
              Energy Dignity Index
            </h1>

            <p className="text-sm sm:text-base text-[#8E9BB4] max-w-2xl font-sans leading-relaxed">
              A software model comparing the distributional social welfare return of{' '}
              <strong className="text-[#F2B705] font-medium">rural household electrification</strong> against{' '}
              <strong className="text-[#E07A44] font-medium">traded carbon offset credits</strong>.
            </p>
          </div>

          {/* Interactive Lamp Bulb & Jump Indicator */}
          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            
            {/* The Clickable Lamp / Bulb Hero Feature */}
            <button
              id="lamp-toggle-button"
              onClick={toggleLamp}
              type="button"
              className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-all duration-300 select-none cursor-pointer ${
                lampOn
                  ? 'bg-[#1D2846] border-[#F2B705]/60 text-[#EDEEF2] glow-gold-subtle shadow-lg'
                  : 'bg-[#161F38] border-[#1D2846] text-[#8E9BB4] hover:border-[#2A375E]'
              }`}
              title="Toggle Lamplight State"
            >
              <div
                className={`relative flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                  lampOn ? 'bg-[#F2B705] text-[#0F1729]' : 'bg-[#0F1729] text-[#8E9BB4]'
                }`}
              >
                <Lightbulb
                  className={`w-5 h-5 transition-transform duration-300 ${
                    lampOn ? 'scale-110' : 'scale-95 opacity-70'
                  } ${pulse ? 'animate-ping' : ''}`}
                />
                {lampOn && (
                  <span className="absolute inset-0 rounded-lg bg-[#F2B705] animate-pulse opacity-40 blur-sm" />
                )}
              </div>

              <div className="flex flex-col text-left">
                <span className="text-xs font-mono-math text-[#8E9BB4] uppercase tracking-wider">
                  Transition Step
                </span>
                <span className="text-sm font-mono-math font-bold text-[#F2B705] tracking-tight">
                  e = 0 → e &gt; 0
                </span>
              </div>

              <div
                className={`w-2 h-2 rounded-full ml-1 transition-colors ${
                  lampOn ? 'bg-[#F2B705] glow-gold-subtle' : 'bg-[#2A375E]'
                }`}
              />
            </button>

            {/* Theory & Equation Details Button */}
            <button
              id="open-theory-modal"
              onClick={onOpenTheory}
              type="button"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#161F38] hover:bg-[#1D2846] border border-[#1D2846] hover:border-[#2A375E] text-xs font-mono-math text-[#8E9BB4] hover:text-[#EDEEF2] transition-colors"
            >
              <Info className="w-4 h-4 text-[#8E9BB4]" />
              <span>Model Equations</span>
            </button>
          </div>
        </div>

        {/* Quick Nav / Axiom Ribbon */}
        <div className="mt-6 pt-4 border-t border-[#1D2846]/60 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-math text-[#8E9BB4]">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-[#F2B705]">
              <span className="w-2 h-2 rounded-full bg-[#F2B705]" />
              Part 1: Capability Unlock Curve EDV(e)
            </span>
            <span className="text-[#2A375E]">|</span>
            <span className="flex items-center gap-1.5 text-[#E07A44]">
              <span className="w-2 h-2 rounded-full bg-[#E07A44]" />
              Part 2: Village vs Carbon DAWR Comparator
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#8E9BB4]/80">
            <Sparkles className="w-3 h-3 text-[#F2B705]" />
            <span>Human Dignity (Fraunces) + Algorithmic Rigor (IBM Plex Mono)</span>
          </div>
        </div>
      </div>
    </header>
  );
}
