export type CapabilityId =
  | 'lighting'
  | 'connectivity'
  | 'education'
  | 'health'
  | 'safety'
  | 'income';

export interface Capability {
  id: CapabilityId;
  name: string;
  category: string;
  mu: number; // threshold in kWh/household/day
  s: number;  // steepness / spread parameter
  w: number;  // weight (0 to 1)
  unitDescription: string;
  iconName: string;
}

export type CarbonPricePreset = 'eu_ets' | 'scc' | 'custom';

export interface ElectrificationInputs {
  households: number;
  energyBefore: number;  // kWh/household/day
  energyAfter: number;   // kWh/household/day
  villageIncome: number; // ₹/year
  connectionCost: number;// ₹
}

export interface CarbonCreditInputs {
  tonnes: number;
  pricePreset: CarbonPricePreset;
  pricePerTonne: number; // ₹/t
  buyerIncome: number;   // ₹/year
  creditCost: number;    // ₹
}

export interface ModelParameters {
  alpha: number; // Dignity-of-connection share (0 to 0.7)
  eta: number;   // Inequality-aversion parameter (0 to 2)
  currentEnergy: number; // Household energy access for Section 1 inspector (0 to 8)
}

export interface ModelOutputs {
  edvBefore: number;
  edvAfter: number;
  deltaEDV: number;
  swwVillage: number;
  swwBuyer: number;
  welfareElec: number;
  welfareCarbon: number;
  dawrElec: number;
  dawrCarbon: number;
  multiple: number;
  winner: 'electrification' | 'carbon';
}
