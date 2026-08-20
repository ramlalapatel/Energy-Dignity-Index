import { Capability, CarbonPricePreset, ElectrificationInputs, CarbonCreditInputs } from './types';

export const Y_REF = 65000; // Baseline reference income ₹65,000/yr (approx Indian national median / baseline)
export const DIGNITY_SCALAR = 40000; // Value scalar for full EDV units into monetary welfare equivalent

export const DEFAULT_CAPABILITIES: Capability[] = [
  {
    id: 'lighting',
    name: 'Lighting',
    category: 'Basic Human Dignity',
    mu: 0.10,
    s: 0.05,
    w: 0.15,
    unitDescription: '2-3 LED lamps, evening study, elimination of kerosene fumes',
    iconName: 'Lamp',
  },
  {
    id: 'connectivity',
    name: 'Connectivity',
    category: 'Information & Agency',
    mu: 0.50,
    s: 0.20,
    w: 0.15,
    unitDescription: 'Mobile phone charging, community radio, local digital hub',
    iconName: 'Smartphone',
  },
  {
    id: 'education',
    name: 'Education',
    category: 'Human Capital',
    mu: 0.80,
    s: 0.30,
    w: 0.20,
    unitDescription: 'Extended study hours, digital tablet learning, school fan',
    iconName: 'GraduationCap',
  },
  {
    id: 'health',
    name: 'Health',
    category: 'Survival & Well-being',
    mu: 1.50,
    s: 0.50,
    w: 0.20,
    unitDescription: 'Vaccine refrigeration, clinic sterilizer, basic medical devices',
    iconName: 'HeartPulse',
  },
  {
    id: 'safety',
    name: 'Safety',
    category: 'Protection & Freedom',
    mu: 0.30,
    s: 0.15,
    w: 0.10,
    unitDescription: 'Street/path illumination, wild animal deterrence, nighttime mobility',
    iconName: 'Shield',
  },
  {
    id: 'income',
    name: 'Income-generation',
    category: 'Productive Enterprise',
    mu: 3.00,
    s: 1.00,
    w: 0.20,
    unitDescription: 'Agricultural grain milling, refrigeration for dairy/produce, small workshop tools',
    iconName: 'TrendingUp',
  },
];

export const CARBON_PRICES: Record<CarbonPricePreset, { label: string; price: number; desc: string }> = {
  eu_ets: {
    label: 'EU ETS market price (₹6,975/t)',
    price: 6975,
    desc: 'Traded emission allowance price in mandatory carbon compliance markets (~€78/tCO2e)',
  },
  scc: {
    label: 'Social cost of carbon (₹11,160/t)',
    price: 11160,
    desc: 'US EPA / Global consensus estimate of global marginal damage avoided (~$135/tCO2e)',
  },
  custom: {
    label: 'Custom carbon offset',
    price: 3500,
    desc: 'Voluntary voluntary registry credit (e.g. cookstoves or forestry offsets)',
  },
};

export const DEFAULT_ELECTRIFICATION: ElectrificationInputs = {
  households: 120,
  energyBefore: 0,
  energyAfter: 2.5,
  villageIncome: 55000,
  connectionCost: 1800000,
};

export const DEFAULT_CARBON_CREDIT: CarbonCreditInputs = {
  tonnes: 500,
  pricePreset: 'eu_ets',
  pricePerTonne: 6975,
  buyerIncome: 2400000,
  creditCost: 3487500,
};

export const ETA_PRESETS = [
  { value: 0.0, label: 'η = 0.0 (Pure Utilitarian)', note: 'Rupee is a rupee regardless of who receives it. Zero distributional preference.' },
  { value: 0.5, label: 'η = 0.5 (Mild Inequality Aversion)', note: 'Modest priority to lower-income recipients.' },
  { value: 1.0, label: 'η = 1.0 (Logarithmic / Equal Proportions)', note: 'Standard social planner benchmark (equal percentage welfare weight per % change).' },
  { value: 1.2, label: 'η = 1.2 (Development Benchmark)', note: 'Empirical norm in low-income electrification and development economics.' },
  { value: 1.5, label: 'η = 1.5 (Strong Egalitarian)', note: 'Significant welfare multiplier on ultra-poor rural households.' },
  { value: 2.0, label: 'η = 2.0 (High Priority to Bottom Quintile)', note: 'Strong Rawlsian-leaning inequality aversion.' },
];
