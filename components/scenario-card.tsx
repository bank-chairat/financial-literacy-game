'use client'

import { Scenario, Choice, RiskLevel } from '@/lib/game-data'
import { MapPin, TrendingUp, Shield, Zap } from 'lucide-react'

interface ScenarioCardProps {
  scenario: Scenario
  narrative: string
  isLoadingNarrative: boolean
  onChoose: (choice: Choice) => void
  disabled?: boolean
}

const RISK_CONFIG: Record<RiskLevel, { label: string; icon: React.ReactNode; badgeClass: string; borderClass: string; hoverClass: string }> = {
  safe: {
    label: 'Safe',
    icon: <Shield size={11} />,
    badgeClass: 'bg-[oklch(0.38_0.10_152)] text-white',
    borderClass: 'border-[oklch(0.84_0.008_240)]',
    hoverClass: 'hover:border-[oklch(0.38_0.10_152)] hover:bg-[oklch(0.38_0.10_152)/5]',
  },
  moderate: {
    label: 'Moderate',
    icon: <TrendingUp size={11} />,
    badgeClass: 'bg-[oklch(0.55_0.18_48)] text-[oklch(0.10_0.015_250)]',
    borderClass: 'border-[oklch(0.84_0.008_240)]',
    hoverClass: 'hover:border-[oklch(0.55_0.18_48)] hover:bg-[oklch(0.55_0.18_48)/5]',
  },
  aggressive: {
    label: 'Aggressive',
    icon: <Zap size={11} />,
    badgeClass: 'bg-[oklch(0.52_0.20_22)] text-white',
    borderClass: 'border-[oklch(0.84_0.008_240)]',
    hoverClass: 'hover:border-[oklch(0.52_0.20_22)] hover:bg-[oklch(0.52_0.20_22)/5]',
  },
}

export default function ScenarioCard({ scenario, narrative, isLoadingNarrative, onChoose, disabled = false }: ScenarioCardProps) {
  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      {/* Location */}
      <div className="flex items-start gap-2">
        <MapPin size={13} className="text-[oklch(0.55_0.18_48)] mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-data text-[10px] text-[oklch(0.55_0.18_48)] tracking-[0.22em] uppercase leading-none mb-0.5">
            {scenario.location}
          </p>
          <p className="font-data text-[10px] text-[oklch(0.45_0.012_240)] leading-none">
            {scenario.locationDetail}
          </p>
        </div>
      </div>

      {/* Title */}
      <div>
        <p className="font-data text-[10px] text-[oklch(0.45_0.012_240)] tracking-[0.22em] uppercase mb-2">
          Round {scenario.round} · {scenario.concept}
        </p>
        <h2 className="font-sans font-bold text-[oklch(0.10_0.015_250)] text-2xl leading-tight tracking-tight text-balance">
          {scenario.title}
        </h2>
      </div>

      {/* Narrative */}
      <div className="min-h-[5rem] border border-[oklch(0.84_0.008_240)] rounded-lg bg-white p-4">
        {isLoadingNarrative ? (
          <div className="flex flex-col gap-2.5">
            {[88, 72, 80, 56].map((w, i) => (
              <div key={i} className="h-3 rounded bg-[oklch(0.92_0.005_240)] animate-pulse" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : (
          <p className="text-[oklch(0.22_0.012_248)] text-sm leading-relaxed">
            {narrative || scenario.situation}
          </p>
        )}
      </div>

      {/* Choices */}
      <div className="flex flex-col gap-3">
        <p className="font-data text-[9px] text-[oklch(0.45_0.012_240)] tracking-[0.28em] uppercase">
          Your decision:
        </p>
        {scenario.choices.map((choice) => {
          const cfg = RISK_CONFIG[choice.risk]
          return (
            <button
              key={choice.id}
              onClick={() => !disabled && onChoose(choice)}
              disabled={disabled}
              className={`group w-full text-left border rounded-lg p-4 transition-all duration-200 bg-white ${cfg.borderClass} ${disabled ? 'opacity-50 cursor-not-allowed' : `cursor-pointer ${cfg.hoverClass}`
                }`}
            >
              <span className={`inline-flex items-center gap-1 text-[9px] font-data font-medium tracking-[0.18em] uppercase px-2 py-0.5 rounded mb-2.5 ${cfg.badgeClass}`}>
                {cfg.icon}
                {cfg.label}
              </span>
              <p className="font-sans font-semibold text-[oklch(0.10_0.015_250)] text-sm leading-snug tracking-tight mb-1.5">
                {choice.label}
              </p>
              <p className="text-[oklch(0.38_0.010_245)] text-xs leading-relaxed">
                {choice.description}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}