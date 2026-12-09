
const promptInput = document.getElementById("prompt");
const durationInput = document.getElementById("duration");
const ratioInput = document.getElementById("ratio");
const imageInput = document.getElementById("image");

const statusBox = document.getElementById("status");
const preview = document.getElementById("preview");
const download = document.getElementById("download");
const imagePreview = document.getElementById("imagePreview");

let selectedImage = null;

document.getElementById("sample").onclick = () => {
  promptInput.value =
    "Cute baby elephant, funny monkey and little rabbit dancing in a colorful magical forest. Bright colors, happy faces, beautiful 3D kids cartoon animation.";
};

imageInput.onchange = () => {
  const file = imageInput.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    statusBox.textContent = "Please select an image.";
    return;
  }

  selectedImage = file;

  const url = URL.createObjectURL(file);
  imagePreview.src = url;
  imagePreview.hidden = false;

  statusBox.textContent = "Image selected successfully.";
};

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

  const button = document.getElementById(
    type === "text" ? "generateText" : "generateImage"
  );

  button.disabled = true;
  preview.hidden = true;
  download.hidden = true;

  statusBox.textContent = "Checking AI video engine...";

  try {
    const formData = new FormData();

    formData.append("type", type);
    formData.append("prompt", prompt);
    formData.append("duration", durationInput.value);
    formData.append("ratio", ratioInput.value);

    if (type === "image") {
      formData.append("image", selectedImage);
    }

    const response = await fetch("/api/generate", {
      method: "POST",
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Video generation unavailable.");
    }

    if (!result.videoUrl) {
      throw new Error("AI engine did not return a video.");
    }

    preview.src = result.videoUrl;
    preview.hidden = false;

    download.href = result.videoUrl;
    download.hidden = false;

    statusBox.textContent = "Video created successfully!";

  } catch (error) {
    statusBox.textContent =
      "AI engine is not connected yet. " + error.message;
  } finally {
    button.disabled = false;
  }
}

document.getElementById("generateText").onclick = () => {
  generateVideo("text");
};

document.getElementById("generateImage").onclick = () => {
  generateVideo("image");
};
