const express = require("express");
const axios = require("axios");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
app.use(express.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Histórico de conversa por usuário
const conversas = {};

// ✅ Verificação do Webhook (Meta exige isso)
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
    console.log("Webhook verificado com sucesso!");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// 📩 Receber mensagens do WhatsApp
app.post("/webhook", async (req, res) => {
  res.sendStatus(200); // Responde imediatamente para a Meta

  try {
    const entry = req.body?.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const message = value?.messages?.[0];

    if (!message || message.type !== "text") return;

    const from = message.from; // número do usuário
    const texto = message.text.body;

    console.log(`Mensagem de ${from}: ${texto}`);

    // Mantém histórico por usuário (últimas 10 mensagens)
    if (!conversas[from]) conversas[from] = [];
    conversas[from].push({ role: "user", content: texto });
    if (conversas[from].length > 10) conversas[from].shift();

    // 🤖 Chama o Claude
    const resposta = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: "Você é um assistente prestativo e simpático que responde via WhatsApp. Seja claro e objetivo.",
      messages: conversas[from],
    });

    const textoResposta = resposta.content[0].text;

    // Salva resposta no histórico
    conversas[from].push({ role: "assistant", content: textoResposta });

    // 📤 Envia resposta pelo WhatsApp
    await axios.post(
      `https://graph.facebook.com/v19.0/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: from,
        type: "text",
        text: { body: textoResposta },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(`Resposta enviada para ${from}`);
  } catch (err) {
    console.error("Erro:", err.response?.data || err.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
