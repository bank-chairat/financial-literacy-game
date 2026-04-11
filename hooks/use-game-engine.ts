'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import {
  Character,
  Choice,
  Scenario,
  SCENARIOS,
  CHARACTERS,
  NpcDecision,
  PlayerDecision,
  applyChoice,
  getScenarioByRound,
} from '@/lib/game-data'
import { buildInsight } from '@/lib/insight-fallbacks'

export type GamePhase =
  | 'select'        // character selection
  | 'narrating'     // AI generating narrative
  | 'deciding'      // player is choosing
  | 'npc-thinking'  // AI deciding for NPCs + generating insight
  | 'result'        // showing round result
  | 'fastforward'   // animated fast-forward between rounds 10 → finale
  | 'finale'        // finale screen

export interface RoundState {
  round: number
  narrative: string
  insight: string
  playerDecision: PlayerDecision | null
  npcDecisions: NpcDecision[]
}

export interface GameState {
  phase: GamePhase
  playerCharacter: Character | null
  playerBalance: number
  npcBalances: Record<string, number>
  currentRound: number
  rounds: RoundState[]
  currentNarrative: string
  currentInsight: string
  pendingPlayerChoice: Choice | null
  pendingNpcDecisions: NpcDecision[]
}

const TOTAL_ROUNDS = 6

function initialNpcBalances(npcs: Character[]): Record<string, number> {
  const map: Record<string, number> = {}
  npcs.forEach((c) => { map[c.id] = c.startingBalance })
  return map
}

function weightedRandomChoice(weights: [number, number, number]): 0 | 1 | 2 {
  const r = Math.random()
  if (r < weights[0]) return 0
  if (r < weights[0] + weights[1]) return 1
  return 2
}

const INITIAL_STATE: GameState = {
  phase: 'select',
  playerCharacter: null,
  playerBalance: 250,
  npcBalances: {},
  currentRound: 1,
  rounds: [],
  currentNarrative: '',
  currentInsight: '',
  pendingPlayerChoice: null,
  pendingNpcDecisions: [],
}

export function useGameEngine() {
  const [state, setState] = useState<GameState>(INITIAL_STATE)

  // Keep a stable ref to always-current state so async callbacks don't close over stale values
  const stateRef = useRef<GameState>(state)
  useEffect(() => { stateRef.current = state }, [state])

  const narrativeRef = useRef('')
  const insightRef = useRef('')

  // ─── FETCH NARRATIVE (streaming) ──────────────────────────────────────────
  const fetchNarrative = useCallback(
    async (character: Character, balance: number, round: number) => {
      const scenario = getScenarioByRound(round)
      if (!scenario) return

      narrativeRef.current = ''
      setState((s) => ({ ...s, phase: 'narrating', currentNarrative: '' }))

      try {
        const res = await fetch('/api/game/narrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ character, scenario, balance }),
        })

        if (!res.ok || !res.body) {
          setState((s) => ({ ...s, phase: 'deciding', currentNarrative: scenario.situation }))
          return
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        // Switch to deciding immediately so the player can see text streaming in
        setState((s) => ({ ...s, phase: 'deciding' }))

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          narrativeRef.current += decoder.decode(value, { stream: true })
          setState((s) => ({ ...s, currentNarrative: narrativeRef.current }))
        }

        // If stream produced nothing (AI gateway error mid-stream), use scenario situation
        if (!narrativeRef.current.trim()) {
          setState((s) => ({ ...s, currentNarrative: scenario.situation }))
        }
      } catch {
        setState((s) => ({
          ...s,
          phase: 'deciding',
          currentNarrative: scenario?.situation ?? '',
        }))
      }
    },
    []
  )

  // ─── FETCH INSIGHT (streaming) ────────────────────────────────────────────
  const fetchInsight = useCallback(
    async (
      character: Character,
      choice: Choice,
      scenario: Scenario,
      balance: number,
      round: number
    ) => {
      insightRef.current = ''
      setState((s) => ({ ...s, currentInsight: '' }))

      // Deterministic fallback — unique per scenario × choice combination
      function localFallback(): string {
        return buildInsight(scenario.id, choice.id, {
          characterName: character.name,
          job: character.job,
          balance,
        })
      }

      try {
        const res = await fetch('/api/game/insight', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ character, choice, scenario, balance }),
        })
        if (!res.ok || !res.body) {
          const fb = localFallback()
          insightRef.current = fb
          setState((s) => ({ ...s, currentInsight: fb, rounds: s.rounds.map((r) => r.round === round ? { ...r, insight: fb } : r) }))
          return
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          insightRef.current += decoder.decode(value, { stream: true })
          setState((s) => ({ ...s, currentInsight: insightRef.current }))
        }

        // If the stream ended with no content (AI gateway error mid-stream), use fallback
        if (!insightRef.current.trim()) {
          insightRef.current = localFallback()
        }

        // Patch the insight into the completed round record
        const finalInsight = insightRef.current
        setState((s) => ({
          ...s,
          currentInsight: finalInsight,
          rounds: s.rounds.map((r) =>
            r.round === round ? { ...r, insight: finalInsight } : r
          ),
        }))
      } catch {
        const fb = localFallback()
        insightRef.current = fb
        setState((s) => ({ ...s, currentInsight: fb, rounds: s.rounds.map((r) => r.round === round ? { ...r, insight: fb } : r) }))
      }
    },
    []
  )

  // ─── SELECT CHARACTER ──────────────────────────────────────────────────────
  const selectCharacter = useCallback(async (character: Character) => {
    const npcs = CHARACTERS.filter((c) => c.id !== character.id)
    const npcBalances = initialNpcBalances(npcs)

    setState({
      ...INITIAL_STATE,
      phase: 'narrating',
      playerCharacter: character,
      playerBalance: character.startingBalance,
      npcBalances,
    })

    await fetchNarrative(character, character.startingBalance, 1)
  }, [fetchNarrative])

  // ─── PLAYER MAKES A CHOICE ────────────────────────────────────────────────
  const makeChoice = useCallback(async (choice: Choice) => {
    const current = stateRef.current
    if (!current.playerCharacter) return

    const scenario = getScenarioByRound(current.currentRound)
    if (!scenario) return

    setState((s) => ({ ...s, phase: 'npc-thinking', pendingPlayerChoice: choice }))

    const playerChar = current.playerCharacter
    const newPlayerBalance = applyChoice(current.playerBalance, choice.multiplier)
    const npcs = CHARACTERS.filter((c) => c.id !== playerChar.id)

    // ── Get NPC decisions from AI ──────────────────────────────────────────
    const npcPayload = npcs.map((npc) => ({
      ...npc,
      balance: current.npcBalances[npc.id] ?? npc.startingBalance,
    }))

    let aiDecisions: { characterId: string; choiceId: string }[] = []
    try {
      const res = await fetch('/api/game/npc-decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ npcs: npcPayload, scenario }),
      })
      if (res.ok) {
        const data = await res.json()
        aiDecisions = data?.decisions ?? []
      }
    } catch {
      // Fall through to weighted random fallback
    }

    // ── Build NPC decision outcomes ────────────────────────────────────────
    const npcDecisions: NpcDecision[] = npcs.map((npc) => {
      const aiPick = aiDecisions.find((d) => d.characterId === npc.id)
      let choiceIndex: 0 | 1 | 2

      if (aiPick) {
        const idx = scenario.choices.findIndex((c) => c.id === aiPick.choiceId)
        choiceIndex = (idx === -1 ? weightedRandomChoice(npc.riskWeights) : idx) as 0 | 1 | 2
      } else {
        choiceIndex = weightedRandomChoice(npc.riskWeights)
      }

      const npcChoice = scenario.choices[choiceIndex]
      const before = current.npcBalances[npc.id] ?? npc.startingBalance
      const after = applyChoice(before, npcChoice.multiplier)

      return {
        characterId: npc.id,
        choiceId: npcChoice.id,
        choiceLabel: npcChoice.label,
        balanceBefore: before,
        balanceAfter: after,
      }
    })

    // ── Build updated NPC balances ─────────────────────────────────────────
    const newNpcBalances = { ...current.npcBalances }
    npcDecisions.forEach((d) => { newNpcBalances[d.characterId] = d.balanceAfter })

    // ── Player decision record ─────────────────────────────────────────────
    const playerDecision: PlayerDecision = {
      round: current.currentRound,
      scenarioId: scenario.id,
      choiceId: choice.id,
      balanceBefore: current.playerBalance,
      balanceAfter: newPlayerBalance,
      choiceLabel: choice.label,
      lesson: choice.lesson,
    }

    const roundRecord: RoundState = {
      round: current.currentRound,
      narrative: current.currentNarrative,
      insight: '',
      playerDecision,
      npcDecisions,
    }

    setState((s) => ({
      ...s,
      playerBalance: newPlayerBalance,
      npcBalances: newNpcBalances,
      pendingNpcDecisions: npcDecisions,
      rounds: [...s.rounds, roundRecord],
      phase: 'result',
    }))

    // Fire insight stream (non-blocking, updates state as it streams)
    fetchInsight(playerChar, choice, scenario, newPlayerBalance, current.currentRound)
  }, [fetchInsight])

  // ─── ADVANCE TO NEXT ROUND ────────────────────────────────────────────────
  const nextRound = useCallback(() => {
    const current = stateRef.current
    if (!current.playerCharacter) return

    const nextRoundNum = current.currentRound + 1

    if (nextRoundNum > TOTAL_ROUNDS) {
      setState((s) => ({ ...s, phase: 'fastforward' }))
      return
    }

    const char = current.playerCharacter
    const bal = current.playerBalance

    setState((s) => ({
      ...s,
      currentRound: nextRoundNum,
      currentNarrative: '',
      currentInsight: '',
      pendingPlayerChoice: null,
      pendingNpcDecisions: [],
      phase: 'narrating',
    }))

    // Fetch narrative for next round after state settles
    setTimeout(() => fetchNarrative(char, bal, nextRoundNum), 0)
  }, [fetchNarrative])

  // ─── FINISH FAST-FORWARD → FINALE ─────────────────────────────────────────
  const goToFinale = useCallback(() => {
    setState((s) => ({ ...s, phase: 'finale' }))
  }, [])

  // ─── RESTART ──────────────────────────────────────────────────────────────
  const restart = useCallback(() => {
    setState(INITIAL_STATE)
  }, [])

  return {
    state,
    selectCharacter,
    makeChoice,
    nextRound,
    goToFinale,
    restart,
    totalRounds: TOTAL_ROUNDS,
  }
}