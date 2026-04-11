'use client'

import { TICKER_ITEMS } from '@/lib/game-data'

interface GameHudProps {
  round: number
  totalRounds: number
  balance: number
  balanceDelta: number | null
  characterName: string
  characterJob: string
}

export default function GameHud({ round, totalRounds, balance, balanceDelta, characterName, characterJob }: GameHudProps) {
  return (
    <div className="sticky top-0 z-50 bg-[oklch(0.11_0.015_250)] night-grain border-b border-[oklch(0.55_0.18_48)/40] shadow-[0_2px_12px_oklch(0_0_0/0.35)]">
      {/* Ticker */}
      <div className="overflow-hidden h-6 bg-[oklch(0.08_0.012_250)] border-b border-[oklch(0.20_0.015_248)]">
        <div className="flex gap-0 animate-ticker whitespace-nowrap h-full items-center">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="font-data text-[10px] text-[oklch(0.74_0.16_70)] px-6 tracking-[0.22em] uppercase">
              {item}
              <span className="mx-4 text-[oklch(0.28_0.012_248)]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* HUD row */}
      <div className="flex items-center justify-between px-4 py-2.5 gap-4">
        <div className="flex flex-col min-w-0">
          <span className="font-sans font-semibold text-white text-sm leading-none tracking-tight truncate">
            {characterName}
          </span>
          <span className="font-data text-[10px] text-[oklch(0.50_0.025_240)] tracking-[0.18em] uppercase mt-0.5">
            {characterJob}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {Array.from({ length: totalRounds }).map((_, i) => {
            const status = i < round - 1 ? 'done' : i === round - 1 ? 'active' : 'upcoming'
            return (
              <div
                key={i}
                className={`rounded-full transition-all duration-500 ${status === 'done'
                    ? 'w-2 h-2 bg-[oklch(0.55_0.18_48)]'
                    : status === 'active'
                      ? 'w-3 h-3 bg-[oklch(0.74_0.16_70)] ring-2 ring-[oklch(0.74_0.16_70)/35]'
                      : 'w-2 h-2 bg-[oklch(0.25_0.012_248)]'
                  }`}
              />
            )
          })}
        </div>

        <div className="flex flex-col items-end flex-shrink-0">
          <span className="font-data text-white text-lg font-medium leading-none tabular-nums">
            ${balance.toLocaleString('en-US')}
          </span>
          {balanceDelta !== null && balanceDelta !== 0 && (
            <span className={`font-data text-[11px] font-medium mt-0.5 ${balanceDelta > 0 ? 'text-[oklch(0.60_0.14_150)]' : 'text-[oklch(0.65_0.18_25)]'}`}>
              {balanceDelta > 0 ? '+' : ''}${balanceDelta.toLocaleString('en-US')}
            </span>
          )}
        </div>

        <div className="flex-shrink-0 font-data text-[10px] text-[oklch(0.40_0.012_240)] tracking-[0.18em] uppercase">
          Rd {round}/{totalRounds}
        </div>
      </div>
    </div>
  )
}