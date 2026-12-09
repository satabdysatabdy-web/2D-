
const express = require("express");
const path = require("path");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.KIDSVIDEO_API;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    app: "KidsVideoAI",
    status: "online",
    apiConfigured: Boolean(API_KEY)
  });
});

// Generate video
app.post("/api/generate", upload.single("image"), async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({
        success: false,
        error: "KIDSVIDEO_API is missing."
      });
    }

    const { type, prompt, duration, ratio } = req.body;

    if (type !== "text") {
      return res.status(400).json({
        success: false,
        error: "Text-to-Video is supported in this version."
      });
    }

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter a prompt."
      });
    }

    const seconds = Math.min(60, Math.max(1, Number(duration) || 5));

    const aspectRatio = ["16:9", "9:16", "1:1"].includes(ratio)
      ? ratio
      : "9:16";

    const response = await fetch(
      "https://api.magichour.ai/v1/text-to-video",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          end_seconds: seconds,
          aspect_ratio: aspectRatio,
          model: "ltx-2.5",
          resolution: "480p",
          style: {
            prompt: prompt.trim()
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: data.message || data.error || "Video generation failed."
      });
    }

    res.status(202).json({
      success: true,
      projectId: data.id,
      status: data.status || "queued"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Check video status
app.get("/api/status/:id", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({
        success: false,
        error: "API key missing."
      });
    }

    const response = await fetch(
      `https://api.magichour.ai/v1/video-projects/${encodeURIComponent(req.params.id)}`,
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: data.message || "Status check failed."
      });
    }

    res.json({
      success: true,
      status: data.status,
      videoUrl: data.downloads?.[0]?.url || null
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Website
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("KidsVideoAI running on port " + PORT);
});
