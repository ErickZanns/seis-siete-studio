const tracks = [
  {
    title: "Pain (Remastered)",
    artist: "Boy Harsher",
    src: "../../imagenes/Anthony Trabajos/images/Boy Harsher - Pain (Remastered - Official Audio).mp3",
    cover: "../../imagenes/Anthony Trabajos/images/boyharsher.jpg"
  },
  {
    title: "Cigarettes out the Window",
    artist: "TV Girl",
    src: "../../imagenes/Anthony Trabajos/images/Tv girl - Cigarettes out the window.mp3",
    cover: "../../imagenes/Anthony Trabajos/images/tvgirl.jpg"
  }
];

let currentIndex = 0;

const audioEl = document.getElementById("mp3-audio");
const titleEl = document.getElementById("mp3-title");
const artistEl = document.getElementById("mp3-artist");
const counterEl = document.getElementById("mp3-counter");
const coverEl = document.getElementById("mp3-cover");
const coverPlaceholderEl = document.getElementById("mp3-cover-placeholder");
const progressWrapEl = document.getElementById("mp3-progress-wrap");
const progressBarEl = document.getElementById("mp3-progress-bar");
const currentTimeEl = document.getElementById("mp3-current");
const durationTimeEl = document.getElementById("mp3-duration");
const playBtn = document.getElementById("mp3-play");
const prevBtn = document.getElementById("mp3-prev");
const nextBtn = document.getElementById("mp3-next");

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function setPlayLabel(isPlaying) {
  playBtn.textContent = isPlaying ? "PAUSAR" : "REPRODUCIR";
}

function renderCover(coverUrl) {
  if (coverUrl && coverUrl.trim() !== "") {
    coverEl.src = encodeURI(coverUrl);
    coverEl.classList.add("has-cover");
    coverPlaceholderEl.style.display = "none";
  } else {
    coverEl.removeAttribute("src");
    coverEl.classList.remove("has-cover");
    coverPlaceholderEl.style.display = "flex";
  }
}

function loadTrack(index, shouldPlay = false) {
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];

  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  counterEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(tracks.length).padStart(2, "0")}`;
  renderCover(track.cover);

  audioEl.src = encodeURI(track.src);
  audioEl.load();
  progressBarEl.style.width = "0%";
  currentTimeEl.textContent = "0:00";
  durationTimeEl.textContent = "0:00";

  if (shouldPlay) {
    audioEl.play()
      .then(() => setPlayLabel(true))
      .catch(() => setPlayLabel(false));
  } else {
    setPlayLabel(false);
  }
}

playBtn.addEventListener("click", () => {
  if (audioEl.paused) {
    audioEl.play()
      .then(() => setPlayLabel(true))
      .catch(() => setPlayLabel(false));
  } else {
    audioEl.pause();
    setPlayLabel(false);
  }
});

prevBtn.addEventListener("click", () => {
  loadTrack(currentIndex - 1, true);
});

nextBtn.addEventListener("click", () => {
  loadTrack(currentIndex + 1, true);
});

audioEl.addEventListener("loadedmetadata", () => {
  durationTimeEl.textContent = formatTime(audioEl.duration);
});

audioEl.addEventListener("timeupdate", () => {
  currentTimeEl.textContent = formatTime(audioEl.currentTime);
  if (audioEl.duration > 0) {
    const percent = (audioEl.currentTime / audioEl.duration) * 100;
    progressBarEl.style.width = `${percent}%`;
  }
});

progressWrapEl.addEventListener("click", (event) => {
  if (!audioEl.duration) return;
  const rect = progressWrapEl.getBoundingClientRect();
  const clickRatio = (event.clientX - rect.left) / rect.width;
  audioEl.currentTime = Math.max(0, Math.min(1, clickRatio)) * audioEl.duration;
});

audioEl.addEventListener("ended", () => {
  loadTrack(currentIndex + 1, true);
});

loadTrack(0, false);