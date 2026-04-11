import { streamText } from 'ai'

export async function POST(req: Request) {
  const { character, decisions, finalBalance, startingBalance, rank, totalPlayers, monteCarlo } = await req.json()

  const netChange = finalBalance - startingBalance
  const netPct = Math.round((netChange / startingBalance) * 100)

  const sorted = [...decisions].sort(
    (a: any, b: any) => (b.balanceAfter - b.balanceBefore) - (a.balanceAfter - a.balanceBefore)
  )
  const best = sorted[0]
  const worst = sorted[sorted.length - 1]

  const result = streamText({
    model: 'anthropic/claude-opus-4-5',
    system: `You write short finale cards for a Philadelphia financial literacy game. Write exactly 2 sentences. No markdown, no bullet points. Second person, Philly-specific.`,
    messages: [
      {
        role: 'user',
        content: `${character.name}, ${character.job} from ${character.neighborhood}. Game result: $${startingBalance}→$${finalBalance} (${netPct > 0 ? '+' : ''}${netPct}%), rank ${rank}/${totalPlayers}, ${monteCarlo?.riskProfile ?? 'balanced'} investor. Monte Carlo projects $${monteCarlo?.medianBalance ?? '?'} median in 10 years (${monteCarlo?.probPositive ?? '?'}% chance of gains). Best move: "${best?.choiceLabel}" (+$${best ? best.balanceAfter - best.balanceBefore : 0}). Write 2 punchy sentences.`,
      },
    ],
    maxOutputTokens: 80,
    temperature: 0.85,
  })

  return result.toTextStreamResponse()
}