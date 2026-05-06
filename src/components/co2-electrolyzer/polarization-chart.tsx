"use client";

import { polarizationVoltage } from "./model";

type Props = {
  currentDensity: number;
  cellVoltage: number;
};

const W = 480;
const H = 240;
const PAD_L = 48;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 36;
const J_MAX = 600;
const V_MIN = 1.3;
const V_MAX = 2.6;

const xScale = (j: number) => PAD_L + ((W - PAD_L - PAD_R) * j) / J_MAX;
const yScale = (v: number) =>
  PAD_T + ((H - PAD_T - PAD_B) * (V_MAX - v)) / (V_MAX - V_MIN);

export function PolarizationChart({ currentDensity, cellVoltage }: Props) {
  const points: string[] = [];
  for (let j = 1; j <= J_MAX; j += 4) {
    points.push(`${xScale(j).toFixed(2)},${yScale(polarizationVoltage(j)).toFixed(2)}`);
  }
  const opX = xScale(currentDensity);
  const opY = yScale(cellVoltage);
  const modeledV = polarizationVoltage(currentDensity);
  const modeledY = yScale(modeledV);

  const xTicks = [0, 100, 200, 300, 400, 500, 600];
  const yTicks = [1.4, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Polarization curve">
      <rect x={PAD_L} y={PAD_T} width={W - PAD_L - PAD_R} height={H - PAD_T - PAD_B} fill="oklch(0.985 0 0)" />

      {yTicks.map((v) => (
        <g key={`yt-${v}`}>
          <line x1={PAD_L} x2={W - PAD_R} y1={yScale(v)} y2={yScale(v)} stroke="oklch(0.92 0 0)" />
          <text x={PAD_L - 6} y={yScale(v) + 3} textAnchor="end" fontSize="10" fill="oklch(0.5 0 0)">
            {v.toFixed(1)}
          </text>
        </g>
      ))}
      {xTicks.map((j) => (
        <g key={`xt-${j}`}>
          <line x1={xScale(j)} x2={xScale(j)} y1={PAD_T} y2={H - PAD_B} stroke="oklch(0.94 0 0)" />
          <text x={xScale(j)} y={H - PAD_B + 14} textAnchor="middle" fontSize="10" fill="oklch(0.5 0 0)">
            {j}
          </text>
        </g>
      ))}

      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="var(--chart-1)"
        strokeWidth="2"
      />

      <line
        x1={opX}
        x2={opX}
        y1={modeledY}
        y2={opY}
        stroke="oklch(0.55 0 0)"
        strokeDasharray="3 3"
        strokeWidth="1"
      />
      <circle cx={opX} cy={modeledY} r="3.5" fill="var(--chart-1)" />
      <circle cx={opX} cy={opY} r="5" fill="var(--chart-3)" stroke="oklch(0.99 0 0)" strokeWidth="2" />

      <text
        x={opX + 8}
        y={opY - 8}
        fontSize="11"
        fontWeight="600"
        fill="oklch(0.25 0 0)"
      >
        {currentDensity} mA/cm² @ {cellVoltage.toFixed(2)} V
      </text>
      <text
        x={opX + 8}
        y={opY + 14}
        fontSize="10"
        fill="oklch(0.5 0 0)"
      >
        modeled: {modeledV.toFixed(2)} V
      </text>

      <text x={(PAD_L + W - PAD_R) / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="oklch(0.4 0 0)">
        Current density (mA/cm²)
      </text>
      <text
        x={-H / 2}
        y={14}
        textAnchor="middle"
        fontSize="11"
        fill="oklch(0.4 0 0)"
        transform="rotate(-90)"
      >
        Cell voltage (V)
      </text>
    </svg>
  );
}
