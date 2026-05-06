"use client";

import { useMemo, useState } from "react";
import { Activity, Battery, Beaker, Factory, Gauge, Zap } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ControlPanel } from "./control-panel";
import { FeBar } from "./fe-bar";
import { PolarizationChart } from "./polarization-chart";
import { ScaleUpTable } from "./scale-up-table";
import { Schematic } from "./schematic";
import {
  DEFAULT_PARAMS,
  PRODUCTS,
  polarizationVoltage,
  simulate,
  type Params,
} from "./model";

type StatProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
};

function Stat({ icon, label, value, hint }: StatProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-xs">
      <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wide">
        <span className="text-foreground/70">{icon}</span>
        {label}
      </div>
      <div className="mt-1.5 text-2xl font-semibold tabular-nums">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

const fmt = (n: number, digits = 2) => {
  if (!isFinite(n)) return "—";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  if (abs >= 1) return n.toFixed(digits);
  if (abs >= 0.01) return n.toFixed(3);
  return n.toExponential(2);
};

export function Prototype() {
  const [params, setParams] = useState<Params>(DEFAULT_PARAMS);
  const result = useMemo(() => simulate(params), [params]);
  const dominant = result.perProduct[result.dominant];
  const modeledV = polarizationVoltage(params.currentDensity);
  const overpotential = params.cellVoltage - modeledV;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
              Working Prototype
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Scaled CO₂ Electroreduction — MEA Electrolyzer
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
              Adjust cell-level operating parameters and see live how Faradaic
              efficiency, production rate, energy intensity, and single-pass
              conversion respond at industrial stack scale.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              live simulation
            </span>
          </div>
        </header>

        <Separator />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">MEA cell schematic</h2>
              <span className="text-xs text-muted-foreground">
                Producing <span className="text-foreground font-medium">{PRODUCTS[result.dominant].formula}</span>
              </span>
            </div>
            <Schematic
              catalyst={params.catalyst}
              currentDensity={params.currentDensity}
              dominantFormula={PRODUCTS[result.dominant].formula}
            />
          </section>
          <section className="lg:col-span-4 rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-4">Operating parameters</h2>
            <ControlPanel
              params={params}
              onChange={setParams}
              onReset={() => setParams(DEFAULT_PARAMS)}
            />
          </section>
        </div>

        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <Stat
            icon={<Beaker className="size-4" />}
            label="Dominant product"
            value={PRODUCTS[result.dominant].formula}
            hint={PRODUCTS[result.dominant].label}
          />
          <Stat
            icon={<Gauge className="size-4" />}
            label="FE (target)"
            value={`${(dominant.fe * 100).toFixed(1)}%`}
            hint={`${(result.fe.H2 * 100).toFixed(1)}% lost to HER`}
          />
          <Stat
            icon={<Factory className="size-4" />}
            label="Production"
            value={`${fmt(dominant.gramsPerHour, 1)} g/hr`}
            hint={`${fmt(dominant.tonPerYear, 2)} ton/yr`}
          />
          <Stat
            icon={<Zap className="size-4" />}
            label="Specific energy"
            value={`${fmt(dominant.specificEnergyKwhPerKg, 1)} kWh/kg`}
            hint="electrical, target product only"
          />
          <Stat
            icon={<Activity className="size-4" />}
            label="Single-pass conv."
            value={`${(result.singlePassConversion * 100).toFixed(1)}%`}
            hint={`${fmt(result.totalCo2InMolS * 60, 2)} mol/min CO₂ in`}
          />
          <Stat
            icon={<Battery className="size-4" />}
            label="Stack power"
            value={`${fmt(result.stackPowerKw, 2)} kW`}
            hint={`${fmt(result.totalCurrent / 1000, 2)} kA total current`}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold">Polarization curve</h2>
                <p className="text-xs text-muted-foreground">
                  Modeled: E_eq + Tafel + ohmic. Operating point in red.
                </p>
              </div>
              <span
                className={
                  "text-xs tabular-nums " +
                  (overpotential < 0 ? "text-amber-600" : "text-muted-foreground")
                }
              >
                Δη = {overpotential >= 0 ? "+" : ""}
                {overpotential.toFixed(2)} V vs. model
              </span>
            </div>
            <PolarizationChart
              currentDensity={params.currentDensity}
              cellVoltage={params.cellVoltage}
            />
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold mb-1">Faradaic efficiency split</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Distribution of electrons across products at {params.currentDensity} mA/cm² on {params.catalyst}.
            </p>
            <FeBar fe={result.fe} dominant={result.dominant} />
          </section>
        </div>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold mb-1">Scale-up summary</h2>
          <p className="text-xs text-muted-foreground mb-4">
            {params.stackSize} cells × {params.activeArea} cm² active area, continuous operation.
          </p>
          <ScaleUpTable result={result} />
        </section>

        <footer className="text-xs text-muted-foreground pt-2 pb-6">
          Prototype model: catalyst-specific FE profiles modulated by current density,
          Tafel + ohmic polarization, Faraday&apos;s law mass balance. Tunable in
          <code className="mx-1 px-1 rounded bg-muted">model.ts</code>.
        </footer>
      </div>
    </div>
  );
}
