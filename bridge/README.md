# bridge

Behavior bridge for the clearios-demo iOS AI companion.

A TypeScript HTTP server. Accepts user messages from the iOS app, routes them
to a pure-function behavior module, and returns a reply.

## Run

```bash
npm install
npm run dev
```

Then:

```bash
curl -s http://localhost:8787/message \
  -H 'content-type: application/json' \
  -d '{"userId":"u1","text":"i feel stuck"}'
```

Without `ANTHROPIC_API_KEY` set, the LLM wrapper returns canned demo replies so
the bridge runs offline. Set the env var to talk to the real Claude API.

## Architecture

```
POST /message
   |
   v
 router.dispatch(input)
   |
   v
 behaviors/greet | focus | reflect | fallback
   |
   v
 llm.complete(prompt)
   |
   v
 { reply, behavior }
```

## Adding a behavior

1. Create `src/behaviors/<name>.ts`. Export `name`, `matches`, `run`.
2. Import it in `src/router.ts` and add it to `REGISTRY`.
3. That is the entire contract. No DB, no globals, no I/O outside `input.llm`.

## Layout

```
src/
├── server.ts           Express entry
├── router.ts           Routes a message to a behavior
├── llm.ts              Anthropic wrapper + demo-mode fallback
├── types.ts            Shared types
└── behaviors/
    ├── greet.ts
    ├── focus.ts
    └── reflect.ts
```
