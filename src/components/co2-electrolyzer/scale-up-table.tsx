"use client";

import { PRODUCTS, PRODUCT_ORDER, type ScaleResult } from "./model";

type Props = {
  result: ScaleResult;
};

const fmt = (n: number, digits = 2) => {
  if (!isFinite(n)) return "—";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  if (abs >= 1) return n.toFixed(digits);
  if (abs >= 0.01) return n.toFixed(3);
  return n.toExponential(2);
};

export function ScaleUpTable({ result }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            <th className="text-left font-medium py-2 pr-2">Product</th>
            <th className="text-right font-medium py-2 px-2">FE</th>
            <th className="text-right font-medium py-2 px-2">g/hr</th>
            <th className="text-right font-medium py-2 px-2">kg/day</th>
            <th className="text-right font-medium py-2 px-2">ton/yr</th>
            <th className="text-right font-medium py-2 pl-2">kWh/kg</th>
          </tr>
        </thead>
        <tbody>
          {PRODUCT_ORDER.map((key) => {
            const p = result.perProduct[key];
            const isDominant = key === result.dominant;
            return (
              <tr
                key={key}
                className={
                  "border-b border-border/60 last:border-b-0 " +
                  (isDominant ? "bg-primary/5" : "")
                }
              >
                <td className="py-2 pr-2">
                  <span className={isDominant ? "font-semibold" : ""}>
                    {PRODUCTS[key].formula}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    {PRODUCTS[key].label}
                  </span>
                </td>
                <td className="text-right tabular-nums py-2 px-2">
                  {(p.fe * 100).toFixed(1)}%
                </td>
                <td className="text-right tabular-nums py-2 px-2">
                  {fmt(p.gramsPerHour)}
                </td>
                <td className="text-right tabular-nums py-2 px-2">
                  {fmt((p.gramsPerHour * 24) / 1000)}
                </td>
                <td className="text-right tabular-nums py-2 px-2">
                  {fmt(p.tonPerYear, 3)}
                </td>
                <td className="text-right tabular-nums py-2 pl-2">
                  {fmt(p.specificEnergyKwhPerKg, 1)}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="text-xs text-muted-foreground">
            <td className="pt-3" colSpan={2}>
              Stack power: <span className="text-foreground font-medium">{fmt(result.stackPowerKw, 2)} kW</span>
            </td>
            <td className="pt-3 text-right" colSpan={2}>
              Daily energy: <span className="text-foreground font-medium">{fmt(result.dailyKwh, 1)} kWh/day</span>
            </td>
            <td className="pt-3 text-right" colSpan={2}>
              ${fmt(result.costPerKgDominant, 2)}/kg <span className="text-muted-foreground">({PRODUCTS[result.dominant].formula}, electricity only)</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
