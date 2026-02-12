const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.OPENROUTER_API_KEY) {
  console.warn(
    "[WARN] OPENROUTER_API_KEY is not set. The /api/generate endpoint will fail until you configure it."
  );
}

app.use(cors());
app.use(express.json());

// Serve static front-end
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));

// Helper: call OpenRouter Chat Completions API
async function callOpenRouter(body) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY || ""}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000/",
      "X-Title": "Benny Social Media Writer"
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `OpenRouter request failed: ${res.status} ${res.statusText} - ${text}`
    );
  }

  return res.json();
}

app.post("/api/generate", async (req, res) => {
  try {
    const { keywords } = req.body || {};

    if (!keywords || typeof keywords !== "string" || !keywords.trim()) {
      return res.status(400).json({ error: "Please provide keywords or a phrase." });
    }

    // 1. Generate structured social media text using DeepSeek
    const textResponse = await callOpenRouter({
      model: "deepseek/deepseek-chat",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a professional social media copywriter. " +
            "Given some keywords or a short phrase, you create a catchy, engaging social media post. " +
            "Always include relevant emojis, keep it positive, and make it suitable for platforms like Instagram, Facebook, or LinkedIn. " +
            "Return ONLY valid JSON with the shape: {\"title\": string, \"subtitle\": string, \"text\": string}."
        },
        {
          role: "user",
          content:
            `Keywords or phrase: "${keywords}". ` +
            "Create one strong, concise social media post with emojis, plus a short title and subtitle."
        }
      ]
    });

    const textChoice = textResponse.choices?.[0]?.message;
    if (!textChoice || !textChoice.content) {
      throw new Error("Unexpected text response format from OpenRouter.");
    }

    let structured;
    try {
      structured =
        typeof textChoice.content === "string"
          ? JSON.parse(textChoice.content)
          : textChoice.content;
    } catch (err) {
      console.error("Failed to parse JSON from GPT response:", err);
      throw new Error("Could not parse social text from model output.");
    }

    const title = structured.title || "Your Social Post";
    const subtitle = structured.subtitle || "";
    const text = structured.text || "";

    // 2. Generate an image using Flux (image-only model)
    const imagePrompt =
      `Create a vibrant, eye-catching photo that matches this social media post:\n\n` +
      `"${text || keywords}"\n\n` +
      "Use a modern, high-quality photographic style suitable for social media, with good lighting and composition.";

    const imageResponse = await callOpenRouter({
      model: "black-forest-labs/flux-1-schnell",
      messages: [
        {
          role: "user",
          content: imagePrompt
        }
      ],
      modalities: ["image"],
      image_config: {
        aspect_ratio: "16:9",
        image_size: "1K"
      },
      stream: false
    });

    const imageMessage = imageResponse.choices?.[0]?.message;
    const imageUrl =
      imageMessage?.images?.[0]?.image_url?.url || null;

    if (!imageUrl) {
      console.warn("No image URL found in image response.");
    }

    return res.json({
      title,
      subtitle,
      text,
      imageUrl
    });
  } catch (error) {
    console.error("Error in /api/generate:", error);
    res.status(500).json({
      error: "Failed to generate social media content. Please try again.",
      details:
        process.env.NODE_ENV === "development"
          ? String(error)
          : undefined
    });
  }
});

app.listen(PORT, () => {
  console.log(`Social Media Writer running at http://localhost:${PORT}`);
});

