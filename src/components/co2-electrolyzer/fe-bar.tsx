"use client";

import { PRODUCTS, PRODUCT_ORDER, type FE, type ProductKey } from "./model";

type Props = {
  fe: FE;
  dominant: ProductKey;
};

const COLORS: Record<ProductKey, string> = {
  CO: "var(--chart-1)",
  H2: "var(--chart-3)",
  HCOO: "var(--chart-2)",
  C2H4: "var(--chart-4)",
  C2H5OH: "var(--chart-5)",
};

export function FeBar({ fe, dominant }: Props) {
  let cumulative = 0;
  const segments = PRODUCT_ORDER.map((key) => {
    const start = cumulative;
    cumulative += fe[key];
    return {
      key,
      start,
      width: fe[key],
      label: PRODUCTS[key].formula,
    };
  });

  return (
    <div className="w-full">
      <div className="relative w-full h-12 rounded-md overflow-hidden border border-border bg-muted/40">
        {segments.map((seg) => {
          const widthPct = seg.width * 100;
          if (widthPct < 0.2) return null;
          return (
            <div
              key={seg.key}
              className="absolute top-0 h-full flex items-center justify-center text-xs font-medium text-white transition-all"
              style={{
                left: `${seg.start * 100}%`,
                width: `${widthPct}%`,
                backgroundColor: COLORS[seg.key],
                opacity: seg.key === dominant ? 1 : 0.85,
              }}
              title={`${PRODUCTS[seg.key].label}: ${(seg.width * 100).toFixed(1)}%`}
            >
              {widthPct > 8 && (
                <span className="px-1 truncate">
                  {seg.label} {(seg.width * 100).toFixed(0)}%
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {PRODUCT_ORDER.map((key) => (
          <div key={key} className="flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: COLORS[key] }}
            />
            <span className={key === dominant ? "text-foreground font-medium" : ""}>
              {PRODUCTS[key].formula}
              {PRODUCTS[key].isParasitic ? " (HER)" : ""}: {(fe[key] * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
