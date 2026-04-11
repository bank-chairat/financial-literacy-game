import { streamText } from 'ai'
import { buildInsight } from '@/lib/insight-fallbacks'

export async function POST(req: Request) {
  const { character, choice, scenario, balance } = await req.json()

  try {
    const result = streamText({
      model: 'anthropic/claude-opus-4-5',
      system: `You are a financial psychologist for a Philadelphia financial literacy game. Write a single plain sentence (no markdown, no bold, no labels) that names one psychological pattern this choice reveals. Be specific. No praise, no moralizing.`,
      messages: [
        {
          role: 'user',
          content: `${character.name} (${character.job}, $${balance}) chose "${choice.label}" — a ${choice.risk} move — facing: ${scenario.title}. One plain sentence about their money psychology.`,
        },
      ],
      maxOutputTokens: 60,
      temperature: 0.8,
    })

    return result.toTextStreamResponse()
  } catch {
    const fallback = buildInsight(scenario.id, choice.id, {
      characterName: character.name,
      job: character.job,
      balance,
    })
    return new Response(fallback, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
}