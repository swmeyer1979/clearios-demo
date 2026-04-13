import type { Behavior, BehaviorInput, BehaviorOutput } from "../types.js";

export const name = "greet";

export function matches(text: string): boolean {
  return /^\s*(hi|hello|hey|yo|sup)\b/i.test(text);
}

export async function run(input: BehaviorInput): Promise<BehaviorOutput> {
  const reply = await input.llm.complete(
    `The user just greeted you. Reply warmly in one short sentence.\n\nUser: ${input.text}`,
  );
  return { reply, behavior: name };
}

const behavior: Behavior = { name, matches, run };
export default behavior;
