
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

router.use(cors());
router.use(express.json());

const API_URL = "https://api-inference.huggingface.co/models/";
const MODEL = process.env.HF_VIDEO_MODEL || "Wan-AI/Wan2.1-T2V-14B";

router.post("/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: "Please enter a video prompt."
      });
    }

    if (!process.env.HF_API_TOKEN) {
      return res.status(500).json({
        success: false,
        error: "HF_API_TOKEN is missing."
      });
    }

    const response = await fetch(API_URL + MODEL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HF_API_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inputs: prompt
      })
    });

    if (!response.ok) {
      const error = await response.text();
      return res.status(response.status).json({
        success: false,
        error
      });
    }

    const video = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", "inline; filename=kids-video.mp4");

    return res.send(video);

  } catch (error) {
    console.error("Video generation error:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
