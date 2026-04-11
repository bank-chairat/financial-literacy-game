'use client'

import { useEffect, useRef } from 'react'
import { useGameEngine } from '@/hooks/use-game-engine'
import { CHARACTERS, getScenarioByRound } from '@/lib/game-data'
import PhillySkyline from '@/components/philly-skyline'
import GameHud from '@/components/game-hud'
import ScenarioCard from '@/components/scenario-card'
import RoundResult from '@/components/round-result'
import Leaderboard from '@/components/leaderboard'
import CharacterSelect from '@/components/character-select'
import FinaleScreen from '@/components/finale-screen'
import FastForwardScreen from '@/components/fast-forward-screen'
import CharacterCreate from '@/components/character-create'

import { useState } from 'react'
export default function GamePage() {
  const { state, selectCharacter, makeChoice, nextRound, goToFinale, restart, totalRounds } =
    useGameEngine()

  const {
    phase,
    playerCharacter,
    playerBalance,
    npcBalances,
    currentRound,
    rounds,
    currentNarrative,
    currentInsight,
    pendingNpcDecisions,
  } = state

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase, currentRound])

  // At the top of GamePage, add a local state for the create phase:
  const [showCreate, setShowCreate] = useState(false)

  // Replace the existing `if (phase === 'select')` block:
  if (phase === 'select') {
    if (showCreate) {
      return (
        <CharacterCreate
          onComplete={(char) => { setShowCreate(false); selectCharacter(char) }}
          onBack={() => setShowCreate(false)}
        />
      )
    }
    return (
      <CharacterSelect
        characters={CHARACTERS}
        onSelect={selectCharacter}
        onCreateOwn={() => setShowCreate(true)}
      />
    )
  }
  if (phase === 'finale' && playerCharacter) {
    const allFinal = [
      { characterId: playerCharacter.id, balance: playerBalance },
      ...CHARACTERS.filter((c) => c.id !== playerCharacter.id).map((c) => ({
        characterId: c.id,
        balance: npcBalances[c.id] ?? c.startingBalance,
      })),
    ].sort((a, b) => b.balance - a.balance)

    const rank = allFinal.findIndex((e) => e.characterId === playerCharacter.id) + 1

    return (
      <FinaleScreen
        playerCharacter={playerCharacter}
        finalBalance={playerBalance}
        startingBalance={250}
        rank={rank}
        totalPlayers={CHARACTERS.length}
        allBalances={allFinal}
        allCharacters={CHARACTERS}
        decisions={rounds
          .filter((r) => r.playerDecision !== null)
          .map((r) => r.playerDecision!)}
        onRestart={restart}
      />
    )
  }

  if (phase === 'fastforward') {
    return <FastForwardScreen onComplete={goToFinale} playerBalance={playerBalance} />
  }


  if (!playerCharacter) return null

  const scenario = getScenarioByRound(currentRound)
  const lastRound = rounds[rounds.length - 1]

  const leaderboardEntries = [
    { characterId: playerCharacter.id, balance: playerBalance },
    ...CHARACTERS.filter((c) => c.id !== playerCharacter.id).map((c) => ({
      characterId: c.id,
      balance: npcBalances[c.id] ?? c.startingBalance,
    })),
  ]

  const balanceDelta =
    lastRound?.playerDecision
      ? lastRound.playerDecision.balanceAfter - lastRound.playerDecision.balanceBefore
      : null

  const isResult = phase === 'result'
  const isDeciding = phase === 'deciding' || phase === 'narrating'
  const isNpcThinking = phase === 'npc-thinking'

  return (
    <div className="min-h-screen bg-[oklch(0.97_0.004_240)] flex flex-col">
      <GameHud
        round={currentRound}
        totalRounds={totalRounds}
        balance={playerBalance}
        balanceDelta={isResult ? balanceDelta : null}
        characterName={playerCharacter.name}
        characterJob={playerCharacter.job}
      />

      <div className="flex flex-col lg:flex-row flex-1 min-h-0">
        {/* LEFT: Skyline panel — keep a light warm tint to distinguish from right */}
        <div className="lg:w-[45%] lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] flex flex-col bg-[#c8c2b6] border-b lg:border-b-0 lg:border-r border-[oklch(0.84_0.008_240)]">
          <div className="flex-1 flex items-stretch p-0 overflow-hidden">
            <PhillySkyline balance={playerBalance} className="w-full h-full" animated />
          </div>

          {/* City stats */}
          <div className="p-4 pt-2 border-t border-[oklch(0.84_0.008_240)] bg-white">
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-0.5">Balance</p>
                <p className="font-data text-sm font-medium text-[oklch(0.10_0.015_250)] tabular-nums">
                  ${playerBalance.toLocaleString()}
                </p>
              </div>
              <div className="text-center border-x border-[oklch(0.84_0.008_240)]">
                <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-0.5">Round</p>
                <p className="font-data text-sm font-medium text-[oklch(0.10_0.015_250)]">
                  {currentRound} / {totalRounds}
                </p>
              </div>
              <div className="text-center">
                <p className="font-data text-[9px] tracking-widest uppercase text-[oklch(0.45_0.012_240)] mb-0.5">Net</p>
                <p className={`font-data text-sm font-medium tabular-nums ${playerBalance - 250 >= 0 ? 'text-[oklch(0.38_0.10_152)]' : 'text-[oklch(0.52_0.20_22)]'
                  }`}>
                  {playerBalance - 250 >= 0 ? '+' : ''}${(playerBalance - 250).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Game panel — pure white */}
        <div
          ref={scrollRef}
          className="lg:w-[55%] overflow-y-auto bg-white"
        >
          <div className="flex flex-col gap-6 p-5 pb-8">
            {/* NPC thinking */}
            {isNpcThinking && (
              <div className="flex items-center gap-2 py-2 px-3 bg-[oklch(0.55_0.18_48)/8] border border-[oklch(0.55_0.18_48)/25] rounded-lg">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-[oklch(0.55_0.18_48)] animate-pulse"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
                <span className="font-data text-[10px] tracking-widest uppercase text-[oklch(0.55_0.18_48)]">
                  Calculating outcomes across the city...
                </span>
              </div>
            )}

            {(isDeciding || isNpcThinking) && scenario && (
              <ScenarioCard
                scenario={scenario}
                narrative={currentNarrative}
                isLoadingNarrative={phase === 'narrating'}
                onChoose={makeChoice}
                disabled={isNpcThinking}
              />
            )}

            {isResult && lastRound?.playerDecision && scenario && (
              <RoundResult
                playerChoice={scenario.choices.find((c) => c.id === lastRound.playerDecision!.choiceId)!}
                playerBalanceBefore={lastRound.playerDecision.balanceBefore}
                playerBalanceAfter={lastRound.playerDecision.balanceAfter}
                npcDecisions={pendingNpcDecisions}
                characters={CHARACTERS.filter((c) => c.id !== playerCharacter.id)}
                playerCharacter={playerCharacter}
                insight={currentInsight}
                isLoadingInsight={!currentInsight}
                onNext={nextRound}
                isLastRound={currentRound === totalRounds}
              />
            )}

            {rounds.length > 0 && (
              <Leaderboard
                entries={leaderboardEntries}
                characters={CHARACTERS}
                playerCharacterId={playerCharacter.id}
                startingBalance={250}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}