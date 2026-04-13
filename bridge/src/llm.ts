import Anthropic from "@anthropic-ai/sdk";
import type { LLMClient } from "./types.js";

const DEMO_REPLIES: Array<[RegExp, string]> = [
  [/^\s*hi|hello|hey/i, "Hey. What is on your mind?"],
  [/focus|stuck|distract/i, "Pick the smallest version of the next step. Do only that."],
  [/reflect|today|day/i, "Name one thing that mattered today. Just one."],
];

function demoComplete(prompt: string): string {
  for (const [pattern, reply] of DEMO_REPLIES) {
    if (pattern.test(prompt)) return reply;
  }
  return "I hear you. Tell me more.";
}

export function createLLM(): LLMClient {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      async complete(prompt: string): Promise<string> {
        return demoComplete(prompt);
      },
    };
  }

  const client = new Anthropic({ apiKey });
  return {
    async complete(prompt: string): Promise<string> {
      const result = await client.messages.create({
        model: "claude-3-5-sonnet-latest",
        max_tokens: 256,
        messages: [{ role: "user", content: prompt }],
      });
      const block = result.content[0];
      if (block && block.type === "text") return block.text;
      return "";
    },
  };
}
