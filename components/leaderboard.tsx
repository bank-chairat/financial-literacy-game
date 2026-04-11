'use client'

import { Character, formatBalance } from '@/lib/game-data'

interface LeaderboardEntry {
  characterId: string
  balance: number
}

interface LeaderboardProps {
  entries: LeaderboardEntry[]
  characters: Character[]
  playerCharacterId: string
  startingBalance: number
}

const AVATAR_COLORS: Record<string, string> = {
  sky: '#bae6fd',
  yellow: '#fef08a',
  purple: '#e9d5ff',
  orange: '#fed7aa',
  green: '#bbf7d0',
}

export default function Leaderboard({ entries, characters, playerCharacterId, startingBalance }: LeaderboardProps) {
  const sorted = [...entries].sort((a, b) => b.balance - a.balance)
  const max = sorted[0]?.balance || startingBalance

  return (
    <div className="border border-[oklch(0.84_0.008_240)] rounded-lg bg-white p-4">
      <p className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-4">
        Current standings
      </p>
      <div className="flex flex-col gap-3">
        {sorted.map((entry, rank) => {
          const char = characters.find((c) => c.id === entry.characterId)
          if (!char) return null
          const isPlayer = entry.characterId === playerCharacterId
          const barWidth = Math.max(8, (entry.balance / max) * 100)
          const delta = entry.balance - startingBalance
          const isGain = delta >= 0

          return (
            <div
              key={entry.characterId}
              className={`rounded-lg px-3 py-2.5 transition-colors ${isPlayer
                  ? 'bg-[oklch(0.55_0.18_48)/6] border border-[oklch(0.55_0.18_48)/30]'
                  : 'bg-[oklch(0.97_0.004_240)] border border-transparent'
                }`}
            >
              <div className="flex items-center gap-2.5 mb-2">
                {/* Rank */}
                <span className="font-data text-[10px] text-[oklch(0.55_0.010_240)] w-3 text-right flex-shrink-0">
                  {rank + 1}
                </span>
                {/* Avatar */}
                <div
                  className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center font-sans font-bold text-[10px] text-[oklch(0.10_0.015_250)] border border-black/10"
                  style={{ backgroundColor: AVATAR_COLORS[char.avatarColor] ?? '#e2e8f0' }}
                >
                  {char.name.charAt(0)}
                </div>
                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className={`font-sans text-[12px] font-medium truncate ${isPlayer ? 'text-[oklch(0.48_0.16_48)]' : 'text-[oklch(0.18_0.015_250)]'
                    }`}>
                    {char.name}{isPlayer ? ' (you)' : ''}
                  </p>
                </div>
                {/* Balance */}
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className="font-data text-[12px] text-[oklch(0.10_0.015_250)] tabular-nums font-medium">
                    {formatBalance(entry.balance)}
                  </span>
                  <span className={`font-data text-[10px] tabular-nums ${isGain ? 'text-[oklch(0.38_0.10_152)]' : 'text-[oklch(0.52_0.20_22)]'
                    }`}>
                    {isGain ? '+' : ''}{formatBalance(delta)}
                  </span>
                </div>
              </div>
              {/* Bar */}
              <div className="ml-[3.25rem] h-1 bg-[oklch(0.90_0.005_240)] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${isPlayer
                      ? isGain ? 'bg-[oklch(0.55_0.18_48)]' : 'bg-[oklch(0.52_0.20_22)]'
                      : 'bg-[oklch(0.70_0.008_240)]'
                    }`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}