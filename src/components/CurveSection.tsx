import React, { useState, useMemo, useRef, useCallback } from 'react';
import { Capability } from '../types';
import { calculateEDV, calculateCapabilityUnlock } from '../utils/math';
import {
  Zap,
  Sliders,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  Info,
  Lightbulb,
  Smartphone,
  GraduationCap,
  HeartPulse,
  Shield,
  TrendingUp,
} from 'lucide-react';

interface CurveSectionProps {
  alpha: number;
  setAlpha: (val: number) => void;
  currentEnergy: number;
  setCurrentEnergy: (val: number) => void;
  capabilities: Capability[];
  setCapabilities: React.Dispatch<React.SetStateAction<Capability[]>>;
  onResetCapabilities: () => void;
  onApplyEnergyToComparator: (val: number) => void;
}

const CAPABILITY_COLORS: Record<string, { stroke: string; fill: string; text: string; bg: string }> = {
  lighting: { stroke: '#F2B705', fill: '#F2B70520', text: '#F2B705', bg: 'bg-[#F2B705]/10' },
  connectivity: { stroke: '#38BDF8', fill: '#38BDF820', text: '#38BDF8', bg: 'bg-[#38BDF8]/10' },
  education: { stroke: '#A78BFA', fill: '#A78BFA20', text: '#A78BFA', bg: 'bg-[#A78BFA]/10' },
  health: { stroke: '#34D399', fill: '#34D39920', text: '#34D399', bg: 'bg-[#34D399]/10' },
  safety: { stroke: '#FB923C', fill: '#FB923C20', text: '#FB923C', bg: 'bg-[#FB923C]/10' },
  income: { stroke: '#F43F5E', fill: '#F43F5E20', text: '#F43F5E', bg: 'bg-[#F43F5E]/10' },
};

function getCapabilityIcon(iconName: string) {
  switch (iconName) {
    case 'Lamp':
      return <Lightbulb className="w-4 h-4" />;
    case 'Smartphone':
      return <Smartphone className="w-4 h-4" />;
    case 'GraduationCap':
      return <GraduationCap className="w-4 h-4" />;
    case 'HeartPulse':
      return <HeartPulse className="w-4 h-4" />;
    case 'Shield':
      return <Shield className="w-4 h-4" />;
    case 'TrendingUp':
      return <TrendingUp className="w-4 h-4" />;
    default:
      return <Zap className="w-4 h-4" />;
  }
}

export function CurveSection({
  alpha,
  setAlpha,
  currentEnergy,
  setCurrentEnergy,
  capabilities,
  setCapabilities,
  onResetCapabilities,
  onApplyEnergyToComparator,
}: CurveSectionProps) {
  const [showSubcurves, setShowSubcurves] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState<{ e: number; edv: number; x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  // SVG Dimension constants
  const viewBoxWidth = 800;
  const viewBoxHeight = 420;
  const margin = { top: 30, right: 30, bottom: 50, left: 60 };
  const graphWidth = viewBoxWidth - margin.left - margin.right;
  const graphHeight = viewBoxHeight - margin.top - margin.bottom;

  const maxE = 8.0;
  const maxEDV = 1.0;

  // Coordinate transforms
  const getX = useCallback((e: number) => margin.left + (e / maxE) * graphWidth, [margin.left, graphWidth, maxE]);
  const getY = useCallback((edv: number) => margin.top + (1 - edv / maxEDV) * graphHeight, [margin.top, graphHeight, maxEDV]);
  const getEFromX = useCallback((pixelX: number) => {
    const rawE = ((pixelX - margin.left) / graphWidth) * maxE;
    return Math.max(0, Math.min(maxE, rawE));
  }, [margin.left, graphWidth, maxE]);

  // Generate EDV curve path points
  const { curvePath, jumpBaselineY, jumpTopY, subcurvePaths, sampledPoints } = useMemo(() => {
    const samples = 200;
    const points: { e: number; edv: number; x: number; y: number }[] = [];
    const subcurves: Record<string, string> = {};

    capabilities.forEach((c) => {
      subcurves[c.id] = '';
    });

    for (let i = 0; i <= samples; i++) {
      const e = (i / samples) * maxE;
      const edv = calculateEDV(e, alpha, capabilities);
      const x = getX(e);
      const y = getY(edv);
      points.push({ e, edv, x, y });

      // Subcurves C_j(e)
      capabilities.forEach((c) => {
        const cVal = calculateCapabilityUnlock(e, c.mu, c.s);
        const subY = getY(cVal);
        if (i === 0) {
          subcurves[c.id] = `M ${x} ${subY}`;
        } else {
          subcurves[c.id] += ` L ${x} ${subY}`;
        }
      });
    }

    // Build main EDV Path starting from e > 0
    let pathStr = '';
    const nonZeroPoints = points.filter((p) => p.e > 0);
    if (nonZeroPoints.length > 0) {
      pathStr = `M ${nonZeroPoints[0].x} ${nonZeroPoints[0].y}`;
      for (let i = 1; i < nonZeroPoints.length; i++) {
        pathStr += ` L ${nonZeroPoints[i].x} ${nonZeroPoints[i].y}`;
      }
    }

    const edvAtZero = calculateEDV(0, alpha, capabilities);
    const edvAtEps = calculateEDV(0.001, alpha, capabilities);
    const jumpBaseline = getY(edvAtZero);
    const jumpTop = getY(edvAtEps);

    return {
      curvePath: pathStr,
      jumpBaselineY: jumpBaseline,
      jumpTopY: jumpTop,
      subcurvePaths: subcurves,
      sampledPoints: points,
    };
  }, [alpha, capabilities, getX, getY]);

  // Current marker point
  const currentEDV = useMemo(() => calculateEDV(currentEnergy, alpha, capabilities), [currentEnergy, alpha, capabilities]);
  const currentMarkerX = getX(currentEnergy);
  const currentMarkerY = getY(currentEDV);

  // Total Capability Weight check
  const totalWeight = useMemo(() => {
    return capabilities.reduce((sum, c) => sum + c.w, 0);
  }, [capabilities]);

  const handleWeightChange = (id: string, newW: number) => {
    setCapabilities((prev) =>
      prev.map((c) => (c.id === id ? { ...c, w: Math.max(0, Math.min(1, newW)) } : c))
    );
  };

  const normalizeAllWeights = () => {
    if (totalWeight <= 0) return;
    setCapabilities((prev) =>
      prev.map((c) => ({
        ...c,
        w: Number((c.w / totalWeight).toFixed(3)),
      }))
    );
  };

  // Mouse / Touch handlers for dragging the cursor along curve
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(true);
    handlePointerMove(e);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const scaleX = viewBoxWidth / rect.width;
    const svgX = clientX * scaleX;
    const newE = getEFromX(svgX);
    
    if (isDragging || e.buttons === 1) {
      setCurrentEnergy(Number(newE.toFixed(2)));
    }

    const edv = calculateEDV(newE, alpha, capabilities);
    setHoveredPoint({
      e: newE,
      edv,
      x: getX(newE),
      y: getY(edv),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    setIsDragging(false);
    setHoveredPoint(null);
  };

  return (
    <section id="section-1-curve" className="w-full py-8 space-y-6">
      
      {/* Section Header with Mathematical Rigor */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1D2846] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono-math text-[#F2B705] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#F2B705]" />
            SECTION 1 — FOUNDATIONAL THEORY & CURVE
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[#EDEEF2]">
            The Energy Dignity Value (EDV) Curve
          </h2>
          <p className="text-sm text-[#8E9BB4] mt-1 max-w-3xl">
            Energy access is not linear. Initial connection grants an immediate dignity entitlement (<span className="text-[#F2B705] font-mono-math">α</span>), 
            followed by non-linear sigmoid unlocks (<span className="text-[#38BDF8] font-mono-math">Cⱼ(e)</span>) for critical human capabilities.
          </p>
        </div>

        {/* Live Equation Badge */}
        <div className="p-3.5 rounded-xl bg-[#161F38] border border-[#2A375E] font-mono-math text-xs sm:text-sm text-[#EDEEF2] shadow-inner shrink-0">
          <div className="text-[11px] text-[#8E9BB4] uppercase mb-1">Live Formulated Equation:</div>
          <div className="text-[#F2B705]">
            EDV(e) = <span className="text-[#F2B705] font-bold">{alpha.toFixed(2)}</span> · 𝟏(e &gt; 0) + (1 - {alpha.toFixed(2)}) · Σⱼ wⱼ · Cⱼ(e)
          </div>
        </div>
      </div>

      {/* Main Grid: Visualizer on Left (2 cols), Sliders & Capabilities on Right (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive SVG Chart */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="relative p-4 sm:p-5 rounded-2xl bg-[#161F38] border border-[#1D2846] shadow-xl overflow-hidden">
            
            {/* Chart Top Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2 pb-2 border-b border-[#1D2846]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono-math text-[#8E9BB4]">
                  ENERGY ACCESS: <strong className="text-[#F2B705] text-sm">{currentEnergy.toFixed(2)}</strong> kWh/day
                </span>
                <span className="text-[#2A375E]">|</span>
                <span className="text-xs font-mono-math text-[#8E9BB4]">
                  EDV(e): <strong className="text-[#F2B705] text-sm">{currentEDV.toFixed(3)}</strong> / 1.000
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubcurves((p) => !p)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono-math border transition-colors ${
                    showSubcurves
                      ? 'bg-[#1D2846] border-[#38BDF8]/50 text-[#38BDF8]'
                      : 'bg-[#0F1729] border-[#1D2846] text-[#8E9BB4]'
                  }`}
                  title="Toggle underlying capability sigmoid curves"
                >
                  {showSubcurves ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Sub-capabilities</span>
                </button>

                <button
                  type="button"
                  onClick={() => onApplyEnergyToComparator(currentEnergy)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono-math bg-[#F2B705]/10 hover:bg-[#F2B705]/20 border border-[#F2B705]/40 text-[#F2B705] transition-colors"
                  title="Set Section 2 'Energy access after' to this exact kWh level"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Send to Comparator</span>
                </button>
              </div>
            </div>

            {/* SVG Canvas */}
            <div className="relative w-full aspect-[800/420] select-none touch-none">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
                className="w-full h-full cursor-crosshair"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerLeave}
              >
                <defs>
                  {/* Master Curve Gradient */}
                  <linearGradient id="curveGlow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#F2B705" />
                    <stop offset="100%" stopColor="#FFC837" />
                  </linearGradient>

                  {/* Area fill beneath curve */}
                  <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F2B705" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#F2B705" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Background Grid Lines & Ticks */}
                {/* Horizontal grid lines (EDV: 0.0 to 1.0) */}
                {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((val) => {
                  const y = getY(val);
                  return (
                    <g key={`y-grid-${val}`}>
                      <line
                        x1={margin.left}
                        y1={y}
                        x2={viewBoxWidth - margin.right}
                        y2={y}
                        stroke="#1D2846"
                        strokeWidth="1"
                        strokeDasharray={val === 0 ? 'none' : '3 3'}
                      />
                      <text
                        x={margin.left - 10}
                        y={y + 4}
                        textAnchor="end"
                        fill="#8E9BB4"
                        className="font-mono-math text-[11px]"
                      >
                        {val.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical grid lines (e: 0 to 8 kWh) */}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((eVal) => {
                  const x = getX(eVal);
                  return (
                    <g key={`x-grid-${eVal}`}>
                      <line
                        x1={x}
                        y1={margin.top}
                        x2={x}
                        y2={viewBoxHeight - margin.bottom}
                        stroke="#1D2846"
                        strokeWidth="1"
                        strokeDasharray={eVal === 0 ? 'none' : '3 3'}
                      />
                      <text
                        x={x}
                        y={viewBoxHeight - margin.bottom + 20}
                        textAnchor="middle"
                        fill="#8E9BB4"
                        className="font-mono-math text-[11px]"
                      >
                        {eVal} kWh
                      </text>
                    </g>
                  );
                })}

                {/* Capability Threshold Markers (mu) along X-axis */}
                {capabilities.map((cap) => {
                  const xPos = getX(cap.mu);
                  return (
                    <g key={`mu-mark-${cap.id}`} opacity="0.65">
                      <line
                        x1={xPos}
                        y1={viewBoxHeight - margin.bottom - 6}
                        x2={xPos}
                        y2={viewBoxHeight - margin.bottom + 6}
                        stroke={CAPABILITY_COLORS[cap.id]?.stroke || '#8E9BB4'}
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}

                {/* Optional Sub-capability Sigmoid Curves C_j(e) */}
                {showSubcurves &&
                  capabilities.map((cap) => {
                    const color = CAPABILITY_COLORS[cap.id] || { stroke: '#8E9BB4' };
                    const path = subcurvePaths[cap.id];
                    if (!path) return null;
                    return (
                      <path
                        key={`subcurve-${cap.id}`}
                        d={path}
                        fill="none"
                        stroke={color.stroke}
                        strokeWidth="1.5"
                        strokeOpacity="0.45"
                        strokeDasharray="4 3"
                      />
                    );
                  })}

                {/* Area under EDV curve */}
                {curvePath && (
                  <path
                    d={`${curvePath} L ${getX(maxE)} ${getY(0)} L ${getX(0.001)} ${getY(0)} Z`}
                    fill="url(#areaFill)"
                  />
                )}

                {/* Discontinuity Step Line right at e = 0 (alpha step) */}
                <g>
                  {/* Dashed vertical jump indicating discontinuous entitlement */}
                  <line
                    x1={getX(0)}
                    y1={jumpBaselineY}
                    x2={getX(0)}
                    y2={jumpTopY}
                    stroke="#F2B705"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                  {/* Baseline dot at (0, EDV(0)) */}
                  <circle
                    cx={getX(0)}
                    cy={jumpBaselineY}
                    r="4.5"
                    fill="#161F38"
                    stroke="#F2B705"
                    strokeWidth="2"
                  />
                  {/* Connected top dot at (0+, alpha + baseline) */}
                  <circle
                    cx={getX(0)}
                    cy={jumpTopY}
                    r="5"
                    fill="#F2B705"
                  />
                  {/* Discontinuity Annotation */}
                  <text
                    x={getX(0) + 12}
                    y={(jumpBaselineY + jumpTopY) / 2 + 3}
                    fill="#F2B705"
                    className="font-mono-math text-[11px] font-bold"
                  >
                    Δ = +{alpha.toFixed(2)} (Dignity jump at e &gt; 0)
                  </text>
                </g>

                {/* Master Energy Dignity Value (EDV) Curve */}
                {curvePath && (
                  <path
                    d={curvePath}
                    fill="none"
                    stroke="url(#curveGlow)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Current Active Energy Marker Line & Circle */}
                <g>
                  {/* Vertical guide line */}
                  <line
                    x1={currentMarkerX}
                    y1={margin.top}
                    x2={currentMarkerX}
                    y2={viewBoxHeight - margin.bottom}
                    stroke="#F2B705"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                    opacity="0.8"
                  />

                  {/* Horizontal guide line */}
                  <line
                    x1={margin.left}
                    y1={currentMarkerY}
                    x2={currentMarkerX}
                    y2={currentMarkerY}
                    stroke="#F2B705"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.6"
                  />

                  {/* Pulsing ring around current point */}
                  <circle
                    cx={currentMarkerX}
                    cy={currentMarkerY}
                    r="12"
                    fill="none"
                    stroke="#F2B705"
                    strokeWidth="1.5"
                    opacity="0.5"
                    className="animate-ping"
                  />

                  {/* Main interactive draggable circle */}
                  <circle
                    cx={currentMarkerX}
                    cy={currentMarkerY}
                    r="7"
                    fill="#F2B705"
                    stroke="#0F1729"
                    strokeWidth="2.5"
                    className="filter drop-shadow-[0_0_8px_rgba(242,183,5,0.8)] cursor-grab active:cursor-grabbing"
                  />

                  {/* Value tag badge */}
                  <g transform={`translate(${Math.min(currentMarkerX + 10, viewBoxWidth - 130)}, ${Math.max(currentMarkerY - 24, margin.top + 10)})`}>
                    <rect
                      x="0"
                      y="0"
                      width="110"
                      height="22"
                      rx="6"
                      fill="#0F1729"
                      stroke="#F2B705"
                      strokeWidth="1"
                      fillOpacity="0.9"
                    />
                    <text
                      x="55"
                      y="15"
                      textAnchor="middle"
                      fill="#EDEEF2"
                      className="font-mono-math text-[10px] font-semibold"
                    >
                      EDV({currentEnergy.toFixed(1)}) = {currentEDV.toFixed(3)}
                    </text>
                  </g>
                </g>

                {/* Axis Titles */}
                <text
                  x={viewBoxWidth / 2}
                  y={viewBoxHeight - 12}
                  textAnchor="middle"
                  fill="#8E9BB4"
                  className="font-mono-math text-xs"
                >
                  Household Energy Access (e, kWh/day) →
                </text>

                <text
                  x={-viewBoxHeight / 2 + 10}
                  y="18"
                  transform="rotate(-90)"
                  textAnchor="middle"
                  fill="#8E9BB4"
                  className="font-mono-math text-xs"
                >
                  Energy Dignity Value (0.0 to 1.0) →
                </text>
              </svg>
            </div>

            {/* Sub-capability Legend & Drag Hint */}
            <div className="mt-3 pt-3 border-t border-[#1D2846] flex flex-wrap items-center justify-between gap-2 text-xs font-mono-math text-[#8E9BB4]">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F2B705]" />
                <span className="text-[#EDEEF2]">Interactive:</span> Click or drag on the canvas to inspect any kWh level.
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                {capabilities.map((c) => {
                  const col = CAPABILITY_COLORS[c.id];
                  return (
                    <span key={c.id} className="flex items-center gap-1 text-[11px]" style={{ color: col?.stroke }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: col?.stroke }} />
                      {c.name} (μ={c.mu.toFixed(1)})
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Real-time Capability Status at Current Energy Access Level */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#161F38] border border-[#1D2846]">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-mono-math font-medium text-[#EDEEF2] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#F2B705]" />
                Capability Unlocks at {currentEnergy.toFixed(2)} kWh/day
              </h4>
              <span className="text-xs font-mono-math text-[#8E9BB4]">
                Base Dignity: <strong className="text-[#F2B705]">{currentEnergy > 0 ? `+${(alpha * 100).toFixed(0)}%` : '0%'}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {capabilities.map((cap) => {
                const unlock = calculateCapabilityUnlock(currentEnergy, cap.mu, cap.s);
                const unlockPct = Math.round(unlock * 100);
                const col = CAPABILITY_COLORS[cap.id];

                return (
                  <div
                    key={`status-${cap.id}`}
                    className="p-2.5 rounded-xl bg-[#0F1729]/60 border border-[#1D2846] flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 font-mono-math font-medium" style={{ color: col?.stroke }}>
                        {getCapabilityIcon(cap.iconName)}
                        {cap.name}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono-math text-[#8E9BB4]">Unlocked:</span>
                      <span className="text-sm font-mono-math font-bold" style={{ color: col?.stroke }}>
                        {unlockPct}%
                      </span>
                    </div>

                    {/* Mini progress bar */}
                    <div className="w-full h-1.5 rounded-full bg-[#1D2846] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${unlockPct}%`,
                          backgroundColor: col?.stroke,
                        }}
                      />
                    </div>

                    <span className="text-[10px] font-mono-math text-[#8E9BB4] truncate" title={cap.unitDescription}>
                      μ = {cap.mu.toFixed(2)} kWh
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Controls for Alpha, Energy e, and Capability Weights */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          {/* Main Parameters Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#161F38] border border-[#1D2846] space-y-4">
            <div className="flex items-center justify-between border-b border-[#1D2846] pb-2.5">
              <h3 className="text-sm font-mono-math font-semibold text-[#EDEEF2] flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#F2B705]" />
                Curve Parameters
              </h3>
              <span className="text-xs font-mono-math text-[#8E9BB4]">Section 1 Controls</span>
            </div>

            {/* Slider: Alpha (Dignity-of-connection share) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono-math">
                <label htmlFor="slider-alpha" className="text-[#EDEEF2] font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#F2B705]" />
                  Dignity-of-connection share (α):
                </label>
                <span className="px-2 py-0.5 rounded bg-[#1D2846] text-[#F2B705] font-bold">
                  {alpha.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-alpha"
                type="range"
                min="0"
                max="0.7"
                step="0.01"
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full accent-[#F2B705] bg-[#1D2846] h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono-math text-[#8E9BB4]">
                <span>0.00 (Pure capability)</span>
                <span>0.35 (Default)</span>
                <span>0.70 (High dignity)</span>
              </div>
              <p className="text-[11px] text-[#8E9BB4] leading-tight">
                Immediate welfare entitlement granted by having an electrical connection itself (the step discontinuity at e &gt; 0).
              </p>
            </div>

            {/* Slider: Household energy access e */}
            <div className="space-y-1.5 pt-2 border-t border-[#1D2846]">
              <div className="flex items-center justify-between text-xs font-mono-math">
                <label htmlFor="slider-energy-access" className="text-[#EDEEF2] font-medium flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#F2B705]" />
                  Energy access (e):
                </label>
                <span className="px-2 py-0.5 rounded bg-[#1D2846] text-[#F2B705] font-bold">
                  {currentEnergy.toFixed(2)} kWh/day
                </span>
              </div>
              <input
                id="slider-energy-access"
                type="range"
                min="0"
                max="8.0"
                step="0.05"
                value={currentEnergy}
                onChange={(e) => setCurrentEnergy(parseFloat(e.target.value))}
                className="w-full accent-[#F2B705] bg-[#1D2846] h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono-math text-[#8E9BB4]">
                <span>0 kWh (None)</span>
                <span>2.5 kWh (Basic village)</span>
                <span>8.0 kWh (Productive)</span>
              </div>
            </div>
          </div>

          {/* Capability Weights (w_j) Sliders Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#161F38] border border-[#1D2846] space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#1D2846] pb-2.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-mono-math font-semibold text-[#EDEEF2]">
                  Capability Weights (wⱼ)
                </h3>
                <span
                  className={`text-[11px] font-mono-math px-1.5 py-0.5 rounded ${
                    Math.abs(totalWeight - 1.0) < 0.01
                      ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                      : 'bg-amber-950/60 text-amber-300 border border-amber-800'
                  }`}
                  title="Sum of capability weights"
                >
                  Σw = {totalWeight.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {Math.abs(totalWeight - 1.0) >= 0.01 && (
                  <button
                    type="button"
                    onClick={normalizeAllWeights}
                    className="text-[11px] font-mono-math text-[#38BDF8] hover:underline"
                    title="Scale weights proportionally to sum to 1.0"
                  >
                    Normalize
                  </button>
                )}
                <button
                  type="button"
                  onClick={onResetCapabilities}
                  className="p-1 rounded text-[#8E9BB4] hover:text-[#EDEEF2] hover:bg-[#1D2846]"
                  title="Reset to default capability parameters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* List of 6 Capability Sliders */}
            <div className="space-y-3">
              {capabilities.map((cap) => {
                const col = CAPABILITY_COLORS[cap.id];
                return (
                  <div key={`weight-ctrl-${cap.id}`} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono-math">
                      <span className="flex items-center gap-1.5" style={{ color: col?.stroke }}>
                        {getCapabilityIcon(cap.iconName)}
                        <span className="text-[#EDEEF2] font-medium">{cap.name}</span>
                      </span>
                      <span className="text-[#8E9BB4] text-[11px]">
                        μ={cap.mu.toFixed(2)} | w ={' '}
                        <strong className="font-bold" style={{ color: col?.stroke }}>
                          {cap.w.toFixed(2)}
                        </strong>
                      </span>
                    </div>

                    <input
                      id={`slider-weight-${cap.id}`}
                      type="range"
                      min="0"
                      max="1.0"
                      step="0.01"
                      value={cap.w}
                      onChange={(e) => handleWeightChange(cap.id, parseFloat(e.target.value))}
                      className="w-full h-1.5 rounded bg-[#1D2846] cursor-pointer"
                      style={{ accentColor: col?.stroke }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
