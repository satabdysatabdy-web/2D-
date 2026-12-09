
const $ = (id) => document.getElementById(id);

const promptInput = $("prompt");
const statusBox = $("status");
const preview = $("preview");
const download = $("download");

function showStatus(message) {
  statusBox.textContent = message;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Cartoon templates
$("template").addEventListener("change", () => {
  if ($("template").value) {
    promptInput.value = $("template").value;
  }
});

// Image preview
$("image").addEventListener("change", () => {
  const file = $("image").files[0];
  if (!file) return;

  $("imagePreview").src = URL.createObjectURL(file);
  $("imagePreview").hidden = false;
  showStatus("Image selected.");
});

// Music preview
$("music").addEventListener("change", () => {
  const file = $("music").files[0];
  if (!file) return;

  $("musicPreview").src = URL.createObjectURL(file);
  $("musicPreview").hidden = false;
});

// AI Voice
$("speak").addEventListener("click", () => {
  const text = $("voiceText").value.trim();

  if (!text) {
    showStatus("Please write voice text first.");
    return;
  }

  if (!("speechSynthesis" in window)) {
    showStatus("Voice is not supported.");
    return;
  }

  speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  speechSynthesis.speak(voice);
});

$("stopVoice").addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

// Generate Text-to-Video
async function generateVideo() {
  const prompt = promptInput.value.trim();
  const button = $("generateText");

  if (!prompt) {
    showStatus("Please enter a video prompt.");
    return;
  }

  button.disabled = true;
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
      throw new Error(result.error || "Video request failed.");
    }

    if (!result.projectId) {
      throw new Error("Project ID was not received.");
    }

    const projectId = result.projectId;

    showStatus("Video is generating. Please wait...");

    // Check video status
    for (let i = 0; i < 120; i++) {
      const check = await fetch(
        "/api/status/" + encodeURIComponent(projectId)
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

      const currentStatus = String(data.status || "processing").toLowerCase();

      if (["failed", "error", "cancelled"].includes(currentStatus)) {
        throw new Error("Video generation failed: " + currentStatus);
      }

      showStatus(
        "Generating video... Status: " + currentStatus +
        " (" + (i + 1) + "/120)"
      );

      await wait(5000);
    }

    throw new Error("Video is taking too long. Please try again later.");

  } catch (error) {
    showStatus("Error: " + error.message);
  } finally {
    button.disabled = false;
  }
}

$("generateText").addEventListener("click", generateVideo);

// Image-to-Video is not connected yet
$("generateImage").addEventListener("click", () => {
  showStatus("Image-to-Video is not connected yet.");
});

showStatus("KidsVideoAI is ready!");
