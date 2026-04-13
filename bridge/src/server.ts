import express, { type Request, type Response } from "express";
import { createLLM } from "./llm.js";
import { dispatch } from "./router.js";

const app = express();
app.use(express.json({ limit: "256kb" }));

const llm = createLLM();

app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "clearios-demo-bridge" });
});

app.post("/message", async (req: Request, res: Response) => {
  const { userId, text } = req.body ?? {};
  if (typeof userId !== "string" || typeof text !== "string") {
    return res.status(400).json({ error: "userId and text required" });
  }
  try {
    const output = await dispatch({ userId, text, llm });
    return res.json(output);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return res.status(500).json({ error: message });
  }
});

// Demo-only: bind to loopback by default so the bridge is never reachable
// from outside the host. Set HOST=0.0.0.0 explicitly only in a trusted
// network segment with its own auth layer in front.
const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? "127.0.0.1";
app.listen(port, host, () => {
  console.log(`[bridge] listening on ${host}:${port}`);
});
