import { describe, expect, it } from "vitest";
import {
  CATALYST_INFO,
  DEFAULT_PARAMS,
  PRODUCT_ORDER,
  faradaicEfficiency,
  polarizationVoltage,
  simulate,
  type Catalyst,
} from "./model";

const CATALYSTS: Catalyst[] = ["Cu", "Ag", "Sn", "Bi"];
const J_SWEEP = [50, 100, 200, 300, 400, 500, 600];

describe("faradaicEfficiency", () => {
  it("sums to 1 for every catalyst across the operating window", () => {
    for (const c of CATALYSTS) {
      for (const j of J_SWEEP) {
        const fe = faradaicEfficiency(c, j);
        const sum = PRODUCT_ORDER.reduce((acc, k) => acc + fe[k], 0);
        expect(sum).toBeCloseTo(1, 6);
      }
    }
  });

  it("Ag yields >80% FE_CO across the operating window", () => {
    for (const j of J_SWEEP) {
      const fe = faradaicEfficiency("Ag", j);
      expect(fe.CO).toBeGreaterThan(0.8);
    }
  });

  it("Cu produces more C2H4 at high j than at low j", () => {
    const low = faradaicEfficiency("Cu", 80);
    const high = faradaicEfficiency("Cu", 550);
    expect(high.C2H4).toBeGreaterThan(low.C2H4);
  });

  it("Sn and Bi are formate-dominant in their target range", () => {
    for (const c of ["Sn", "Bi"] as const) {
      const fe = faradaicEfficiency(c, 250);
      expect(CATALYST_INFO[c].targetProduct).toBe("HCOO");
      expect(fe.HCOO).toBeGreaterThan(fe.CO);
      expect(fe.HCOO).toBeGreaterThan(fe.H2);
    }
  });
});

describe("polarizationVoltage", () => {
  it("is monotonically increasing in current density", () => {
    let prev = -Infinity;
    for (const j of J_SWEEP) {
      const v = polarizationVoltage(j);
      expect(v).toBeGreaterThan(prev);
      prev = v;
    }
  });

  it("is in the realistic 1.5–3 V range over the operating window", () => {
    for (const j of J_SWEEP) {
      const v = polarizationVoltage(j);
      expect(v).toBeGreaterThan(1.5);
      expect(v).toBeLessThan(3.0);
    }
  });
});

describe("simulate", () => {
  it("scales mass production linearly with stack size", () => {
    const a = simulate({ ...DEFAULT_PARAMS, stackSize: 10 });
    const b = simulate({ ...DEFAULT_PARAMS, stackSize: 200 });
    const ratio = b.perProduct.CO.gramsPerHour / a.perProduct.CO.gramsPerHour;
    expect(ratio).toBeCloseTo(20, 5);
  });

  it("scales mass production linearly with active area", () => {
    const a = simulate({ ...DEFAULT_PARAMS, activeArea: 50 });
    const b = simulate({ ...DEFAULT_PARAMS, activeArea: 500 });
    const ratio = b.perProduct.CO.gramsPerHour / a.perProduct.CO.gramsPerHour;
    expect(ratio).toBeCloseTo(10, 5);
  });

  it("specific energy decreases when target FE rises (catalyst held to V)", () => {
    const cu = simulate({ ...DEFAULT_PARAMS, catalyst: "Cu" });
    const ag = simulate({ ...DEFAULT_PARAMS, catalyst: "Ag" });
    expect(ag.perProduct.CO.specificEnergyKwhPerKg).toBeLessThan(
      cu.perProduct.CO.specificEnergyKwhPerKg,
    );
  });

  it("dominant product matches catalyst target at default conditions", () => {
    expect(simulate({ ...DEFAULT_PARAMS, catalyst: "Ag" }).dominant).toBe("CO");
    expect(simulate({ ...DEFAULT_PARAMS, catalyst: "Sn" }).dominant).toBe("HCOO");
    expect(simulate({ ...DEFAULT_PARAMS, catalyst: "Bi" }).dominant).toBe("HCOO");
  });

  it("reports a single-pass conversion in [0, 1]", () => {
    for (const c of CATALYSTS) {
      const r = simulate({ ...DEFAULT_PARAMS, catalyst: c });
      expect(r.singlePassConversion).toBeGreaterThanOrEqual(0);
      expect(r.singlePassConversion).toBeLessThanOrEqual(1);
    }
  });

  it("stack power equals total current times cell voltage", () => {
    const r = simulate(DEFAULT_PARAMS);
    expect(r.stackPowerKw).toBeCloseTo(
      (r.totalCurrent * DEFAULT_PARAMS.cellVoltage) / 1000,
      6,
    );
  });
});
