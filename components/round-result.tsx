'use client'

import { Choice, Character, NpcDecision, formatBalance } from '@/lib/game-data'
import { TrendingUp, TrendingDown, Minus, BookOpen, ChevronRight } from 'lucide-react'

interface RoundResultProps {
  playerChoice: Choice
  playerBalanceBefore: number
  playerBalanceAfter: number
  npcDecisions: NpcDecision[]
  characters: Character[]
  playerCharacter: Character
  insight: string
  isLoadingInsight: boolean
  onNext: () => void
  isLastRound: boolean
}

const AVATAR_COLORS: Record<string, string> = {
  sky: '#bae6fd',
  yellow: '#fef08a',
  purple: '#e9d5ff',
  orange: '#fed7aa',
  green: '#bbf7d0',
}

// Strip markdown bold/italic/headers so raw AI text renders cleanly
function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/^Financial Psychology Insight:\s*/i, '')
    .trim()
}

export default function RoundResult({
  playerChoice,
  playerBalanceBefore,
  playerBalanceAfter,
  npcDecisions,
  characters,
  playerCharacter,
  insight,
  isLoadingInsight,
  onNext,
  isLastRound,
}: RoundResultProps) {
  const delta = playerBalanceAfter - playerBalanceBefore
  const isGain = delta > 0
  const isFlat = delta === 0

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      {/* Player outcome */}
      <div className={`rounded-lg border p-4 ${isGain
          ? 'border-[oklch(0.38_0.10_152)/40] bg-[oklch(0.38_0.10_152)/6]'
          : isFlat
            ? 'border-[oklch(0.84_0.008_240)] bg-[oklch(0.94_0.005_240)]'
            : 'border-[oklch(0.52_0.20_22)/40] bg-[oklch(0.52_0.20_22)/6]'
        }`}>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <p className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-1">
              You chose
            </p>
            <p className="font-sans font-semibold text-[oklch(0.10_0.015_250)] text-base leading-snug tracking-tight">
              {playerChoice.label}
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isGain ? (
              <TrendingUp size={18} className="text-[oklch(0.38_0.10_152)]" />
            ) : isFlat ? (
              <Minus size={18} className="text-[oklch(0.45_0.012_240)]" />
            ) : (
              <TrendingDown size={18} className="text-[oklch(0.52_0.20_22)]" />
            )}
            <span className={`font-data font-medium text-lg tabular-nums ${isGain ? 'text-[oklch(0.38_0.10_152)]' : isFlat ? 'text-[oklch(0.45_0.012_240)]' : 'text-[oklch(0.52_0.20_22)]'
              }`}>
              {isGain ? '+' : ''}{formatBalance(delta)}
            </span>
          </div>
        </div>
        <p className="text-[oklch(0.25_0.012_248)] text-sm leading-relaxed">
          {playerChoice.outcome}
        </p>
      </div>

      {/* Key lesson */}
      <div className="flex gap-3 bg-[oklch(0.55_0.18_48)/8] border border-[oklch(0.55_0.18_48)/25] rounded-lg p-4">
        <BookOpen size={15} className="text-[oklch(0.55_0.18_48)] flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.55_0.18_48)] mb-1">
            Lesson
          </p>
          <p className="text-[oklch(0.18_0.015_250)] text-sm leading-relaxed">
            {playerChoice.lesson}
          </p>
        </div>
      </div>

      {/* AI Insight */}
      <div className="border border-[oklch(0.84_0.008_240)] rounded-lg p-4 bg-white">
        <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-2">
          Psychology
        </p>
        {isLoadingInsight ? (
          <div className="flex flex-col gap-2">
            {[85, 60].map((w, i) => (
              <div key={i} className="h-3 rounded bg-[oklch(0.92_0.005_240)] animate-pulse" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : (
          <p className="text-[oklch(0.22_0.012_248)] text-sm leading-relaxed">
            {stripMarkdown(insight)}
          </p>
        )}
      </div>

      {/* NPC decisions */}
      <div>
        <p className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-3">
          What the others did
        </p>
        <div className="flex flex-col gap-0">
          {npcDecisions.map((npc) => {
            const char = characters.find((c) => c.id === npc.characterId)
            if (!char) return null
            const npcDelta = npc.balanceAfter - npc.balanceBefore
            const npcGain = npcDelta > 0
            return (
              <div
                key={npc.characterId}
                className="flex items-center justify-between gap-3 py-2.5 border-b border-[oklch(0.90_0.005_240)] last:border-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center font-sans font-bold text-[10px] text-[oklch(0.10_0.015_250)] border border-black/10"
                    style={{ backgroundColor: AVATAR_COLORS[char.avatarColor] ?? '#e2e8f0' }}
                  >
                    {char.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-sans text-[12px] text-[oklch(0.18_0.015_250)] font-medium truncate">
                      {char.name}
                    </p>
                    <p className="font-data text-[9px] text-[oklch(0.45_0.012_240)] truncate">
                      {npc.choiceLabel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className={`font-data text-xs tabular-nums font-medium ${npcGain ? 'text-[oklch(0.38_0.10_152)]' : npcDelta === 0 ? 'text-[oklch(0.45_0.012_240)]' : 'text-[oklch(0.52_0.20_22)]'
                    }`}>
                    {npcGain ? '+' : ''}{formatBalance(npcDelta)}
                  </span>
                  <span className="font-data text-[10px] text-[oklch(0.45_0.012_240)] tabular-nums">
                    → {formatBalance(npc.balanceAfter)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Next button */}
      <button
        onClick={onNext}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-lg font-sans font-semibold text-sm tracking-tight bg-[oklch(0.11_0.015_250)] text-white hover:bg-[oklch(0.18_0.015_250)] active:scale-[0.98] transition-all duration-150"
      >
        {isLastRound ? 'Fast-forward 10 years' : 'Next decision'}
        <ChevronRight size={16} />
      </button>
    </div>
  )
}