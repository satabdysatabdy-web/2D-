
const $ = (id) => document.getElementById(id);

const promptInput = $("prompt");
const statusBox = $("status");
const generateBtn = $("generateText");

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Templates
$("template").addEventListener("change", () => {
  if ($("template").value) {
    promptInput.value = $("template").value;
  }
});

// Image preview
$("image").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    statusBox.textContent = "Please select an image.";
    return;
  }

  $("imagePreview").src = URL.createObjectURL(file);
  $("imagePreview").hidden = false;
  statusBox.textContent = "Image selected.";
});

// Music preview
$("music").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("audio/")) {
    statusBox.textContent = "Please select audio.";
    return;
  }

  $("musicPreview").src = URL.createObjectURL(file);
  $("musicPreview").hidden = false;
});

// AI Voice
$("speak").addEventListener("click", () => {
  const text = $("voiceText").value.trim();

  if (!text) {
    statusBox.textContent = "Write something first.";
    return;
  }

  if (!("speechSynthesis" in window)) {
    statusBox.textContent = "Voice not supported.";
    return;
  }

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speechSynthesis.speak(speech);
});

$("stopVoice").addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

// Text to Video
generateBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();

  if (!prompt) {
    statusBox.textContent = "Please enter a video prompt.";
    return;
  }

  generateBtn.disabled = true;
  $("preview").hidden = true;
  $("download").hidden = true;

  statusBox.textContent = "Connecting to Magic Hour...";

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
      throw new Error("Project ID missing.");
    }

    statusBox.textContent = "Video is generating...";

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
        $("preview").src = data.videoUrl;
        $("preview").hidden = false;

        $("download").href = data.videoUrl;
        $("download").hidden = false;

        statusBox.textContent = "Video created successfully!";
        return;
      }

      if (["failed", "error", "cancelled"].includes(
        String(data.status).toLowerCase()
      )) {
        throw new Error(data.error || "Video generation failed.");
      }

      statusBox.textContent =
        "Generating video... " + (data.status || "processing");
    }

    throw new Error("Video generation timed out.");

  } catch (error) {
    statusBox.textContent = "Error: " + error.message;
  } finally {
    generateBtn.disabled = false;
  }
});

// Image to Video placeholder
$("generateImage").addEventListener("click", () => {
  statusBox.textContent = "Image-to-Video is not connected yet.";
});

statusBox.textContent = "KidsVideoAI is ready!";
