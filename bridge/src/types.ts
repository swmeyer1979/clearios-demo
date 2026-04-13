export interface LLMClient {
  complete(prompt: string): Promise<string>;
}

export interface BehaviorInput {
  userId: string;
  text: string;
  llm: LLMClient;
}

export interface BehaviorOutput {
  reply: string;
  behavior: string;
}

export interface Behavior {
  name: string;
  matches(text: string): boolean;
  run(input: BehaviorInput): Promise<BehaviorOutput>;
}
