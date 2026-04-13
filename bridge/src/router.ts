import type { Behavior, BehaviorInput, BehaviorOutput } from "./types.js";
import greet from "./behaviors/greet.js";
import focus from "./behaviors/focus.js";
import reflect from "./behaviors/reflect.js";

const REGISTRY: Behavior[] = [greet, focus, reflect];

const fallback: Behavior = {
  name: "fallback",
  matches: () => true,
  async run(input: BehaviorInput): Promise<BehaviorOutput> {
    const reply = await input.llm.complete(
      `Reply briefly and helpfully in one sentence.\n\nUser: ${input.text}`,
    );
    return { reply, behavior: "fallback" };
  },
};

export function route(text: string): Behavior {
  return REGISTRY.find((b) => b.matches(text)) ?? fallback;
}

export async function dispatch(input: BehaviorInput): Promise<BehaviorOutput> {
  const behavior = route(input.text);
  return behavior.run(input);
}
