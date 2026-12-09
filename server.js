const express = require("express");
const multer = require("multer");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    app: "KidsVideo AI",
    status: "online",
    aiEngine: "not_connected"
  });
});

// AI generation endpoint
app.post(
  "/api/generate",
  upload.single("image"),
  async (req, res) => {
    const { type, prompt, duration, ratio } = req.body;

    if (!["text", "image"].includes(type)) {
      return res.status(400).json({
        success: false,
        error: "Invalid generation type."
      });
    }

    if (type === "text" && !prompt?.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter a prompt."
      });
    }

    if (type === "image" && !req.file) {
      return res.status(400).json({
        success: false,
        error: "Please upload an image."
      });
    }

    // Connect a real AI video provider here.
    return res.status(503).json({
      success: false,
      error: "AI video engine is not connected yet. Connect a compatible AI video model to enable generation."
    });
  }
);

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((err, req, res, next) => {
  res.status(400).json({
    success: false,
    error: err.message || "Request failed."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`KidsVideo AI running on port ${PORT}`);
});
