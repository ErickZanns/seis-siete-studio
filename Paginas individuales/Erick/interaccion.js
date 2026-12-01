// =========================================================
// 1. FONDO INTERACTIVO DE PUNTOS (EXCLUYENDO EL BANNER SUPERIOR)
// =========================================================
const canvasPuntos = document.getElementById("fondo-puntos");
const ctxPuntos = canvasPuntos.getContext("2d");
const bannerHeader = document.getElementById("inicio");

let ancho, alto;
let puntos = [];
const separacion = 34;
const radioLuz = 165;

const mouse = { x: -1000, y: -1000 };

function crearMatrizPuntos() {
  ancho = canvasPuntos.width = window.innerWidth;
  alto = canvasPuntos.height = window.innerHeight;
  puntos = [];

  for (let x = separacion / 2; x < ancho; x += separacion) {
    for (let y = separacion / 2; y < alto; y += separacion) {
      puntos.push({ x, y, brillo: 0 });
    }
  }
}

window.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener("mouseleave", () => {
  mouse.x = -1000;
  mouse.y = -1000;
});

window.addEventListener("resize", crearMatrizPuntos);

function animarPuntos() {
  ctxPuntos.clearRect(0, 0, ancho, alto);

  // Límite inferior visible del banner en pantalla
  const limiteBanner = bannerHeader ? bannerHeader.getBoundingClientRect().bottom : 0;

  for (let i = 0; i < puntos.length; i++) {
    const p = puntos[i];

    // No dibujar ni iluminar puntos encima del área del banner
    if (p.y < limiteBanner) continue;

    const dx = mouse.x - p.x;
    const dy = mouse.y - p.y;
    const distancia = Math.sqrt(dx * dx + dy * dy);

    let objetivo = 0;
    if (distancia < radioLuz && mouse.y >= limiteBanner) {
      objetivo = 1 - distancia / radioLuz;
    }

    p.brillo += (objetivo - p.brillo) * 0.1;

    const radio = 1.4 + p.brillo * 1.9;
    const opacidad = 0.12 + p.brillo * 0.78;

    ctxPuntos.beginPath();
    ctxPuntos.arc(p.x, p.y, radio, 0, Math.PI * 2);

    if (p.brillo > 0.02) {
      ctxPuntos.fillStyle = `rgba(0, 243, 255, ${opacidad})`;
      ctxPuntos.shadowBlur = p.brillo * 12;
      ctxPuntos.shadowColor = "rgba(0, 243, 255, 0.85)";
    } else {
      ctxPuntos.fillStyle = "rgba(148, 163, 184, 0.12)";
      ctxPuntos.shadowBlur = 0;
    }

    ctxPuntos.fill();
  }

  requestAnimationFrame(animarPuntos);
}

crearMatrizPuntos();
animarPuntos();

// =========================================================
// 2. ANIMACIONES DE ENTRADA AL HACER SCROLL
// =========================================================
const elementosAnimados = document.querySelectorAll(".animar-entrada");

const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.1 }
);

elementosAnimados.forEach((el) => observador.observe(el));

// =========================================================
// 3. EFECTO DE ESCRITURA EN EL SUBTÍTULO DEL BANNER
// =========================================================
const subtitulo = document.querySelector(".subtitulo");
if (subtitulo) {
  const textoOriginal = subtitulo.textContent.trim();
  subtitulo.textContent = "";
  let i = 0;

  function escribirTexto() {
    if (i < textoOriginal.length) {
      subtitulo.textContent += textoOriginal.charAt(i);
      i++;
      setTimeout(escribirTexto, 24);
    }
  }
  escribirTexto();
}

// =========================================================
// 4. CARRUSEL Y MODAL DE VISTA EN GRANDE DE TRABAJOS
// =========================================================
const pista = document.getElementById("carrusel-pista");
const cartas = document.querySelectorAll(".card-trabajo");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const contenedorInd = document.getElementById("carrusel-indicadores");

const modalOverlay = document.getElementById("modal-trabajo");
const modalImg = document.getElementById("modal-img");
const modalTag = document.getElementById("modal-tag");
const modalTitulo = document.getElementById("modal-titulo");
const modalDesc = document.getElementById("modal-desc");
const modalCerrar = document.getElementById("modal-cerrar");

if (pista && cartas.length > 0) {
  let indiceActual = 0;
  let indicadores = [];

  if (contenedorInd) {
    contenedorInd.innerHTML = "";
    cartas.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = idx === 0 ? "punto-ind activo" : "punto-ind";
      dot.setAttribute("aria-label", `Ir al trabajo ${idx + 1}`);
      dot.addEventListener("click", () => irACarta(idx));
      contenedorInd.appendChild(dot);
    });
    indicadores = document.querySelectorAll(".punto-ind");
  }

  function actualizarEstadoVisual(indice) {
    cartas.forEach((carta, idx) => carta.classList.toggle("activa", idx === indice));
    indicadores.forEach((dot, idx) => dot.classList.toggle("activo", idx === indice));
  }

  function irACarta(indice) {
    if (indice < 0) indice = cartas.length - 1;
    if (indice >= cartas.length) indice = 0;
    indiceActual = indice;

    const cartaObj = cartas[indiceActual];
    const pos = cartaObj.offsetLeft - (pista.clientWidth - cartaObj.clientWidth) / 2;
    pista.scrollTo({ left: pos, behavior: "smooth" });
    actualizarEstadoVisual(indiceActual);
  }

  if (btnPrev) btnPrev.addEventListener("click", () => irACarta(indiceActual - 1));
  if (btnNext) btnNext.addEventListener("click", () => irACarta(indiceActual + 1));

  // Abrir vista en grande al hacer clic en cualquier tarjeta
  cartas.forEach((carta) => {
    carta.addEventListener("click", () => {
      modalImg.src = carta.dataset.img;
      modalImg.alt = carta.dataset.titulo;
      modalTag.textContent = carta.dataset.tag;
      modalTitulo.textContent = carta.dataset.titulo;
      modalDesc.textContent = carta.dataset.desc;
      modalOverlay.classList.add("abierto");
      modalOverlay.setAttribute("aria-hidden", "false");
    });
  });
}

function cerrarModal() {
  if (!modalOverlay) return;
  modalOverlay.classList.remove("abierto");
  modalOverlay.setAttribute("aria-hidden", "true");
}

if (modalCerrar) modalCerrar.addEventListener("click", cerrarModal);
if (modalOverlay) {
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) cerrarModal();
  });
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarModal();
});

// =========================================================
// 5. REPRODUCTOR DE AUDIO ANCHO + ESPECTRO INVERTIDO (ABAJO)
// =========================================================
const audioFuente = document.getElementById("audio-fuente");
const btnPlay = document.getElementById("btn-audio-play");
const btnMute = document.getElementById("btn-audio-mute");
const sliderProgreso = document.getElementById("audio-progreso");
const textoTiempo = document.getElementById("audio-tiempo");
const canvasEspectro = document.getElementById("espectro-audio");

function formatearTiempo(seg) {
  if (!isFinite(seg)) return "0:00";
  const m = Math.floor(seg / 60);
  const s = Math.floor(seg % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

if (audioFuente && canvasEspectro) {
  const ctxAudio = canvasEspectro.getContext("2d");
  let audioCtx = null;
  let analizador = null;
  let datosFrecuencia = null;
  let webAudioActivo = false;

  function ajustarCanvasEspectro() {
    canvasEspectro.width = canvasEspectro.clientWidth;
    canvasEspectro.height = canvasEspectro.clientHeight;
  }

  ajustarCanvasEspectro();
  window.addEventListener("resize", ajustarCanvasEspectro);

  function iniciarAnalizador() {
    if (webAudioActivo || audioCtx) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      const fuente = audioCtx.createMediaElementSource(audioFuente);
      analizador = audioCtx.createAnalyser();
      analizador.fftSize = 128;
      fuente.connect(analizador);
      analizador.connect(audioCtx.destination);
      datosFrecuencia = new Uint8Array(analizador.frequencyBinCount);
      webAudioActivo = true;
    } catch (_) {
      webAudioActivo = false;
    }
  }

  audioFuente.addEventListener("loadedmetadata", () => {
    textoTiempo.textContent = `0:00 / ${formatearTiempo(audioFuente.duration)}`;
  });

  audioFuente.addEventListener("timeupdate", () => {
    if (audioFuente.duration) {
      sliderProgreso.value = (audioFuente.currentTime / audioFuente.duration) * 100;
      textoTiempo.textContent = `${formatearTiempo(audioFuente.currentTime)} / ${formatearTiempo(audioFuente.duration)}`;
    }
  });

  audioFuente.addEventListener("ended", () => {
    btnPlay.textContent = "▶";
  });

  sliderProgreso.addEventListener("input", () => {
    if (audioFuente.duration) {
      audioFuente.currentTime = (sliderProgreso.value / 100) * audioFuente.duration;
    }
  });

  btnPlay.addEventListener("click", () => {
    iniciarAnalizador();
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (audioFuente.paused) {
      audioFuente.play();
      btnPlay.textContent = "❚❚";
    } else {
      audioFuente.pause();
      btnPlay.textContent = "▶";
    }
  });

  btnMute.addEventListener("click", () => {
    audioFuente.muted = !audioFuente.muted;
    btnMute.textContent = audioFuente.muted ? "🔇" : "🔊";
  });

  // Dibujo del espectro invertido (cuelga hacia abajo desde la barra de audio)
  function dibujarEspectroInvertido() {
    requestAnimationFrame(dibujarEspectroInvertido);

    const w = canvasEspectro.width;
    const h = canvasEspectro.height;
    ctxAudio.clearRect(0, 0, w, h);

    const totalBarras = 64;
    const espacio = 3;
    const anchoBarra = Math.max(2, (w - espacio * (totalBarras + 1)) / totalBarras);
    const sonando = !audioFuente.paused;

    if (webAudioActivo && sonando) {
      analizador.getByteFrequencyData(datosFrecuencia);
    }

    const ahora = performance.now() * 0.005;

    for (let i = 0; i < totalBarras; i++) {
      let intensidad = 0;

      if (sonando) {
        if (webAudioActivo && datosFrecuencia) {
          intensidad = (datosFrecuencia[i % datosFrecuencia.length] || 0) / 255;
        } else {
          // Onda armónica reactiva si se abre en modo local sin servidor
          const onda = Math.sin(ahora + i * 0.35) * 0.5 + 0.5;
          const envolvente = Math.sin((i / totalBarras) * Math.PI);
          intensidad = onda * envolvente * 0.85;
        }
      }

      const alturaBarra = sonando ? Math.max(6, intensidad * (h - 6)) : 4;
      const x = espacio + i * (anchoBarra + espacio);

      // Gradiente arcoíris neón de izquierda a derecha
      const hue = 190 + (i / totalBarras) * 150;
      ctxAudio.fillStyle = sonando
        ? `hsla(${hue}, 95%, 60%, 0.9)`
        : "rgba(0, 243, 255, 0.22)";

      // Invertido: y = 0 para que crezca hacia abajo desde la barra del reproductor
      ctxAudio.beginPath();
      ctxAudio.roundRect(x, 0, anchoBarra, alturaBarra, [0, 0, 3, 3]);
      ctxAudio.fill();
    }
  }

  dibujarEspectroInvertido();
}

// =========================================================
// 6. FORMULARIO DEMOSTRATIVO
// =========================================================
const formErick = document.getElementById("form-erick");
const estadoEnvio = document.getElementById("estado-envio");

if (formErick) {
  formErick.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const nombre = document.getElementById("nombre").value;
    const modulo = document.getElementById("tipo").value;
    estadoEnvio.textContent =
      `>> TRANSMISIÓN COMPLETADA: Gracias, ${nombre}. Consulta registrada para [${modulo}].`;
    formErick.reset();
  });
}