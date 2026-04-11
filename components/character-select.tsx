'use client'

import { Character } from '@/lib/game-data'

interface CharacterSelectProps {
  characters: Character[]
  onSelect: (character: Character) => void
}

const AVATAR_COLORS: Record<string, string> = {
  sky: '#bae6fd',
  yellow: '#fef08a',
  purple: '#e9d5ff',
  orange: '#fed7aa',
  green: '#bbf7d0',
}

const RISK_LABEL: Record<string, string> = {
  sky: 'Conservative',
  yellow: 'Balanced',
  purple: 'Aggressive',
  orange: 'Cautious',
  green: 'Disciplined',
}

// Add onCreateOwn to the props interface:
interface CharacterSelectProps {
  characters: Character[]
  onSelect: (character: Character) => void
  onCreateOwn: () => void          // ← add this
}

// In the function signature:

export default function CharacterSelect({ characters, onSelect, onCreateOwn }: CharacterSelectProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[oklch(0.97_0.004_240)]">
      {/* Header */}
      <div className="bg-[oklch(0.11_0.015_250)] night-grain border-b border-[oklch(0.55_0.18_48)/50] px-6 py-5">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            {/* Logo Mark */}
            <div className="w-7 h-7 rounded-md bg-[oklch(0.55_0.18_48)] flex items-center justify-center text-white font-bold text-xs shadow-sm">
              BF
            </div>

            {/* Brand Name */}
            <span className="font-data text-[11px] tracking-[0.35em] uppercase text-[oklch(0.55_0.18_48)]">
              BrotherlyFunds AI
            </span>
          </div>
          <h1 className="font-sans font-bold text-white text-3xl md:text-4xl leading-tight tracking-tight">
            Who are you in Philadelphia?
          </h1>
        </div>
      </div>

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <p className="text-[oklch(0.35_0.012_248)] text-base leading-relaxed mb-2 max-w-prose">
          Five Philadelphians. One starting balance of{' '}
          <span className="font-data font-medium text-[oklch(0.10_0.015_250)]">$250</span>. Ten decisions
          that reshape their lives — and the city skyline. Pick your character to begin.
        </p>
        <p className="font-data text-[10px] text-[oklch(0.55_0.18_48)] tracking-widest uppercase mb-10">
          The other four will be steered by AI
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {characters.slice(0, 5).map(char => (
            <button
              key={char.id}
              onClick={() => onSelect(char)}
              className="group relative text-left border border-[oklch(0.84_0.008_240)] rounded-lg bg-white p-5 hover:border-[oklch(0.55_0.18_48)] hover:shadow-[0_2px_16px_oklch(0.55_0.18_48/0.10)] transition-all duration-200 active:scale-[0.98]"
            >
              {/* Avatar */}
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center font-sans font-bold text-lg text-[oklch(0.10_0.015_250)] mb-4 border border-black/10"
                style={{ backgroundColor: AVATAR_COLORS[char.avatarColor] ?? '#e2e8f0' }}
              >
                {char.name.charAt(0)}
              </div>

              {/* Risk pill */}
              <div className="absolute top-4 right-4">
                <span className="font-data text-[9px] tracking-[0.2em] uppercase px-2 py-0.5 rounded bg-[oklch(0.94_0.005_240)] text-[oklch(0.42_0.012_240)] border border-[oklch(0.84_0.008_240)]">
                  {RISK_LABEL[char.avatarColor] ?? 'Balanced'}
                </span>
              </div>

              {/* Name & job */}
              <h3 className="font-sans font-bold text-[oklch(0.10_0.015_250)] text-lg leading-tight tracking-tight mb-0.5">
                {char.name}
              </h3>
              <p className="font-data text-[10px] text-[oklch(0.55_0.18_48)] tracking-[0.2em] uppercase mb-1">
                {char.job}
              </p>
              <p className="font-data text-[10px] text-[oklch(0.45_0.012_240)] mb-3">
                {char.neighborhood} · Age {char.age}
              </p>

              <p className="text-[oklch(0.32_0.012_248)] text-xs leading-relaxed line-clamp-3">
                {char.bio}
              </p>

              {/* Risk bar */}
              <div className="mt-5 mb-1 flex gap-0.5 h-1.5 rounded overflow-hidden">
                <div className="bg-[oklch(0.38_0.10_152)]" style={{ width: `${char.riskWeights[0] * 100}%` }} />
                <div className="bg-[oklch(0.55_0.18_48)]" style={{ width: `${char.riskWeights[1] * 100}%` }} />
                <div className="bg-[oklch(0.52_0.20_22)]" style={{ width: `${char.riskWeights[2] * 100}%` }} />
              </div>
              <div className="flex justify-between">
                <span className="font-data text-[8px] text-[oklch(0.38_0.10_152)] uppercase tracking-wide">Safe</span>
                <span className="font-data text-[8px] text-[oklch(0.52_0.20_22)] uppercase tracking-wide">Aggressive</span>
              </div>

              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.55_0.18_48)]">
                  Play as →
                </span>
              </div>
            </button>
          ))}

          {/* Create your own — always the last card */}
          <button
            onClick={onCreateOwn}
            className="group relative text-left border border-dashed border-[oklch(0.74_0.008_240)] rounded-lg bg-transparent p-5 hover:border-[oklch(0.55_0.18_48)] hover:bg-white hover:shadow-[0_2px_16px_oklch(0.55_0.18_48/0.08)] transition-all duration-200 active:scale-[0.98] flex flex-col justify-center items-start min-h-[200px]"
          >
            <div className="w-11 h-11 rounded-full border-2 border-dashed border-[oklch(0.74_0.008_240)] group-hover:border-[oklch(0.55_0.18_48)] flex items-center justify-center mb-4 transition-colors">
              <span className="text-xl text-[oklch(0.74_0.008_240)] group-hover:text-[oklch(0.55_0.18_48)] transition-colors">+</span>
            </div>
            <h3 className="font-sans font-bold text-[oklch(0.42_0.012_240)] group-hover:text-[oklch(0.10_0.015_250)] text-lg leading-tight tracking-tight mb-0.5 transition-colors">
              Create your own
            </h3>
            <p className="font-data text-[10px] text-[oklch(0.55_0.18_48)] tracking-[0.2em] uppercase">
              Custom Philadelphian
            </p>
          </button>

        </div>

        <p className="font-data text-[10px] text-center text-[oklch(0.50_0.010_240)] mt-10 tracking-wide">
          All characters start with{' '}
          <span className="font-medium text-[oklch(0.15_0.015_250)]">$250</span>.
          The city skyline reflects your balance in real time.
        </p>
      </div>
    </div>
  )
}