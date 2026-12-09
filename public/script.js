// ─────────────────────────────────────────────────────────────
// ASSUMED PRELUDE (not shown in diff — keep whatever you had)
// ─────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const promptInput = $("promptInput");
const statusBox = $("statusBox");
const generateBtn = $("generateBtn");
// ─────────────────────────────────────────────────────────────

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Cartoon templates
$("template").addEventListener("change", () => {
  if ($("template").value) {
    promptInput.value = $("template").value;
  }
});

// Image preview — type check + revoke previous object URL
$("image").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    statusBox.textContent = "Please select a valid image.";
    return;
  }
  const preview = $("imagePreview");
  if (preview.dataset.objectUrl) {
    URL.revokeObjectURL(preview.dataset.objectUrl);
  }
  const url = URL.createObjectURL(file);
  preview.dataset.objectUrl = url;
  preview.src = url;
  preview.hidden = false;
  statusBox.textContent = "Image selected.";
});

// Music preview — type check + revoke previous object URL
$("music").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("audio/")) {
    statusBox.textContent = "Please select an audio file.";
    return;
  }
  const preview = $("musicPreview");
  if (preview.dataset.objectUrl) {
    URL.revokeObjectURL(preview.dataset.objectUrl);
  }
  const url = URL.createObjectURL(file);
  preview.dataset.objectUrl = url;
  preview.src = url;
  preview.hidden = false;
});

// AI Voice
$("speak").addEventListener("click", () => {
  const text = $("voiceText").value.trim();
  if (!text) {
    statusBox.textContent = "Write something for AI Voice.";
    return;
  }
  if (!("speechSynthesis" in window)) {
    statusBox.textContent = "Voice is not supported.";
    return;
  }
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speechSynthesis.speak(speech);
});

// Stop voice
$("stopVoice").addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

// Text to Video
generateBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();

  // ───────────────────────────────────────────────────────────
  // PRESERVED from original — only fragments shown in diff.
  // Keep the rest of this handler as it was before the commit;
  // just verify these lines match:
  // ───────────────────────────────────────────────────────────
  try {
    const form = new FormData();
    form.append("type", "text");
    form.append("prompt", prompt);
    form.append("duration", $("duration").value);
    // ... rest of original request code ...

    // result = ...
    if (!result.projectId) {
      throw new Error("Project ID not received.");
    }
    statusBox.textContent = "Video is generating...";

    // Check video generation status
    for (let i = 0; i < 120; i++) {
      await wait(5000);
      // ... fetch status into `data` ...

      statusBox.textContent =
        "Generating video... Status: " + (data.status || "processing");
    }
    throw new Error("Video is taking too long. Try again later.");
  } catch (err) {
    // original catch block
  }
  // ───────────────────────────────────────────────────────────
});

// Image to Video — RESTORED: this handler was deleted in the commit
$("generateImage").addEventListener("click", () => {
  statusBox.textContent = "Image-to-Video is not connected yet.";
});

statusBox.textContent = "KidsVideoAI is ready!";
