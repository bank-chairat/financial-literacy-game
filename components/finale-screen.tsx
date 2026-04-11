'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import { Character, PlayerDecision, formatBalance } from '@/lib/game-data'
import { runMonteCarlo, MonteCarloResult } from '@/lib/monte-carlo'
import PhillySkyline from '@/components/philly-skyline'
import { RotateCcw, ChevronDown, ChevronUp, Trophy, Medal, TrendingUp } from 'lucide-react'

interface FinaleScreenProps {
  playerCharacter: Character
  finalBalance: number
  startingBalance: number
  rank: number
  totalPlayers: number
  allBalances: { characterId: string; balance: number }[]
  allCharacters: Character[]
  decisions: PlayerDecision[]
  onRestart: () => void
}

const AVATAR_COLORS: Record<string, string> = {
  sky: '#bae6fd', yellow: '#fef08a', purple: '#e9d5ff',
  orange: '#fed7aa', green: '#bbf7d0',
}
const RANK_MEDALS = ['gold', 'silver', 'bronze', '', ''] as const
const MEDAL_COLORS: Record<string, string> = { gold: '#f5c842', silver: '#c0c0c0', bronze: '#cd7f32' }

function stripMarkdown(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/^#+\s*/gm, '').trim()
}

export default function FinaleScreen({
  playerCharacter, finalBalance, startingBalance, rank, totalPlayers,
  allBalances, allCharacters, decisions, onRestart,
}: FinaleScreenProps) {
  const [retrospective, setRetrospective] = useState('')
  const [isLoadingRetro, setIsLoadingRetro] = useState(true)
  const [decisionLogOpen, setDecisionLogOpen] = useState(false)
  const retroRef = useRef('')

  const netChange = finalBalance - startingBalance
  const isWinner = rank === 1
  const medal = RANK_MEDALS[rank - 1]

  // ── Monte Carlo projection ────────────────────────────────────────────────
  const mc: MonteCarloResult = useMemo(() => runMonteCarlo({
    startingBalance,
    finalGameBalance: finalBalance,
    decisions: decisions.map((d) => ({
      risk: d.risk ?? 'moderate',
      multiplier: d.multiplier ?? 1.0,
      concept: d.concept ?? '',
    })),
  }), [finalBalance, startingBalance, decisions])

  useEffect(() => {
    async function fetchRetrospective() {
      try {
        const res = await fetch('/api/game/retrospective', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            character: playerCharacter, decisions, finalBalance, startingBalance,
            rank, totalPlayers,
            monteCarlo: {
              medianBalance: mc.medianBalance,
              p10Balance: mc.p10Balance,
              p90Balance: mc.p90Balance,
              riskProfile: mc.riskProfile,
              probPositive: mc.probPositive,
            },
          }),
        })
        if (!res.ok || !res.body) { setIsLoadingRetro(false); return }
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        setIsLoadingRetro(false)
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          retroRef.current += decoder.decode(value, { stream: true })
          setRetrospective(retroRef.current)
        }
      } catch { setIsLoadingRetro(false) }
    }
    fetchRetrospective()
  }, [])

  const sorted = [...allBalances].sort((a, b) => b.balance - a.balance)
  const max = sorted[0]?.balance ?? startingBalance

  return (
    <div className="min-h-screen bg-[oklch(0.97_0.004_240)]">
      {/* Header */}
      <div className="bg-[oklch(0.11_0.015_250)] night-grain px-6 py-6">
        <div className="max-w-5xl mx-auto">
          <p className="font-data text-[10px] tracking-[0.4em] uppercase text-[oklch(0.55_0.18_48)] mb-2">
            Broad Street Decisions · 10 years later
          </p>
          <h1 className="font-sans font-bold text-white text-3xl md:text-4xl leading-tight tracking-tight">
            {isWinner ? 'You built the skyline.' : rank <= 2 ? 'A strong finish on Broad Street.' : 'The city still stands.'}
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Skyline */}
        <div className="rounded-lg overflow-hidden border border-[oklch(0.84_0.008_240)] h-44">
          <PhillySkyline balance={finalBalance} animated className="w-full h-full" />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Final balance', value: formatBalance(finalBalance), color: '' },
            { label: 'Net change', value: `${netChange >= 0 ? '+' : ''}${formatBalance(netChange)}`, color: netChange >= 0 ? 'text-[oklch(0.38_0.10_152)]' : 'text-[oklch(0.52_0.20_22)]' },
            { label: 'City ranking', value: `#${rank} of ${totalPlayers}`, color: '' },
            { label: 'Risk profile', value: mc.riskProfile, color: 'capitalize' },
          ].map((stat) => (
            <div key={stat.label} className="border border-[oklch(0.84_0.008_240)] rounded-lg bg-white p-4">
              <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-1">{stat.label}</p>
              <p className={`font-data text-lg font-bold tabular-nums text-[oklch(0.10_0.015_250)] ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* ── Monte Carlo Projection ── */}
        <div className="border border-[oklch(0.84_0.008_240)] rounded-lg bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[oklch(0.84_0.008_240)] flex items-center gap-2">
            <TrendingUp size={14} className="text-[oklch(0.55_0.18_48)]" />
            <p className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.45_0.012_240)]">
              10-year Monte Carlo projection · 1,000 simulations
            </p>
          </div>

          <div className="p-5 flex flex-col gap-5">
            {/* Projection bands */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'Pessimistic (P10)', value: mc.p10Balance, color: 'text-[oklch(0.52_0.20_22)]', bg: 'bg-[oklch(0.52_0.20_22)/8]' },
                { label: 'Median (P50)', value: mc.medianBalance, color: 'text-[oklch(0.10_0.015_250)]', bg: 'bg-[oklch(0.55_0.18_48)/8]' },
                { label: 'Optimistic (P90)', value: mc.p90Balance, color: 'text-[oklch(0.38_0.10_152)]', bg: 'bg-[oklch(0.38_0.10_152)/8]' },
              ].map((band) => (
                <div key={band.label} className={`rounded-lg p-3 ${band.bg}`}>
                  <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-1">{band.label}</p>
                  <p className={`font-data text-xl font-bold tabular-nums ${band.color}`}>{formatBalance(band.value)}</p>
                </div>
              ))}
            </div>

            {/* Median path sparkline */}
            <div>
              <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-2">Median wealth path · 2025–2035</p>
              <div className="relative h-16">
                <svg viewBox="0 0 440 64" className="w-full h-full" preserveAspectRatio="none">
                  {(() => {
                    const vals = mc.medianPath
                    const minV = Math.min(...vals)
                    const maxV = Math.max(...vals)
                    const range = maxV - minV || 1
                    const pts = vals.map((v, i) => {
                      const x = (i / (vals.length - 1)) * 440
                      const y = 64 - ((v - minV) / range) * 56 - 4
                      return `${x},${y}`
                    }).join(' ')
                    const fillPts = `0,60 ${pts} 440,60`
                    return (
                      <>
                        <polygon points={fillPts} fill="oklch(0.55 0.18 48 / 0.08)" />
                        <polyline points={pts} fill="none" stroke="oklch(0.55 0.18 48)" strokeWidth="1.5" strokeLinejoin="round" />
                        {vals.map((v, i) => (
                          <circle key={i} cx={(i / (vals.length - 1)) * 440} cy={64 - ((v - minV) / range) * 56 - 4} r="2.5" fill="oklch(0.55 0.18 48)" />
                        ))}
                      </>
                    )
                  })()}
                </svg>
                <div className="absolute bottom-0 left-0 right-0 flex justify-between">
                  {mc.medianPath.map((_, i) => (
                    <span key={i} className="font-data text-[8px] text-[oklch(0.55_0.010_240)]">{2025 + i}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Model params */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-[oklch(0.90_0.005_240)]">
              {[
                { label: 'Equity allocation', value: `${mc.equityAllocation}%` },
                { label: 'Expected return', value: `${mc.expectedAnnualReturn}%/yr` },
                { label: 'Portfolio σ', value: `${mc.portfolioVolatility}%` },
                { label: 'Prob. of gain', value: `${mc.probPositive}%` },
              ].map((p) => (
                <div key={p.label}>
                  <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)]">{p.label}</p>
                  <p className="font-data text-sm font-medium text-[oklch(0.10_0.015_250)] mt-0.5">{p.value}</p>
                </div>
              ))}
            </div>

            <p className="font-data text-[9px] text-[oklch(0.55_0.010_240)] leading-relaxed">
              Based on {mc.riskProfile} portfolio allocation ({mc.equityAllocation}% equity / {100 - mc.equityAllocation}% bonds).
              Market returns modeled as N({mc.expectedAnnualReturn}%, {mc.portfolioVolatility}%) per year with 8% idiosyncratic income/expense volatility.
              Real-world anchors: Vanguard 2024 equity outlook, BLS CPI 5-yr avg. 1,000 independent simulation paths.
            </p>
          </div>
        </div>

        {/* Final standings */}
        <div>
          <p className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-3">Final standings</p>
          <div className="flex flex-col gap-2">
            {sorted.map((entry, i) => {
              const char = allCharacters.find((c) => c.id === entry.characterId)
              if (!char) return null
              const isPlayer = entry.characterId === playerCharacter.id
              const m = RANK_MEDALS[i]
              const barW = Math.max(6, (entry.balance / max) * 100)
              const delta = entry.balance - startingBalance
              return (
                <div key={entry.characterId} className={`flex items-center gap-3 p-3 rounded-lg border ${isPlayer ? 'border-[oklch(0.55_0.18_48)/30] bg-[oklch(0.55_0.18_48)/6]' : 'border-[oklch(0.84_0.008_240)] bg-white'
                  }`}>
                  <div className="w-5 flex-shrink-0 flex items-center justify-center">
                    {m ? <span style={{ color: MEDAL_COLORS[m] }}>{i === 0 ? <Trophy size={14} /> : <Medal size={14} />}</span>
                      : <span className="font-data text-[10px] text-[oklch(0.45_0.012_240)]">{i + 1}</span>}
                  </div>
                  <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center font-sans font-bold text-[11px] text-[oklch(0.10_0.015_250)] border border-black/10"
                    style={{ backgroundColor: AVATAR_COLORS[char.avatarColor] ?? '#e2e8f0' }}>
                    {char.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <p className="font-sans text-sm font-medium text-[oklch(0.10_0.015_250)] truncate">
                        {char.name}{isPlayer && <span className="font-data font-normal text-[10px] text-[oklch(0.55_0.18_48)] ml-1">(you)</span>}
                      </p>
                      <div className="flex items-baseline gap-1.5 flex-shrink-0">
                        <span className="font-data text-sm font-bold tabular-nums text-[oklch(0.10_0.015_250)]">{formatBalance(entry.balance)}</span>
                        <span className={`font-data text-[10px] tabular-nums ${delta >= 0 ? 'text-[oklch(0.38_0.10_152)]' : 'text-[oklch(0.52_0.20_22)]'}`}>
                          {delta >= 0 ? '+' : ''}{formatBalance(delta)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-[oklch(0.90_0.005_240)] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ${isPlayer ? 'bg-[oklch(0.55_0.18_48)]' : 'bg-[oklch(0.70_0.008_240)]'}`}
                        style={{ width: `${barW}%` }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* AI Retrospective */}
        <div className="border border-[oklch(0.84_0.008_240)] rounded-lg bg-white p-5">
          <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-3">Your story</p>
          {isLoadingRetro ? (
            <div className="flex flex-col gap-2">{[88, 65].map((w, i) => (
              <div key={i} className="h-3 rounded bg-[oklch(0.92_0.005_240)] animate-pulse" style={{ width: `${w}%` }} />
            ))}</div>
          ) : (
            <p className="text-[oklch(0.22_0.012_248)] text-sm leading-relaxed">
              {stripMarkdown(retrospective) || 'Your story is being written across Philadelphia...'}
            </p>
          )}
        </div>

        {/* Decision log */}
        <div className="border border-[oklch(0.84_0.008_240)] rounded-lg overflow-hidden">
          <button onClick={() => setDecisionLogOpen((o) => !o)}
            className="w-full flex items-center justify-between p-4 bg-white hover:bg-[oklch(0.97_0.004_240)] transition-colors">
            <p className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.45_0.012_240)]">Decision log ({decisions.length} rounds)</p>
            {decisionLogOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {decisionLogOpen && (
            <div className="border-t border-[oklch(0.84_0.008_240)] divide-y divide-[oklch(0.90_0.005_240)]">
              {decisions.map((d, i) => {
                const delta = d.balanceAfter - d.balanceBefore
                return (
                  <div key={i} className="px-4 py-3 bg-white flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.55_0.18_48)] mb-0.5">Rd {d.round}</p>
                      <p className="font-sans text-sm font-medium text-[oklch(0.10_0.015_250)] leading-snug">{d.choiceLabel}</p>
                      <p className="text-[oklch(0.42_0.012_240)] text-xs mt-0.5">{d.lesson}</p>
                    </div>
                    <span className={`font-data text-sm tabular-nums font-medium flex-shrink-0 ${delta >= 0 ? 'text-[oklch(0.38_0.10_152)]' : 'text-[oklch(0.52_0.20_22)]'}`}>
                      {delta >= 0 ? '+' : ''}{formatBalance(delta)}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Restart */}
        <button onClick={onRestart}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-lg font-sans font-semibold text-sm bg-[oklch(0.11_0.015_250)] text-white hover:bg-[oklch(0.18_0.015_250)] active:scale-[0.98] transition-all">
          <RotateCcw size={14} />
          Play again
        </button>

      </div>
    </div>
  )
}