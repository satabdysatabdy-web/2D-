
const $ = (id) => document.getElementById(id);

const generateBtn = $("generateText");
const promptInput = $("prompt");
const statusText = $("status");
const preview = $("preview");
const download = $("download");

function showStatus(message) {
  statusText.textContent = message;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Select cartoon template
$("template").addEventListener("change", (e) => {
  if (e.target.value) {
    promptInput.value = e.target.value;
  }
});

// Generate video
generateBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();

  if (!prompt) {
    showStatus("Please enter a video prompt.");
    return;
  }

  generateBtn.disabled = true;
  preview.hidden = true;
  download.hidden = true;

  showStatus("Connecting to Magic Hour...");

  try {
    const form = new FormData();
    form.append("type", "text");
    form.append("prompt", prompt);
    form.append("duration", $("duration").value);
    form.append("ratio", $("ratio").value);

    const response = await fetch("/api/generate", {
      method: "POST",
      body: form
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Generation failed.");
    }

    if (!result.projectId) {
      throw new Error("No project ID received.");
    }

    showStatus("Video is generating... Please wait.");

    // Check project status
    for (let i = 0; i < 120; i++) {
      await wait(5000);

      const check = await fetch(
        "/api/status/" + encodeURIComponent(result.projectId)
      );

      const data = await check.json();

      if (!check.ok || !data.success) {
        throw new Error(data.error || "Status check failed.");
      }

      if (data.videoUrl) {
        preview.src = data.videoUrl;
        preview.hidden = false;

        download.href = data.videoUrl;
        download.hidden = false;

        showStatus("Video created successfully!");
        return;
      }

      if (["failed", "error", "cancelled"].includes(
        String(data.status).toLowerCase()
      )) {
        throw new Error(data.error || "Video generation failed.");
      }

      showStatus(
        "Generating video... Status: " + (data.status || "processing")
      );
    }

    throw new Error("Video is taking longer than expected. Try again later.");

  } catch (error) {
    showStatus("Error: " + error.message);
  } finally {
    generateBtn.disabled = false;
  }
});

// Image preview
$("image").addEventListener("change", (e) => {
  const file = e.target.files[0];

  if (file) {
    $("imagePreview").src = URL.createObjectURL(file);
    $("imagePreview").hidden = false;
  }
});

// Image-to-video is not connected in the current server code
$("generateImage").addEventListener("click", () => {
  showStatus("Image-to-Video is not connected yet.");
});

// AI Voice
$("speak").addEventListener("click", () => {
  const text = $("voiceText").value.trim();

  if (!text) {
    showStatus("Write something for AI Voice.");
    return;
  }

  if (!("speechSynthesis" in window)) {
    showStatus("Voice is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";

  speechSynthesis.speak(speech);
});

$("stopVoice").addEventListener("click", () => {
  speechSynthesis.cancel();
});

// Music preview
$("music").addEventListener("change", (e) => {
  const file = e.target.files[0];

  if (file) {
    $("musicPreview").src = URL.createObjectURL(file);
    $("musicPreview").hidden = false;
  }
});

showStatus("KidsVideoAI is ready!");
