export type Catalyst = "Cu" | "Ag" | "Sn" | "Bi";

export type ProductKey = "CO" | "H2" | "HCOO" | "C2H4" | "C2H5OH";

export type FE = Record<ProductKey, number>;

export type Params = {
  catalyst: Catalyst;
  currentDensity: number;
  cellVoltage: number;
  co2FlowPerArea: number;
  temperature: number;
  activeArea: number;
  stackSize: number;
  electricityPrice: number;
};

export type ProductSpec = {
  key: ProductKey;
  label: string;
  formula: string;
  electrons: number;
  molarMass: number;
  carbonCount: number;
  isParasitic: boolean;
};

export const F = 96485;

export const PRODUCTS: Record<ProductKey, ProductSpec> = {
  CO: { key: "CO", label: "Carbon monoxide", formula: "CO", electrons: 2, molarMass: 28.01, carbonCount: 1, isParasitic: false },
  H2: { key: "H2", label: "Hydrogen (parasitic)", formula: "H₂", electrons: 2, molarMass: 2.016, carbonCount: 0, isParasitic: true },
  HCOO: { key: "HCOO", label: "Formate", formula: "HCOO⁻", electrons: 2, molarMass: 45.02, carbonCount: 1, isParasitic: false },
  C2H4: { key: "C2H4", label: "Ethylene", formula: "C₂H₄", electrons: 12, molarMass: 28.05, carbonCount: 2, isParasitic: false },
  C2H5OH: { key: "C2H5OH", label: "Ethanol", formula: "C₂H₅OH", electrons: 12, molarMass: 46.07, carbonCount: 2, isParasitic: false },
};

export const PRODUCT_ORDER: ProductKey[] = ["CO", "H2", "HCOO", "C2H4", "C2H5OH"];

export const CATALYST_INFO: Record<Catalyst, { label: string; description: string; targetProduct: ProductKey }> = {
  Cu: { label: "Copper", description: "Multi-carbon products at high j; produces CO and HER at low j.", targetProduct: "C2H4" },
  Ag: { label: "Silver", description: "Selective for CO across the operating window.", targetProduct: "CO" },
  Sn: { label: "Tin", description: "Selective for formate; tolerant of impurities.", targetProduct: "HCOO" },
  Bi: { label: "Bismuth", description: "High formate selectivity, low overpotential.", targetProduct: "HCOO" },
};

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

const J_REF = 600;

function rawWeights(catalyst: Catalyst, currentDensity: number): FE {
  const x = clamp(currentDensity / J_REF, 0, 1);
  switch (catalyst) {
    case "Cu":
      return {
        H2: 0.5 - 0.4 * x,
        CO: 0.1 + 0.5 * Math.exp(-Math.pow((x - 0.4) / 0.25, 2)),
        HCOO: 0.05 + 0.05 * x,
        C2H4: 0.05 + 0.6 * x * x,
        C2H5OH: 0.02 + 0.3 * x * x,
      };
    case "Ag":
      return {
        H2: 0.05 + 0.05 * x,
        CO: 0.85 + 0.1 * (1 - x),
        HCOO: 0.03,
        C2H4: 0.005,
        C2H5OH: 0.005,
      };
    case "Sn":
      return {
        H2: 0.1 + 0.1 * (1 - x),
        CO: 0.05,
        HCOO: 0.75 - 0.15 * Math.abs(x - 0.5),
        C2H4: 0.005,
        C2H5OH: 0.005,
      };
    case "Bi":
      return {
        H2: 0.08,
        CO: 0.04,
        HCOO: 0.85 - 0.1 * x,
        C2H4: 0.005,
        C2H5OH: 0.005,
      };
  }
}

export function faradaicEfficiency(catalyst: Catalyst, currentDensity: number): FE {
  const w = rawWeights(catalyst, currentDensity);
  const sum = w.CO + w.H2 + w.HCOO + w.C2H4 + w.C2H5OH;
  return {
    CO: w.CO / sum,
    H2: w.H2 / sum,
    HCOO: w.HCOO / sum,
    C2H4: w.C2H4 / sum,
    C2H5OH: w.C2H5OH / sum,
  };
}

export function dominantProduct(fe: FE): ProductKey {
  let best: ProductKey = "CO";
  let bestVal = -Infinity;
  for (const k of PRODUCT_ORDER) {
    if (k === "H2") continue;
    if (fe[k] > bestVal) {
      bestVal = fe[k];
      best = k;
    }
  }
  return best;
}

export const POLARIZATION = {
  Eeq: 1.34,
  tafelSlope: 0.12,
  j0: 0.5,
  asr: 0.5,
};

export function polarizationVoltage(currentDensity: number): number {
  const j = Math.max(currentDensity, POLARIZATION.j0);
  const activation = POLARIZATION.tafelSlope * Math.log10(j / POLARIZATION.j0);
  const ohmic = POLARIZATION.asr * (currentDensity / 1000);
  return POLARIZATION.Eeq + activation + ohmic;
}

const SCCM_TO_MOL_PER_S = 7.4506e-7;

export type ProductRate = {
  key: ProductKey;
  fe: number;
  molPerSecond: number;
  gramsPerHour: number;
  tonPerYear: number;
  specificEnergyKwhPerKg: number;
};

export type ScaleResult = {
  fe: FE;
  dominant: ProductKey;
  totalCurrent: number;
  stackPowerKw: number;
  totalCo2InMolS: number;
  totalCo2ConsumedMolS: number;
  singlePassConversion: number;
  perProduct: Record<ProductKey, ProductRate>;
  dailyKwh: number;
  costPerKgDominant: number;
};

export function simulate(params: Params): ScaleResult {
  const { catalyst, currentDensity, cellVoltage, co2FlowPerArea, activeArea, stackSize, electricityPrice } = params;

  const fe = faradaicEfficiency(catalyst, currentDensity);
  const currentPerCell = (currentDensity / 1000) * activeArea;
  const totalCurrent = currentPerCell * stackSize;
  const stackPowerKw = (totalCurrent * cellVoltage) / 1000;

  const totalCo2InMolS = co2FlowPerArea * activeArea * stackSize * SCCM_TO_MOL_PER_S;

  let totalCo2ConsumedMolS = 0;
  const perProduct = {} as Record<ProductKey, ProductRate>;

  for (const key of PRODUCT_ORDER) {
    const spec = PRODUCTS[key];
    const molPerSecondPerCell = (fe[key] * currentPerCell) / (spec.electrons * F);
    const molPerSecond = molPerSecondPerCell * stackSize;
    const gramsPerHour = molPerSecond * spec.molarMass * 3600;
    const tonPerYear = (gramsPerHour * 24 * 365) / 1_000_000;
    const specificEnergyKwhPerKg =
      fe[key] > 1e-6
        ? (cellVoltage * spec.electrons * F) / (fe[key] * spec.molarMass * 3.6e6)
        : Infinity;
    perProduct[key] = {
      key,
      fe: fe[key],
      molPerSecond,
      gramsPerHour,
      tonPerYear,
      specificEnergyKwhPerKg,
    };
    totalCo2ConsumedMolS += molPerSecond * spec.carbonCount;
  }

  const singlePassConversion =
    totalCo2InMolS > 0 ? Math.min(1, totalCo2ConsumedMolS / totalCo2InMolS) : 0;

  const dominant = dominantProduct(fe);
  const dailyKwh = stackPowerKw * 24;
  const dominantKgPerDay = (perProduct[dominant].gramsPerHour * 24) / 1000;
  const costPerKgDominant =
    dominantKgPerDay > 0 ? (dailyKwh * electricityPrice) / dominantKgPerDay : Infinity;

  return {
    fe,
    dominant,
    totalCurrent,
    stackPowerKw,
    totalCo2InMolS,
    totalCo2ConsumedMolS,
    singlePassConversion,
    perProduct,
    dailyKwh,
    costPerKgDominant,
  };
}

export const DEFAULT_PARAMS: Params = {
  catalyst: "Cu",
  currentDensity: 250,
  cellVoltage: 3.0,
  co2FlowPerArea: 20,
  temperature: 40,
  activeArea: 100,
  stackSize: 100,
  electricityPrice: 0.05,
};
