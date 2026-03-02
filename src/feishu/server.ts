/**
 * Feishu bot service
 * Receives @ bot + company name, generates One Pager and replies
 */
import "dotenv/config";
import express from "express";
import lark from "@larksuiteoapi/node-sdk";
import { generateOnePager } from "../onepager/generator.js";
import { formatOnePagerForFeishu } from "../onepager/formatter.js";

const app = express();
app.use(express.json());

const APP_ID = process.env.FEISHU_APP_ID!;
const APP_SECRET = process.env.FEISHU_APP_SECRET!;
const ENCRYPT_KEY = process.env.FEISHU_ENCRYPT_KEY;

const client = new lark.Client({
  appId: APP_ID,
  appSecret: APP_SECRET,
  disableTokenCache: false,
});

/** Parse request body: decrypt if encryption is configured */
function parseBody(raw: Record<string, unknown>): Record<string, unknown> {
  if (raw.encrypt && typeof raw.encrypt === "string" && ENCRYPT_KEY?.trim()) {
    try {
      const key = ENCRYPT_KEY.trim();
      const decrypted = new lark.AESCipher(key).decrypt(raw.encrypt);
      const parsed = JSON.parse(decrypted) as Record<string, unknown>;
      return parsed;
    } catch (err) {
      console.error("[feishu] Decrypt failed:", err);
      return raw;
    }
  }
  return raw;
}

// Health check
app.get("/", (_req, res) => {
  res.send("OK " + new Date().toISOString());
});

// Feishu URL verification (initial setup)
app.get("/feishu/events", (_req, res) => {
  res.status(200).send();
});

app.post("/feishu/events", async (req, res) => {
  console.log("[feishu] POST /feishu/events received");
  const rawBody = req.body as Record<string, unknown>;
  const body = parseBody(rawBody) as {
    challenge?: string;
    type?: string;
    header?: { event_type?: string };
    event?: Record<string, unknown>;
  };

  const eventType = body.header?.event_type || body.type;
  console.log("[feishu] Event:", eventType || "(no type)", "| body keys:", Object.keys(body));

  // URL verification (Feishu sends challenge; decrypt first if encryption enabled)
  if (body.challenge) {
    return res.json({ challenge: body.challenge });
  }

  // Quick response to avoid timeout
  res.status(200).json({});

  if (eventType !== "im.message.receive_v1") {
    if (!eventType) {
      console.log("[feishu] Unknown event, body:", JSON.stringify(body).slice(0, 500));
    }
    return;
  }

  const event = body.event as {
    message?: { message_id?: string; chat_id?: string; message_type?: string; content?: string };
    sender?: { sender_id?: { open_id?: string } };
  };

  const message = event?.message;
  if (!message?.message_id || !message?.chat_id) return;

  // Text messages only
  if (message.message_type !== "text") return;

  let content: { text?: string } = {};
  try {
    content = JSON.parse(message.content || "{}");
  } catch {
    return;
  }

  const text = (content.text || "").trim();
  if (!text) return;

  const companyName = extractCompanyName(text);
  console.log("[feishu] Message:", text, "| Parsed company:", companyName);

  if (!companyName) {
    await replyText(client, message.chat_id, message.message_id, "Please @ me and enter a listed company name, e.g. Kweichow Moutai");
    return;
  }

  console.log("[feishu] Generating One Pager:", companyName);
  try {
    const onepager = await generateOnePager(companyName);
    const formatted = formatOnePagerForFeishu(onepager);
    await replyText(client, message.chat_id, message.message_id, formatted);
  } catch (err) {
    console.error("[feishu] Generation failed:", err);
    const msg = err instanceof Error ? err.message : "Generation failed, please try again later";
    await replyText(client, message.chat_id, message.message_id, `❌ ${msg}`);
  }
});

/**
 * Extract company name from message
 * Rule: remove @ mentions, use remaining text as company name
 */
function extractCompanyName(text: string): string | null {
  let cleaned = text
    .replace(/<at[^>]*>[\s\S]*?<\/at>/gi, "")
    .replace(/@[\w\u4e00-\u9fa5]+/g, "")
    .trim();
  return cleaned || null;
}

async function replyText(
  client: lark.Client,
  chatId: string,
  messageId: string,
  text: string
) {
  await client.im.v1.message.create({
    params: { receive_id_type: "chat_id" },
    data: {
      receive_id: chatId,
      msg_type: "text",
      content: JSON.stringify({ text }),
    },
  });
}

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Feishu bot listening on http://localhost:${PORT}`);
  console.log("Event subscription: POST /feishu/events");
});
