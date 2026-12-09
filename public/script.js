// --- helpers -------------------------------------------------------------
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Bad response (${res.status}): ${text.slice(0, 120)}`);
  }
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

// --- previews with URL cleanup ------------------------------------------
let imageURL = null;
let musicURL = null;

$("image").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    statusBox.textContent = "Please select an image.";
    return;
  }

  if (imageURL) URL.revokeObjectURL(imageURL);
  imageURL = URL.createObjectURL(file);
  $("imagePreview").src = imageURL;
  $("imagePreview").hidden = false;
  statusBox.textContent = "Image selected.";
});

$("music").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("audio/")) {
    statusBox.textContent = "Please select audio.";
    return;
  }

  if (musicURL) URL.revokeObjectURL(musicURL);
  musicURL = URL.createObjectURL(file);
  $("musicPreview").src = musicURL;
  $("musicPreview").hidden = false;
});

// --- download that actually downloads -----------------------------------
async function setDownload(url) {
  const link = $("download");
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const blob = await res.blob();
    const blobURL = URL.createObjectURL(blob);
    link.href = blobURL;
    link.download = "kids-video.mp4";
    // free it after the click fires
    link.addEventListener("click", () => {
      setTimeout(() => URL.revokeObjectURL(blobURL), 60_000);
    }, { once: true });
  } catch {
    // fall back to just opening the URL
    link.href = url;
    link.removeAttribute("download");
  }
  link.hidden = false;
}

// --- text to video ------------------------------------------------------
const POLL_INTERVAL_MS = 5000;
const POLL_MAX_ATTEMPTS = 120;
const POLL_MAX_CONSECUTIVE_ERRORS = 5;

let pollAbort = null;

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

  pollAbort?.abort();
  pollAbort = new AbortController();
  const { signal } = pollAbort;

  try {
    const form = new FormData();
    form.append("type", "text");
    form.append("prompt", prompt);
    form.append("duration", $("duration").value);
    form.append("ratio", $("ratio").value);

    const { projectId } = await fetchJSON("/api/generate", {
      method: "POST",
      body: form,
      signal,
    });

    if (!projectId) throw new Error("Project ID missing.");

    statusBox.textContent = "Video is generating...";

    let consecutiveErrors = 0;

    for (let i = 0; i < POLL_MAX_ATTEMPTS; i++) {
      await wait(POLL_INTERVAL_MS);
      if (signal.aborted) return;

      let data;
      try {
        data = await fetchJSON(
          "/api/status/" + encodeURIComponent(projectId),
          { signal }
        );
        consecutiveErrors = 0;
      } catch (err) {
        if (err.name === "AbortError") return;
        if (++consecutiveErrors >= POLL_MAX_CONSECUTIVE_ERRORS) throw err;
        statusBox.textContent = `Retrying status check (${consecutiveErrors})...`;
        continue;
      }

      if (data.videoUrl) {
        $("preview").src = data.videoUrl;
        $("preview").hidden = false;
        await setDownload(data.videoUrl);
        statusBox.textContent = "Video created successfully!";
        return;
      }

      const state = String(data.status || "").toLowerCase();
      if (["failed", "error", "cancelled"].includes(state)) {
        throw new Error(data.error || "Video generation failed.");
      }

      statusBox.textContent = "Generating video... " + (data.status || "processing");
    }

    throw new Error("Video generation timed out.");
  } catch (err) {
    if (err.name === "AbortError") return;
    statusBox.textContent = "Error: " + err.message;
  } finally {
    generateBtn.disabled = false;
  }
});
