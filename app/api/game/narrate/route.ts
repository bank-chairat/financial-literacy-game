import { streamText } from 'ai'

export async function POST(req: Request) {
  const { character, scenario, balance } = await req.json()

  const result = streamText({
    model: 'anthropic/claude-opus-4-5',
    system: `You are the narrative voice for "Broad Street Decisions," a fast-paced financial literacy game set in Philadelphia.

Write punchy, second-person narratives — 2 sentences max. One sentence sets the scene at a real Philly location. One sentence presents the dilemma. No fluff, no moralizing. Leave it hanging.`,
    messages: [
      {
        role: 'user',
        content: `Character: ${character.name}, ${character.job}, ${character.neighborhood}, age ${character.age}. Balance: $${balance}.
Location: ${scenario.location} — ${scenario.locationDetail}.
Situation: ${scenario.situation}

Write exactly 2 punchy sentences. Scene + dilemma. No more.`,
      },
    ],
    maxOutputTokens: 80,
    temperature: 0.85,
  })

  return result.toTextStreamResponse()
}