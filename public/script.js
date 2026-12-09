const $ = (id) => document.getElementById(id);

const promptInput = $("prompt");
const imageInput = $("image");
const statusBox = $("status");
let selectedImage = null;
let musicUrl = null;

$("template").addEventListener("change", () => {
  if ($("template").value) {
    promptInput.value = $("template").value;
  }
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    statusBox.textContent = "Please select an image file.";
    return;
  }

  selectedImage = file;
  $("imagePreview").src = URL.createObjectURL(file);
  $("imagePreview").hidden = false;
  statusBox.textContent = "Image selected successfully.";
});

$("music").addEventListener("change", () => {
  const file = $("music").files[0];
  if (!file) return;

  if (!file.type.startsWith("audio/")) {
    statusBox.textContent = "Please select an audio file.";
    return;
  }

  if (musicUrl) URL.revokeObjectURL(musicUrl);
  musicUrl = URL.createObjectURL(file);
  $("musicPreview").src = musicUrl;
  $("musicPreview").hidden = false;
});

function loadVoices() {
  if (!("speechSynthesis" in window)) return;

  const select = $("voiceChoice");
  const voices = speechSynthesis.getVoices();

  select.innerHTML = '<option value="default">Default voice</option>';

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})`;
    select.appendChild(option);
  });
}

if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

$("speak").addEventListener("click", () => {
  const text = $("voiceText").value.trim();

  if (!text) {
    statusBox.textContent = "Please write voice text first.";
    return;
  }

  if (!("speechSynthesis" in window)) {
    statusBox.textContent = "Voice is not supported in this browser.";
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const choice = $("voiceChoice").value;
  const voices = speechSynthesis.getVoices();

  if (choice !== "default" && voices[Number(choice)]) {
    utterance.voice = voices[Number(choice)];
  }

  speechSynthesis.speak(utterance);
});

$("stopVoice").addEventListener("click", () => {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
});

async function generateVideo(type) {
  const prompt = promptInput.value.trim();

  if (type === "text" && !prompt) {
    statusBox.textContent = "Please enter a video prompt.";
    return;
  }

  if (type === "image" && !selectedImage) {
    statusBox.textContent = "Please select an image first.";
    return;
  }

  const button = $(type === "text" ? "generateText" : "generateImage");
  button.disabled = true;
  $("preview").hidden = true;
  $("download").hidden = true;
  statusBox.textContent = "Connecting to AI video service...";

  try {
    const data = new FormData();
    data.append("type", type);
    data.append("prompt", prompt);
    data.append("duration", $("duration").value);
    data.append("ratio", $("ratio").value);

    if (type === "image") data.append("image", selectedImage);

    const response = await fetch("/api/generate", {
      method: "POST",
      body: data
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Video generation is unavailable.");
    }

    if (!result.videoUrl) {
      throw new Error("The AI service did not return a video.");
    }

    $("preview").src = result.videoUrl;
    $("preview").hidden = false;
    $("download").href = result.videoUrl;
    $("download").hidden = false;
    statusBox.textContent = "Video created successfully!";

  } catch (error) {
    statusBox.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

$("generateText").addEventListener("click", () => generateVideo("text"));
$("generateImage").addEventListener("click", () => generateVideo("image"));
