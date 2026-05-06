"use client";

import { CATALYST_INFO, type Catalyst } from "./model";

type Props = {
  catalyst: Catalyst;
  currentDensity: number;
  dominantFormula: string;
};

export function Schematic({ catalyst, currentDensity, dominantFormula }: Props) {
  const flowDuration = `${Math.max(0.4, 4 - currentDensity / 200).toFixed(2)}s`;
  const catLabel = CATALYST_INFO[catalyst].label;

  return (
    <svg
      viewBox="0 0 520 320"
      className="w-full h-auto"
      role="img"
      aria-label="MEA electrolyzer schematic"
    >
      <defs>
        <linearGradient id="anodePlate" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.92 0.02 250)" />
          <stop offset="100%" stopColor="oklch(0.84 0.04 250)" />
        </linearGradient>
        <linearGradient id="cathodePlate" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.92 0.02 30)" />
          <stop offset="100%" stopColor="oklch(0.84 0.04 30)" />
        </linearGradient>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="oklch(0.55 0 0)" strokeWidth="1" />
        </pattern>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
        </marker>
      </defs>

      <rect x="40" y="60" width="60" height="200" rx="6" fill="url(#anodePlate)" stroke="oklch(0.5 0.02 250)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`ach-${i}`} x="50" y={75 + i * 45} width="40" height="22" rx="3" fill="oklch(0.98 0 0)" stroke="oklch(0.7 0 0)" strokeWidth="0.5" />
      ))}
      <text x="70" y="285" textAnchor="middle" fontSize="11" fill="oklch(0.45 0 0)" fontWeight="500">Anode plate</text>
      <text x="70" y="300" textAnchor="middle" fontSize="9" fill="oklch(0.55 0 0)">flow channels</text>

      <rect x="105" y="60" width="22" height="200" fill="oklch(0.62 0.18 200)" />
      <text x="116" y="55" textAnchor="middle" fontSize="10" fill="oklch(0.45 0 0)">IrO₂</text>
      <text x="116" y="285" textAnchor="middle" fontSize="9" fill="oklch(0.55 0 0)">OER cat.</text>

      <rect x="132" y="60" width="40" height="200" fill="url(#hatch)" opacity="0.4" />
      <rect x="132" y="60" width="40" height="200" fill="oklch(0.95 0.04 280)" opacity="0.5" />
      <rect x="132" y="60" width="40" height="200" fill="none" stroke="oklch(0.5 0.1 280)" strokeWidth="1" strokeDasharray="3 2" />
      <text x="152" y="55" textAnchor="middle" fontSize="10" fill="oklch(0.45 0 0)">Membrane</text>
      <text x="152" y="285" textAnchor="middle" fontSize="9" fill="oklch(0.55 0 0)">PEM/AEM</text>

      <rect x="177" y="60" width="22" height="200" fill="oklch(0.55 0.15 30)" />
      <text x="188" y="55" textAnchor="middle" fontSize="10" fill="oklch(0.45 0 0)">{catalyst}</text>
      <text x="188" y="285" textAnchor="middle" fontSize="9" fill="oklch(0.55 0 0)">cathode</text>

      <rect x="204" y="60" width="40" height="200" fill="oklch(0.35 0.02 30)" opacity="0.85" />
      <rect x="204" y="60" width="40" height="200" fill="url(#hatch)" opacity="0.3" />
      <text x="224" y="55" textAnchor="middle" fontSize="10" fill="oklch(0.45 0 0)">GDL</text>

      <rect x="249" y="60" width="60" height="200" rx="6" fill="url(#cathodePlate)" stroke="oklch(0.5 0.02 30)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`cch-${i}`} x="259" y={75 + i * 45} width="40" height="22" rx="3" fill="oklch(0.98 0 0)" stroke="oklch(0.7 0 0)" strokeWidth="0.5" />
      ))}
      <text x="279" y="285" textAnchor="middle" fontSize="11" fill="oklch(0.45 0 0)" fontWeight="500">Cathode plate</text>
      <text x="279" y="300" textAnchor="middle" fontSize="9" fill="oklch(0.55 0 0)">flow channels</text>

      <g stroke="oklch(0.55 0.15 230)" fill="oklch(0.55 0.15 230)" color="oklch(0.55 0.15 230)">
        <line x1="10" y1="120" x2="40" y2="120" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <text x="12" y="113" fontSize="11" fontWeight="500" fill="currentColor" stroke="none">H₂O in</text>
        {[0, 1].map((i) => (
          <circle key={`hi-${i}`} cx="10" cy="120" r="2.5" fill="currentColor" stroke="none">
            <animate attributeName="cx" from="10" to="40" dur={flowDuration} begin={`${i * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" dur={flowDuration} begin={`${i * 0.5}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      <g stroke="oklch(0.65 0.15 130)" fill="oklch(0.65 0.15 130)" color="oklch(0.65 0.15 130)">
        <line x1="40" y1="200" x2="10" y2="200" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <text x="12" y="220" fontSize="11" fontWeight="500" fill="currentColor" stroke="none">O₂ out</text>
        {[0, 1].map((i) => (
          <circle key={`oo-${i}`} cx="40" cy="200" r="2.5" fill="currentColor" stroke="none">
            <animate attributeName="cx" from="40" to="10" dur={flowDuration} begin={`${i * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" dur={flowDuration} begin={`${i * 0.5}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      <g stroke="oklch(0.55 0.15 50)" fill="oklch(0.55 0.15 50)" color="oklch(0.55 0.15 50)">
        <line x1="510" y1="120" x2="309" y2="120" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <text x="425" y="113" fontSize="11" fontWeight="500" fill="currentColor" stroke="none">CO₂ in</text>
        {[0, 1, 2].map((i) => (
          <circle key={`ci-${i}`} cx="510" cy="120" r="2.5" fill="currentColor" stroke="none">
            <animate attributeName="cx" from="510" to="309" dur={flowDuration} begin={`${i * 0.4}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" dur={flowDuration} begin={`${i * 0.4}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      <g stroke="oklch(0.6 0.18 320)" fill="oklch(0.6 0.18 320)" color="oklch(0.6 0.18 320)">
        <line x1="309" y1="200" x2="510" y2="200" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <text x="380" y="220" fontSize="11" fontWeight="500" fill="currentColor" stroke="none">{dominantFormula} + H₂ out</text>
        {[0, 1, 2].map((i) => (
          <circle key={`po-${i}`} cx="309" cy="200" r="2.5" fill="currentColor" stroke="none">
            <animate attributeName="cx" from="309" to="510" dur={flowDuration} begin={`${i * 0.4}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" dur={flowDuration} begin={`${i * 0.4}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      <g fontSize="10" fill="oklch(0.4 0 0)">
        <text x="70" y="40" textAnchor="middle" fontWeight="600">Anode</text>
        <text x="70" y="52" textAnchor="middle">2H₂O → O₂ + 4H⁺ + 4e⁻</text>
        <text x="279" y="40" textAnchor="middle" fontWeight="600">Cathode ({catLabel})</text>
        <text x="279" y="52" textAnchor="middle">CO₂ + e⁻ → products</text>
      </g>
    </svg>
  );
}
