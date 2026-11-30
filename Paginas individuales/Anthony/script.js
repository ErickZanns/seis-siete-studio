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

/* =========================================
CANVAS INTERACTIVO ESTILO FANZINE / COLLAGE
========================================= */
const canvas = document.getElementById("nessu-canvas");
if (canvas) {
  const ctx = canvas.getContext("2d");

  const palettes = [
    {
      name: "REPORTAJE ROJO / CREMA",
      bg: "#f4efe6",
      ink: "#141414",
      accent: "#8c2d2d",
      pop: "#e5c12b",
      grid: "rgba(20, 20, 20, 0.08)"
    },
    {
      name: "CARTEL 2D / 3D",
      bg: "#d9322b",
      ink: "#141414",
      accent: "#e5c12b",
      pop: "#f4efe6",
      grid: "rgba(20, 20, 20, 0.14)"
    },
    {
      name: "CINESCOPE NOCTURNO",
      bg: "#16181d",
      ink: "#f4efe6",
      accent: "#8c2d2d",
      pop: "#e5c12b",
      grid: "rgba(244, 239, 230, 0.07)"
    }
  ];

  let paletteIndex = 0;

  const defaultCutouts = [
    {
      type: "card",
      x: 52,
      y: 52,
      w: 280,
      h: 120,
      angle: -0.04,
      title: "TOMO UNA IDEA",
      sub: "Y LA VUELVO FORMA / SISTEMA",
      tone: "ink"
    },
    {
      type: "star",
      x: 470,
      y: 120,
      r: 58,
      angle: 0.06,
      title: "OJO",
      sub: "NESSU"
    },
    {
      type: "frame",
      x: 615,
      y: 58,
      w: 285,
      h: 170,
      angle: 0.03,
      title: "RECUERDOS EN LATA",
      sub: "35MM · VHS · COLLAGE"
    },
    {
      type: "card",
      x: 150,
      y: 235,
      w: 320,
      h: 115,
      angle: 0.025,
      title: "FLYERS · POSTERS · WEB",
      sub: "ANTHONY QUEZADA — CUENCA",
      tone: "accent"
    }
  ];

  const extraPhrases = [
    "ARTE = PASIÓN",
    "DISEÑO MULTIMEDIA",
    "NO MIRES ATRÁS",
    "FORMATO FANZINE",
    "TEXTURA Y RUIDO"
  ];

  let cutouts = JSON.parse(JSON.stringify(defaultCutouts));
  let draggingItem = null;
  let offsetX = 0;
  let offsetY = 0;

  function drawStarburst(cx, cy, outerR, points, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerR : outerR * 0.68;
      const theta = (i * Math.PI) / points;
      const px = cx + Math.cos(theta) * radius;
      const py = cy + Math.sin(theta) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  function drawCutout(item, pal) {
    ctx.save();
    if (item.type === "star") {
      ctx.translate(item.x, item.y);
      ctx.rotate(item.angle || 0);
      drawStarburst(0, 0, item.r, 12, pal.accent, pal.ink);
      ctx.fillStyle = pal.pop;
      ctx.font = "bold 20px Impact, Arial Narrow, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.title, 0, -6);
      ctx.fillStyle = "#f4efe6";
      ctx.font = "bold 10px Arial, sans-serif";
      ctx.fillText(item.sub, 0, 14);
    } else if (item.type === "frame") {
      ctx.translate(item.x + item.w / 2, item.y + item.h / 2);
      ctx.rotate(item.angle || 0);
      const hw = item.w / 2;
      const hh = item.h / 2;

      ctx.fillStyle = pal.ink;
      ctx.fillRect(-hw + 6, -hh + 6, item.w, item.h);

      ctx.fillStyle = pal.bg;
      ctx.fillRect(-hw, -hh, item.w, item.h);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = pal.ink;
      ctx.strokeRect(-hw, -hh, item.w, item.h);

      ctx.fillStyle = pal.accent;
      ctx.fillRect(-hw + 10, -hh + 10, item.w - 20, 24);

      ctx.fillStyle = pal.pop;
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "left";
      ctx.fillText(item.title, -hw + 18, -hh + 26);

      ctx.fillStyle = pal.ink;
      ctx.font = "bold 16px Arial, sans-serif";
      ctx.fillText("FRAME // 01-26", -hw + 18, 12);

      ctx.font = "bold 11px monospace";
      ctx.fillStyle = pal.accent;
      ctx.fillText(item.sub, -hw + 18, hh - 18);
    } else {
      ctx.translate(item.x + item.w / 2, item.y + item.h / 2);
      ctx.rotate(item.angle || 0);
      const hw = item.w / 2;
      const hh = item.h / 2;

      const fillBg = item.tone === "accent" ? pal.accent : pal.pop;
      const fillText = item.tone === "accent" ? "#f4efe6" : pal.ink;

      ctx.fillStyle = pal.ink;
      ctx.fillRect(-hw + 6, -hh + 6, item.w, item.h);

      ctx.fillStyle = fillBg;
      ctx.fillRect(-hw, -hh, item.w, item.h);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = pal.ink;
      ctx.strokeRect(-hw, -hh, item.w, item.h);

      ctx.fillStyle = fillText;
      ctx.font = "bold 22px Impact, Arial Narrow, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(item.title, -hw + 16, -6);

      ctx.font = "bold 11px Arial, sans-serif";
      ctx.fillText(item.sub, -hw + 16, 22);
    }
    ctx.restore();
  }

  function renderCanvas() {
    const pal = palettes[paletteIndex];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    cutouts.forEach((item) => drawCutout(item, pal));

    ctx.fillStyle = pal.ink;
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`NESSU STUDIO // ${pal.name} — ARRASTRA LOS RECORTES`, canvas.width - 16, canvas.height - 14);
  }

  function getPointerPos(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY
    };
  }

  function hitTest(item, px, py) {
    if (item.type === "star") {
      const dx = px - item.x;
      const dy = py - item.y;
      return Math.hypot(dx, dy) <= item.r;
    }
    return px >= item.x && px <= item.x + item.w && py >= item.y && py <= item.y + item.h;
  }

  canvas.addEventListener("pointerdown", (evt) => {
    const pos = getPointerPos(evt);
    for (let i = cutouts.length - 1; i >= 0; i--) {
      if (hitTest(cutouts[i], pos.x, pos.y)) {
        draggingItem = cutouts[i];
        cutouts.splice(i, 1);
        cutouts.push(draggingItem);

        offsetX = pos.x - draggingItem.x;
        offsetY = pos.y - draggingItem.y;
        renderCanvas();
        break;
      }
    }
  });

  canvas.addEventListener("pointermove", (evt) => {
    if (!draggingItem) return;
    const pos = getPointerPos(evt);
    if (draggingItem.type === "star") {
      draggingItem.x = Math.max(60, Math.min(canvas.width - 60, pos.x - offsetX));
      draggingItem.y = Math.max(60, Math.min(canvas.height - 60, pos.y - offsetY));
    } else {
      draggingItem.x = Math.max(10, Math.min(canvas.width - draggingItem.w - 10, pos.x - offsetX));
      draggingItem.y = Math.max(10, Math.min(canvas.height - draggingItem.h - 10, pos.y - offsetY));
    }
    renderCanvas();
  });

  window.addEventListener("pointerup", () => {
    draggingItem = null;
  });

  document.getElementById("canvas-add-quote")?.addEventListener("click", () => {
    const frase = extraPhrases[Math.floor(Math.random() * extraPhrases.length)];
    cutouts.push({
      type: "card",
      x: 80 + ((cutouts.length * 45) % 420),
      y: 70 + ((cutouts.length * 38) % 210),
      w: 270,
      h: 105,
      angle: ((cutouts.length % 2 === 0 ? 1 : -1) * 0.04),
      title: frase,
      sub: "RECORTE NESSU",
      tone: cutouts.length % 2 === 0 ? "ink" : "accent"
    });
    renderCanvas();
  });

  document.getElementById("canvas-add-star")?.addEventListener("click", () => {
    cutouts.push({
      type: "star",
      x: 240 + ((cutouts.length * 60) % 520),
      y: 130 + ((cutouts.length * 45) % 200),
      r: 52,
      angle: -0.08,
      title: "OJO",
      sub: "STUDIO"
    });
    renderCanvas();
  });

  document.getElementById("canvas-add-frame")?.addEventListener("click", () => {
    cutouts.push({
      type: "frame",
      x: 200 + ((cutouts.length * 50) % 420),
      y: 90 + ((cutouts.length * 40) % 180),
      w: 270,
      h: 155,
      angle: 0.04,
      title: "CINE / COLLAGE",
      sub: "CUENCA · EC"
    });
    renderCanvas();
  });

  document.getElementById("canvas-palette")?.addEventListener("click", () => {
    paletteIndex = (paletteIndex + 1) % palettes.length;
    renderCanvas();
  });

  document.getElementById("canvas-reset")?.addEventListener("click", () => {
    paletteIndex = 0;
    cutouts = JSON.parse(JSON.stringify(defaultCutouts));
    renderCanvas();
  });

  renderCanvas();
}

/* =========================================
FORMULARIO DE CONTACTO CLASIFICADO
========================================= */
const contactForm = document.getElementById("nessu-contact-form");
const copyBriefBtn = document.getElementById("copy-brief-btn");
const contactStatus = document.getElementById("contact-status");

function buildClassifiedText() {
  const name = document.getElementById("contact-name")?.value.trim() || "";
  const type = document.getElementById("contact-type")?.value || "";
  const contact = document.getElementById("contact-email")?.value.trim() || "";
  const message = document.getElementById("contact-message")?.value.trim() || "";

  return [
    "=== AVISO CLASIFICADO · NESSU STUDIO ===",
    `Cliente/Marca: ${name}`,
    `Pieza: ${type}`,
    `Contacto: ${contact}`,
    `Brief: ${message}`
  ].join("\n");
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = buildClassifiedText();
    const waUrl = `https://wa.me/593999277897?text=${encodeURIComponent(text)}`;

    if (contactStatus) {
      contactStatus.textContent = "Clasificado listo. Abriendo WhatsApp con tu mensaje para Anthony...";
    }
    window.open(waUrl, "_blank", "noopener");
  });
}

if (copyBriefBtn) {
  copyBriefBtn.addEventListener("click", async () => {
    const text = buildClassifiedText();
    try {
      await navigator.clipboard.writeText(text);
      if (contactStatus) {
        contactStatus.textContent = "Texto del clasificado copiado al portapapeles.";
      }
    } catch {
      if (contactStatus) {
        contactStatus.textContent = "Completa los campos o selecciona el texto para copiarlo.";
      }
    }
  });
}