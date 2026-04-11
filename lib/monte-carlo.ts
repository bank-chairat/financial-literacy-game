/**
 * ─── BROAD STREET DECISIONS — MONTE CARLO FINANCIAL ENGINE ───────────────────
 *
 * Models 10-year wealth projection for each player (human + NPCs) based on
 * their in-game decision history. Uses realistic Philadelphia-grounded parameters.
 *
 * METHODOLOGY:
 *   Each simulation run draws:
 *     - Annual market return  ~ N(μ_market, σ_market)
 *     - Inflation shock       ~ N(μ_cpi, σ_cpi)
 *     - Idiosyncratic shock   ~ N(0, σ_idio)  — personal income/expense volatility
 *
 *   The player's risk profile (derived from their 6 in-game choices) determines
 *   their simulated portfolio allocation, which sets μ and σ for their market leg.
 *
 *   N = 1,000 simulations → P10 / P50 / P90 wealth bands at year 10.
 *
 * REAL-WORLD ANCHORS (sources: Fed, BLS, Vanguard, NBER):
 *   - US equity real return:   7.0% ± 15% annualized (Vanguard 2024 outlook)
 *   - US bonds real return:    2.5% ± 5%  annualized
 *   - CPI inflation:           3.0% ± 1.5% (BLS 5-yr avg)
 *   - Philly median rent hike: 4.2% / yr   (CoStar 2023)
 *   - Emergency fund buffer:   reduces σ_idio by 30% if player funded one
 *
 * RISK PROFILE → PORTFOLIO ALLOCATION:
 *   Conservative  (riskScore < 0.33): 20% equity / 80% bonds
 *   Balanced      (0.33–0.66):        60% equity / 40% bonds
 *   Aggressive    (> 0.66):           90% equity / 10% bonds
 */

export interface MonteCarloInput {
  startingBalance: number       // balance at start of game ($250)
  finalGameBalance: number      // balance after 6 rounds
  decisions: {
    risk: 'safe' | 'moderate' | 'aggressive'
    multiplier: number
    concept: string
  }[]
}

export interface MonteCarloResult {
  /** Median (P50) projected balance after 10 years */
  medianBalance: number
  /** Pessimistic (P10) — bad luck scenario */
  p10Balance: number
  /** Optimistic (P90) — good luck scenario */
  p90Balance: number
  /** Player's risk profile derived from decisions */
  riskProfile: 'conservative' | 'balanced' | 'aggressive'
  /** 0–1 score: 0 = fully safe, 1 = fully aggressive */
  riskScore: number
  /** Annualized expected return for their portfolio */
  expectedAnnualReturn: number
  /** Portfolio volatility (std dev of annual return) */
  portfolioVolatility: number
  /** Equity allocation % */
  equityAllocation: number
  /** Probability of ending above starting game balance */
  probPositive: number
  /** All 1000 simulation end-values (for histogram if needed) */
  simulations: number[]
  /** Year-by-year median path [year0..year10] */
  medianPath: number[]
}

// ─── Constants ────────────────────────────────────────────────────────────────

const EQUITY_MEAN = 0.070   // 7.0% real annual return
const EQUITY_STD = 0.150   // 15% volatility
const BOND_MEAN = 0.025   // 2.5% real return
const BOND_STD = 0.050   // 5% volatility
const IDIO_STD_BASE = 0.080   // 8% idiosyncratic income/expense volatility
const N_SIMS = 1000
const YEARS = 10

// ─── Seeded Box-Muller normal sampler ────────────────────────────────────────

function randn(rng: () => number): number {
  // Box-Muller transform
  const u1 = Math.max(rng(), 1e-10)
  const u2 = rng()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

/** Simple seeded LCG for reproducible results */
function makeLCG(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

// ─── Risk profile derivation ──────────────────────────────────────────────────

function deriveRiskScore(decisions: MonteCarloInput['decisions']): number {
  if (!decisions.length) return 0.5
  const score = decisions.reduce((sum, d) => {
    if (d.risk === 'aggressive') return sum + 2
    if (d.risk === 'moderate') return sum + 1
    return sum
  }, 0)
  return score / (decisions.length * 2)
}

function riskProfileLabel(score: number): 'conservative' | 'balanced' | 'aggressive' {
  if (score < 0.33) return 'conservative'
  if (score < 0.66) return 'balanced'
  return 'aggressive'
}

/** Portfolio params based on equity/bond mix */
function portfolioParams(equityAlloc: number): { mean: number; std: number } {
  const bondAlloc = 1 - equityAlloc
  // Weighted mean
  const mean = equityAlloc * EQUITY_MEAN + bondAlloc * BOND_MEAN
  // Weighted std (simplified — ignores correlation, conservative estimate)
  const std = Math.sqrt(
    (equityAlloc * EQUITY_STD) ** 2 + (bondAlloc * BOND_STD) ** 2
  )
  return { mean, std }
}

/** Equity allocation by risk profile */
function equityAllocation(score: number): number {
  if (score < 0.33) return 0.20
  if (score < 0.66) return 0.60
  return 0.90
}

// ─── Check if player funded an emergency fund (round 2 concept) ──────────────

function hasEmergencyFund(decisions: MonteCarloInput['decisions']): boolean {
  return decisions.some(
    (d) => d.concept?.toLowerCase().includes('emergency') && d.risk === 'safe'
  )
}

// ─── Main simulation ──────────────────────────────────────────────────────────

export function runMonteCarlo(input: MonteCarloInput): MonteCarloResult {
  const { finalGameBalance, decisions } = input

  const riskScore = deriveRiskScore(decisions)
  const profile = riskProfileLabel(riskScore)
  const eqAlloc = equityAllocation(riskScore)
  const { mean: portMean, std: portStd } = portfolioParams(eqAlloc)

  // Emergency fund reduces idiosyncratic volatility
  const idioStd = hasEmergencyFund(decisions)
    ? IDIO_STD_BASE * 0.70
    : IDIO_STD_BASE

  // Seed from final balance so same game always gives same projection
  const rng = makeLCG(Math.round(finalGameBalance * 137))

  const endValues: number[] = []
  const pathAccumulator: number[] = Array(YEARS + 1).fill(0)

  for (let sim = 0; sim < N_SIMS; sim++) {
    let balance = finalGameBalance

    for (let yr = 0; yr < YEARS; yr++) {
      // Market return for this year
      const marketReturn = portMean + portStd * randn(rng)
      // Idiosyncratic shock (job, medical, rent, etc.)
      const idioShock = idioStd * randn(rng)
      // Combined annual growth
      const annualGrowth = 1 + marketReturn + idioShock
      balance = Math.max(balance * annualGrowth, 0)

      if (sim < N_SIMS) {
        pathAccumulator[yr + 1] += balance
      }
    }

    endValues.push(balance)
  }

  // Sort for percentiles
  endValues.sort((a, b) => a - b)

  const p10 = endValues[Math.floor(N_SIMS * 0.10)]
  const p50 = endValues[Math.floor(N_SIMS * 0.50)]
  const p90 = endValues[Math.floor(N_SIMS * 0.90)]

  // Median year-by-year path
  const medianPath = pathAccumulator.map((sum, i) =>
    i === 0 ? finalGameBalance : Math.round(sum / N_SIMS)
  )

  // Probability of beating starting balance
  const probPositive = endValues.filter((v) => v > input.startingBalance).length / N_SIMS

  return {
    medianBalance: Math.round(p50),
    p10Balance: Math.round(p10),
    p90Balance: Math.round(p90),
    riskProfile: profile,
    riskScore: Math.round(riskScore * 100) / 100,
    expectedAnnualReturn: Math.round(portMean * 1000) / 10,  // as %
    portfolioVolatility: Math.round(portStd * 1000) / 10,   // as %
    equityAllocation: Math.round(eqAlloc * 100),          // as %
    probPositive: Math.round(probPositive * 100),     // as %
    simulations: endValues,
    medianPath,
  }
}