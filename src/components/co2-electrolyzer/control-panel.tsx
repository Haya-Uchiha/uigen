"use client";

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CATALYST_INFO, type Catalyst, type Params } from "./model";
import { cn } from "@/lib/utils";

type Props = {
  params: Params;
  onChange: (next: Params) => void;
  onReset: () => void;
};

const CATALYSTS: Catalyst[] = ["Cu", "Ag", "Sn", "Bi"];

type SliderControlProps = {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
  format?: (v: number) => string;
};

function SliderControl({ label, unit, value, min, max, step, onChange, format }: SliderControlProps) {
  const display = format ? format(value) : value.toString();
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <Label className="text-sm">{label}</Label>
        <span className="text-sm tabular-nums font-medium">
          {display}
          <span className="text-muted-foreground ml-1 font-normal">{unit}</span>
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
      />
    </div>
  );
}

export function ControlPanel({ params, onChange, onReset }: Props) {
  const set = <K extends keyof Params>(k: K, v: Params[K]) => onChange({ ...params, [k]: v });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label className="text-sm">Catalyst</Label>
          <Button variant="ghost" size="sm" onClick={onReset} className="text-xs h-7">
            Reset
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {CATALYSTS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => set("catalyst", c)}
              className={cn(
                "rounded-md border px-2 py-2 text-sm font-medium transition-colors",
                params.catalyst === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-accent",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {CATALYST_INFO[params.catalyst].description}
        </p>
      </div>

      <div className="space-y-5">
        <SliderControl
          label="Current density"
          unit="mA/cm²"
          value={params.currentDensity}
          min={50}
          max={600}
          step={10}
          onChange={(v) => set("currentDensity", v)}
        />
        <SliderControl
          label="Cell voltage"
          unit="V"
          value={params.cellVoltage}
          min={1.5}
          max={4}
          step={0.05}
          onChange={(v) => set("cellVoltage", v)}
          format={(v) => v.toFixed(2)}
        />
        <SliderControl
          label="CO₂ flow rate"
          unit="sccm/cm²"
          value={params.co2FlowPerArea}
          min={5}
          max={50}
          step={1}
          onChange={(v) => set("co2FlowPerArea", v)}
        />
        <SliderControl
          label="Temperature"
          unit="°C"
          value={params.temperature}
          min={20}
          max={80}
          step={1}
          onChange={(v) => set("temperature", v)}
        />
        <SliderControl
          label="Active area per cell"
          unit="cm²"
          value={params.activeArea}
          min={1}
          max={1000}
          step={1}
          onChange={(v) => set("activeArea", v)}
        />
        <SliderControl
          label="Stack size"
          unit="cells"
          value={params.stackSize}
          min={1}
          max={500}
          step={1}
          onChange={(v) => set("stackSize", v)}
        />
        <SliderControl
          label="Electricity price"
          unit="$/kWh"
          value={params.electricityPrice}
          min={0.01}
          max={0.2}
          step={0.005}
          onChange={(v) => set("electricityPrice", v)}
          format={(v) => v.toFixed(3)}
        />
      </div>
    </div>
  );
}
