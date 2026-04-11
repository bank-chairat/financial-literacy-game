/**
 * Deterministic, context-specific financial psychology insights.
 * Keyed by `scenarioId:choiceId` — 30 unique combinations.
 * Used as a fallback when the AI stream produces no content.
 * Each insight references the actual situation, not just the risk level.
 */

interface InsightContext {
  characterName: string
  job: string
  balance: number
}

type InsightFn = (ctx: InsightContext) => string

const INSIGHT_MAP: Record<string, InsightFn> = {
  // ── Round 1: Stock Market Crash (SEPTA) ───────────────────────────────────
  'market-crash:sell-all': ({ characterName, job }) =>
    `Selling during a crash is one of the most human responses to financial fear — and one of the most expensive. ${characterName}'s instinct to stop the bleeding is understandable, especially on a ${job} income where every dollar is earned, not inherited. The painful truth: losses only become real when you sell. Staying in is the strategy most people can't execute emotionally, which is exactly why it works.`,

  'market-crash:hold': ({ characterName }) =>
    `Holding through the noise is deceptively simple — the hard part is the feeling, not the action. ${characterName} made the move most investors know is right but few can actually stomach: doing nothing. This kind of inertia-as-discipline is a core trait of people who build real long-term wealth, even if it doesn't feel heroic in the moment.`,

  'market-crash:buy-dip': ({ characterName, balance }) =>
    `Buying when everyone else is selling takes a specific type of financial confidence — the kind that comes from understanding assets, not prices. At $${balance.toLocaleString()}, ${characterName} is treating this crash as a discount event rather than a disaster. This is the Warren Buffett move. The risk is real, but so is the upside when the logic is right and the timeline is long.`,

  // ── Round 2: Jefferson ER / Medical Emergency ─────────────────────────────
  'jefferson-er:payment-plan': ({ characterName, job }) =>
    `Calling billing instead of panicking is financial savvy most people don't know they have. ${characterName} recognized that a medical bill is a negotiation, not a sentence — and hospitals almost always prefer a plan over no payment. For someone in the ${job} world who's seen the system up close, this kind of insider knowledge compounds quietly over a lifetime.`,

  'jefferson-er:savings': ({ characterName, balance }) =>
    `Wiping the debt immediately feels clean, but it leaves ${characterName} with $${balance.toLocaleString()} and zero cushion for the next emergency — which statistically arrives within 18 months. This reflects a debt-aversion mindset: the discomfort of owing money outweighs the rational benefit of a 0% payment plan. Understanding that feeling is the first step to working around it.`,

  'jefferson-er:credit-card': ({ characterName }) =>
    `Putting medical debt on a high-interest card is a decision made under stress, not strategy — and that's exactly what makes it so common. ${characterName} chose short-term relief over long-term math. The 24% APR is a tax on the impulse to make the problem disappear. Financial psychology often shows up most clearly at moments of pain, when we reach for the nearest exit rather than the best one.`,

  // ── Round 3: Vanguard 401(k) ──────────────────────────────────────────────
  'vanguard-401k:nothing': ({ characterName }) =>
    `Skipping the 401(k) match is one of the costliest financial decisions a person can make — and it almost always comes from present-bias: the future feels abstract, the rent feels urgent. ${characterName}'s choice to keep cash now makes sense emotionally, but leaves free money on the table that compounds for a decade. The hard reframe: that match isn't a perk, it's your salary.`,

  'vanguard-401k:match-only': ({ characterName, job }) =>
    `Capturing exactly the employer match — no more, no less — is the textbook move, and ${characterName} executed it cleanly. In the ${job} world, where cash flow discipline matters, this is precisely the kind of "good enough" optimization that separates wealth builders from wealth wishers. The match is an instant 50% return. Taking it fully, consistently, is one of the highest-ROI behaviors in personal finance.`,

  'vanguard-401k:max-out': ({ characterName, balance }) =>
    `Maxing out the 401(k) at $${balance.toLocaleString()} in savings shows ${characterName} has internalized a key principle: tax-advantaged space is finite and irreplaceable. Missing a contribution year means that tax shelter is gone forever. This is the move of someone who thinks in decades, not months — where the real return isn't just market gains, it's the years of deferred taxes compounding silently underneath.`,

  // ── Round 4: Comcast Crypto ───────────────────────────────────────────────
  'comcast-crypto:pass': ({ characterName }) =>
    `Resisting a token that half your office is in requires social courage most financial advice ignores. ${characterName} sat with the discomfort of possibly missing out — and held. FOMO is not just an emotion; it's a mechanism the crypto market is explicitly designed to exploit. Recognizing it as manipulation rather than opportunity is a form of financial literacy that doesn't appear in any textbook.`,

  'comcast-crypto:small-bet': ({ characterName }) =>
    `The "money I'm okay losing" frame is one of the most psychologically healthy ways to approach speculation. ${characterName} treated this less like investing and more like entertainment with a budget — which is exactly what high-risk assets should be. The loss stings, but the size was controlled. Position sizing is the real skill; most people learn it the expensive way.`,

  'comcast-crypto:all-in': ({ characterName, job }) =>
    `Moving significant savings into a token that was already up 400% is a decision driven by social proof, not analysis. ${characterName}'s calculation — that past performance predicts future returns — is the most common and expensive cognitive error in investing. As a ${job}, the stakes of a 68% loss are real and lasting. The lesson here is less about crypto and more about what "everyone is doing it" actually signals.`,

  // ── Round 5: Kensington Side Hustle ──────────────────────────────────────
  'kensington-side:decline': ({ characterName, job }) =>
    `Saying no to an opportunity is underrated. ${characterName} correctly assessed that time and energy are finite, and protecting existing stability has real financial value. In the ${job} world, burnout is expensive — not just emotionally but economically. Knowing when an opportunity isn't the right fit is a form of financial judgment that compound over a lifetime of better decisions.`,

  'kensington-side:freelance': ({ characterName }) =>
    `Choosing to monetize existing skills rather than invest in someone else's idea shows ${characterName} has a clear-eyed view of risk and leverage. Freelancing costs almost nothing to start and keeps all the upside internal. This is the decision of someone who trusts their own capabilities more than external outcomes — and that self-trust, when applied correctly, compounds into financial independence.`,

  'kensington-side:partner': ({ characterName }) =>
    `Backing a friend's business is as much an emotional decision as a financial one — and ${characterName} knew it. The bet paid off modestly, but the real insight is about due diligence: the neighborhood mattered, but so did the operator. Separating "I believe in this person" from "I believe in this business" is one of the most important skills in early-stage investing, and most people conflate them.`,

  // ── Round 6: Lincoln Financial Windfall ───────────────────────────────────
  'linc-windfall:splurge': ({ characterName }) =>
    `Spending an inheritance entirely isn't irresponsible — it's human. ${characterName} chose experience over accumulation, which has real value. But the financial psychology here is about what the choice reveals: a present-oriented relationship with money that prioritizes how things feel now over what they become later. That's not wrong, but it's worth knowing it's the pattern.`,

  'linc-windfall:split': ({ characterName, job }) =>
    `The split allocation — some joy, most invested — reflects a genuinely mature financial psychology. ${characterName} honored the emotional weight of the windfall while still thinking clearly about the future. As a ${job}, where income fluctuates, capturing compounding periods when money arrives unexpectedly is one of the highest-leverage moves available. This is what balance actually looks like.`,

  'linc-windfall:invest-all': ({ characterName }) =>
    `Investing a windfall entirely is mathematically excellent and emotionally unusual. ${characterName} made a cold-blooded wealth-building decision in a moment most people use to feel rich for a while. This is the move of someone with a long time horizon and genuine conviction in compound growth — but it's worth noting: ignoring the emotional dimension of money entirely carries its own costs over time.`,

  // ── Round 7: Reading Terminal Rent vs. Buy ────────────────────────────────
  'reading-terminal-rent:keep-renting': ({ characterName }) =>
    `Choosing to rent at peak rates is financially defensible — transaction costs, PMI, and high-rate mortgages are real burdens. But ${characterName}'s choice also reveals a comfort with flexibility that has a shadow side: rent inflation is relentless, and renters have no equity accumulation to show for it. The decision isn't wrong; it just requires a clear plan for what renting buys beyond housing.`,

  'reading-terminal-rent:buy-pmi': ({ characterName, job }) =>
    `Accepting PMI to enter the market sooner reflects confidence in Philadelphia's long-run appreciation — which, historically, has been justified. ${characterName} prioritized getting into the asset class over optimizing the terms. For a ${job} with a stable income, this is a reasonable bet: time in market often beats timing the market, even in real estate.`,

  'reading-terminal-rent:delay-save': ({ characterName }) =>
    `The 18-month savings sprint to hit 20% down is the patient play — and the math strongly supports it. ${characterName}'s willingness to delay gratification to improve the terms shows a sophisticated understanding of how debt works: a lower mortgage payment compounds into tens of thousands of saved interest over 30 years. This is the choice that looks boring and pays off quietly.`,

  // ── Round 8: City Hall Job Offer ──────────────────────────────────────────
  'broad-street-job:stay': ({ characterName }) =>
    `Turning down a 22% raise requires translating intangible benefits into a number — and ${characterName} did that math correctly. Pension value, 401(k) match differential, healthcare costs: these are real dollars that rarely appear on an offer letter. Salary is the most visible line of total compensation, which is exactly why it's the most manipulated. This decision shows financial sophistication.`,

  'broad-street-job:negotiate': ({ characterName, job }) =>
    `Using an outside offer as leverage without leaving is one of the most effective and underused tools in personal finance. ${characterName} converted an external threat into internal gain — keeping benefits while capturing more salary. For someone in the ${job} world, where institutional knowledge is genuinely valuable, this negotiation was also accurate: the employer had more to lose than to gain by letting them walk.`,

  'broad-street-job:take-offer': ({ characterName }) =>
    `The 22% raise looked decisive from the outside, but ${characterName}'s total compensation picture tells a different story. A lower 401(k) match and no pension quietly erode the salary advantage over years. This is salary anchoring — the psychological tendency to evaluate compensation through the most visible number. Learning to read the full comp package is a skill worth real money over a career.`,

  // ── Round 9: Penn Medicine Health Insurance ────────────────────────────────
  'penn-medicine-insurance:premium': ({ characterName, job }) =>
    `Choosing maximum coverage is driven by risk aversion and a fear of surprise costs — both understandable motivations. ${characterName} paid for certainty, and certainty has value. But in the ${job} context, where healthcare might be well understood, overpaying for coverage that goes unused is a monthly tax on worry. Financial health sometimes means quantifying what peace of mind actually costs.`,

  'penn-medicine-insurance:current': ({ characterName }) =>
    `Keeping the status quo is often dismissed as passive, but it's actually an active decision: ${characterName} assessed the alternatives, found neither compelling enough to justify the switch cost, and held. That's not laziness — that's appropriate skepticism toward change for its own sake. The psychological trap this avoids is "optimization anxiety," where constant switching burns more energy than it saves.`,

  'penn-medicine-insurance:hdhp-hsa': ({ characterName }) =>
    `The HDHP + HSA combination is the most tax-efficient health insurance structure available to American workers — and ${characterName} understood it well enough to use it. The triple tax advantage (pre-tax contributions, tax-free growth, tax-free withdrawals for medical) makes an HSA function like a second retirement account. This is a decision that rewards financial literacy directly and immediately.`,

  // ── Round 10: Inflation Spiral ────────────────────────────────────────────
  'inflation-spiral:do-nothing': ({ characterName, balance }) =>
    `Waiting out inflation with cash in a low-yield account is a slow, invisible loss. At $${balance.toLocaleString()}, ${characterName} holds money that buys meaningfully less each year. The "safe" label here is deceptive — inflation-rate risk is real risk, just quiet. The psychological pattern is temporal discounting: the loss in purchasing power feels abstract compared to the very concrete fear of market volatility.`,

  'inflation-spiral:ibonds-tips': ({ characterName }) =>
    `I-Bonds and TIPS are the financial equivalent of locking in your cost of living. ${characterName} made an inflation-specific response to an inflation-specific problem — which is exactly the kind of matched thinking that separates reactive from strategic financial behavior. Most people reach for stocks or cash; few think about instruments designed specifically to preserve purchasing power. This is a sophisticated, underappreciated move.`,

  'inflation-spiral:equities': ({ characterName }) =>
    `Shifting into equities during inflation isn't contrarian — it's historically well-supported. Companies pass rising costs to consumers, which means their revenues and eventually their stock prices tend to track inflation. ${characterName}'s move reflects a long-horizon mindset: accepting short-term volatility to ensure long-term real returns. Over a decade, this is how purchasing power is built, not just preserved.`,
}

export function buildInsight(
  scenarioId: string,
  choiceId: string,
  ctx: InsightContext
): string {
  const key = `${scenarioId}:${choiceId}`
  const fn = INSIGHT_MAP[key]
  if (fn) return fn(ctx)

  // Ultimate safety net — should never be reached with known scenario/choice combos
  return `${ctx.characterName}'s choice here reflects a distinct financial instinct — one shaped by their experience as a ${ctx.job} and their current position at $${ctx.balance.toLocaleString()}. Every financial decision is a window into how we weigh risk, time, and certainty. This one is no different.`
}
