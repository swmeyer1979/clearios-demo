import type { Behavior, BehaviorInput, BehaviorOutput } from "../types.js";

export const name = "reflect";

export function matches(text: string): boolean {
  return /\b(reflect|today|journal|how (was|is) my)/i.test(text);
}

export async function run(input: BehaviorInput): Promise<BehaviorOutput> {
  const prompt = [
    "The user wants to reflect on their day.",
    "Ask one open question that surfaces what mattered most.",
    "Reply in one sentence. No preamble.",
    "",
    `User: ${input.text}`,
  ].join("\n");
  const reply = await input.llm.complete(prompt);
  return { reply, behavior: name };
}

const behavior: Behavior = { name, matches, run };
export default behavior;
