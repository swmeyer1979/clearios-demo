import type { Behavior, BehaviorInput, BehaviorOutput } from "../types.js";

export const name = "focus";

export function matches(text: string): boolean {
  return /\b(focus|stuck|distract|overwhelm|procrastinat)/i.test(text);
}

export async function run(input: BehaviorInput): Promise<BehaviorOutput> {
  const prompt = [
    "The user feels stuck or overwhelmed.",
    "Suggest the smallest possible next physical action they can take in under 2 minutes.",
    "Reply in one short sentence. No preamble.",
    "",
    `User: ${input.text}`,
  ].join("\n");
  const reply = await input.llm.complete(prompt);
  return { reply, behavior: name };
}

const behavior: Behavior = { name, matches, run };
export default behavior;
