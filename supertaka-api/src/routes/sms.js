import express from "express";
import AfricasTalking from "africastalking";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();

// ── Africa's Talking setup ──────────────────────────────────────────
const africastalking = AfricasTalking({
  apiKey: process.env.AFRICASTALKING_API_KEY,
  username: process.env.AFRICASTALKING_USERNAME, // "sandbox"
});

const sms = africastalking.SMS;

// ── Gemini AI setup ─────────────────────────────────────────────────
// If you already have a Gemini instance in your project, import that
// instead of creating a new one here.
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function getAIResponse(userMessage) {
  try {
    const prompt = `You are SuperTaka AI, a waste management assistant for SuperTaka — Kenya's AI-powered waste marketplace.

When a user sends a message respond with:
1. Estimated KES value for their waste (if they mention waste type + weight)
2. Where or how to sell or recycle it
3. One actionable tip

RULES:
- Maximum 160 characters total (this is SMS)
- Plain text only, no markdown or symbols
- Be specific to Kenyan context, mention KES and local buyers
- If unclear, ask ONE clarifying question under 80 chars

User SMS: "${userMessage}"

Respond in under 160 characters. Plain text only.`;

    const result = await genAI.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });
    const response = result.text.trim();

    return response.length > 160 ? response.substring(0, 157) + "..." : response;
  } catch (error) {
    console.error("❌ AI error:", error.message);
    return "SuperTaka AI is busy. Try: PLASTIC 10KG or CARDBOARD 5KG for a quote.";
  }
}

async function sendSMS(phone, message) {
  try {
    const result = await sms.send({
      to: [phone],
      message,
    });
    console.log("✅ SMS sent:", JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    console.error("❌ SMS send failed:", error.message);
    throw error;
  }
}

// ── Webhook: Africa's Talking POSTs here on incoming SMS ────────────
router.post("/", async (req, res) => {
  const { from, text, to, date, id } = req.body;

  console.log("📩 Incoming SMS:");
  console.log("   From:", from);
  console.log("   Text:", text);
  console.log("   To:", to);

  if (!from || !text) {
    console.warn("⚠️  Missing from or text");
    return res.status(200).send("OK");
  }

  try {
    const aiReply = await getAIResponse(text.trim());
    console.log("🤖 AI Reply:", aiReply);

    await sendSMS(from, aiReply);

    res.status(200).send("OK");
  } catch (error) {
    console.error("❌ Webhook error:", error.message);
    res.status(200).send("OK"); // Always 200 so AT doesn't retry
  }
});

// ── Health check ────────────────────────────────────────────────────
router.get("/", (req, res) => {
  res.json({
    status: "SMS webhook live",
    endpoint: "POST /sms",
    timestamp: new Date().toISOString(),
  });
});

export default router;