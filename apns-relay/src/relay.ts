import express, { type Request, type Response } from "express";

interface PushBody {
  deviceToken: string;
  payload: {
    title?: string;
    body?: string;
    data?: Record<string, unknown>;
  };
}

const app = express();
app.use(express.json({ limit: "64kb" }));

const apnsEnabled = process.env.APNS_ENABLED === "true";

interface ApnsSender {
  send(body: PushBody): Promise<{ ok: boolean; reason?: string }>;
}

async function makeSender(): Promise<ApnsSender> {
  if (!apnsEnabled) {
    return {
      async send(body: PushBody) {
        console.log(
          `[apns-relay] DEMO push -> ${body.deviceToken.slice(0, 8)}…`,
          JSON.stringify(body.payload),
        );
        return { ok: true };
      },
    };
  }

  // Real APNs path. Loaded only when enabled so the demo runs without the dep.
  const apn = await import("@parse/node-apn").catch(() => null);
  if (!apn) {
    throw new Error("APNS_ENABLED=true but @parse/node-apn is not installed");
  }
  const provider = new apn.default.Provider({
    token: {
      key: process.env.APNS_KEY ?? "",
      keyId: process.env.APNS_KEY_ID ?? "",
      teamId: process.env.APNS_TEAM_ID ?? "",
    },
    production: process.env.APNS_PRODUCTION === "true",
  });

  return {
    async send(body: PushBody) {
      const note = new apn.default.Notification();
      note.topic = process.env.APNS_TOPIC ?? "com.example.clearios-demo";
      note.alert = { title: body.payload.title ?? "", body: body.payload.body ?? "" };
      note.payload = body.payload.data ?? {};
      const result = await provider.send(note, body.deviceToken);
      const failed = result.failed[0];
      if (failed) return { ok: false, reason: failed.response?.reason ?? "unknown" };
      return { ok: true };
    },
  };
}

const senderPromise = makeSender();

app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true, service: "clearios-demo-apns-relay", apnsEnabled });
});

app.post("/push", async (req: Request, res: Response) => {
  const { deviceToken, payload } = (req.body ?? {}) as Partial<PushBody>;
  if (typeof deviceToken !== "string" || !payload || typeof payload !== "object") {
    return res.status(400).json({ error: "deviceToken and payload required" });
  }
  try {
    const sender = await senderPromise;
    const result = await sender.send({ deviceToken, payload });
    return res.status(result.ok ? 200 : 502).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return res.status(500).json({ ok: false, error: message });
  }
});

// Demo-only: bind to loopback by default. The /push endpoint has no auth
// and will trigger real APNs sends when APNS_ENABLED=true — never expose it.
const port = Number(process.env.PORT ?? 8788);
const host = process.env.HOST ?? "127.0.0.1";
app.listen(port, host, () => {
  console.log(
    `[apns-relay] listening on ${host}:${port} (apnsEnabled=${apnsEnabled})`,
  );
});
