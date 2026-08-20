import { Capability, ElectrificationInputs, CarbonCreditInputs, ModelOutputs } from '../types';
import { Y_REF, DIGNITY_SCALAR } from '../constants';

/**
 * Sigmoid capability unlock function:
 * C_j(e) = 1 / (1 + exp(-(e - mu_j) / s_j))
 */
export function calculateCapabilityUnlock(e: number, mu: number, s: number): number {
  if (s <= 0) s = 0.001;
  const z = (e - mu) / s;
  // Guard against exponential overflow/underflow
  if (z > 40) return 1;
  if (z < -40) return 0;
  return 1 / (1 + Math.exp(-z));
}

/**
 * Energy Dignity Value:
 * EDV(e) = alpha * 1(e > 0) + (1 - alpha) * Sum_j (w_j * C_j(e))
 */
export function calculateEDV(
  e: number,
  alpha: number,
  capabilities: Capability[],
  normalizeWeights: boolean = false
): number {
  const indicator = e > 0 ? 1 : 0;
  
  let totalWeight = 0;
  let weightedSum = 0;

  for (const cap of capabilities) {
    const cVal = calculateCapabilityUnlock(e, cap.mu, cap.s);
    weightedSum += cap.w * cVal;
    totalWeight += cap.w;
  }

  const capabilityComponent = normalizeWeights && totalWeight > 0
    ? weightedSum / totalWeight
    : weightedSum;

  return alpha * indicator + (1 - alpha) * capabilityComponent;
}

/**
 * Social Welfare Weight (SWW):
 * SWW(y) = (y_ref / y)^eta
 */
export function calculateSWW(income: number, eta: number, yRef: number = Y_REF): number {
  const safeIncome = Math.max(income, 100);
  return Math.pow(yRef / safeIncome, eta);
}

/**
 * Full model solver comparing rural village electrification vs. carbon offset credits
 */
export function computeModelOutputs(
  elec: ElectrificationInputs,
  carbon: CarbonCreditInputs,
  alpha: number,
  eta: number,
  capabilities: Capability[]
): ModelOutputs {
  const edvBefore = calculateEDV(elec.energyBefore, alpha, capabilities);
  const edvAfter = calculateEDV(elec.energyAfter, alpha, capabilities);
  const deltaEDV = Math.max(0, edvAfter - edvBefore);

  const swwVillage = calculateSWW(elec.villageIncome, eta, Y_REF);
  const swwBuyer = calculateSWW(carbon.buyerIncome, eta, Y_REF);

  const welfareElec = deltaEDV * DIGNITY_SCALAR * elec.households * swwVillage;
  const costElec = Math.max(1, elec.connectionCost);
  const dawrElec = welfareElec / costElec;

  const effectiveCarbonCost = carbon.creditCost > 0 ? carbon.creditCost : (carbon.pricePerTonne * carbon.tonnes);
  const welfareCarbon = carbon.pricePerTonne * carbon.tonnes * swwBuyer;
  const dawrCarbon = effectiveCarbonCost > 0 ? (welfareCarbon / effectiveCarbonCost) : 0;

  const winner: 'electrification' | 'carbon' = dawrElec >= dawrCarbon ? 'electrification' : 'carbon';
  const multiple = dawrCarbon > 0 && dawrElec > 0
    ? (winner === 'electrification' ? dawrElec / dawrCarbon : dawrCarbon / dawrElec)
    : (dawrElec > 0 ? dawrElec : 1);

  return {
    edvBefore,
    edvAfter,
    deltaEDV,
    swwVillage,
    swwBuyer,
    welfareElec,
    welfareCarbon,
    dawrElec,
    dawrCarbon,
    multiple,
    winner,
  };
}

/**
 * Formats currency values in Indian Rupees with clean compact formatting
 */
export function formatINR(val: number, precision: number = 0): string {
  if (isNaN(val)) return '₹0';
  if (Math.abs(val) >= 10000000) {
    return `₹${(val / 10000000).toFixed(2)} Cr`;
  }
  if (Math.abs(val) >= 100000) {
    return `₹${(val / 100000).toFixed(2)} L`;
  }
  return '₹' + Math.round(val).toLocaleString('en-IN');
}

export function formatNumber(val: number, decimals: number = 2): string {
  if (isNaN(val)) return '0';
  return Number(val).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
