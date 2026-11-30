// =========================================================
// 1. 9 ESTRELLAS REORGANIZADAS EN 3 ZONAS REACTIVAS AL SCROLL
// =========================================================
const gruposEstrellasIndividuales = [
  {
    contenedor: document.getElementById("rock-group-1"),
    baseTop: 4,
    baseX: 1.0,
    lado: "left",
    estrellas: [
      document.querySelector(".star-g1-a"),
      document.querySelector(".star-g1-b"),
      document.querySelector(".star-g1-c")
    ],
    tamanos: [40, 62, 98],
    angulosBase: [-12, 10, 20]
  },
  {
    contenedor: document.getElementById("rock-group-2"),
    baseTop: 45,
    baseX: 1.0,
    lado: "right",
    estrellas: [
      document.querySelector(".star-g2-a"),
      document.querySelector(".star-g2-b"),
      document.querySelector(".star-g2-c")
    ],
    tamanos: [38, 58, 94],
    angulosBase: [-8, 15, -18]
  },
  {
    contenedor: document.getElementById("rock-group-3"),
    baseTop: 76,
    baseX: 1.5,
    lado: "left",
    estrellas: [
      document.querySelector(".star-g3-a"),
      document.querySelector(".star-g3-b"),
      document.querySelector(".star-g3-c")
    ],
    tamanos: [36, 54, 90],
    angulosBase: [9, -14, 22]
  }
];

const permutaciones = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 1, 2],
  [2, 1, 0],
  [0, 2, 1],
  [1, 0, 2]
];

let ultimoPasoScroll = -1;

function actualizarEstrellasIndividuales() {
  const scrollY = window.scrollY;
  const pasoActual = Math.floor(scrollY / 200);

  if (pasoActual === ultimoPasoScroll) return;
  ultimoPasoScroll = pasoActual;

  gruposEstrellasIndividuales.forEach((grupo, idxGrupo) => {
    if (grupo.contenedor) {
      const variacionTop = ((pasoActual * 4 + idxGrupo * 6) % 7) - 3;
      const variacionX = ((pasoActual * 2 + idxGrupo) % 3) * 0.4;

      grupo.contenedor.style.top = `${grupo.baseTop + variacionTop}%`;
      if (grupo.lado === "left") {
        grupo.contenedor.style.left = `${grupo.baseX + variacionX}%`;
      } else {
        grupo.contenedor.style.right = `${grupo.baseX + variacionX}%`;
      }
    }

    const indicePermutacion = Math.abs(pasoActual + idxGrupo * 2) % permutaciones.length;
    const ordenTamanos = permutaciones[indicePermutacion];

    grupo.estrellas.forEach((estrella, idxEstrella) => {
      if (!estrella) return;

      const nuevoTamano = grupo.tamanos[ordenTamanos[idxEstrella]];
      const variacionGiro = (pasoActual + idxEstrella + idxGrupo) % 2 === 0 ? 14 : -14;
      const anguloFinal = grupo.angulosBase[idxEstrella] + variacionGiro;

      estrella.style.width = `${nuevoTamano}px`;
      estrella.style.transform = `rotate(${anguloFinal}deg)`;
    });
  });
}

window.addEventListener("scroll", actualizarEstrellasIndividuales, { passive: true });
actualizarEstrellasIndividuales();

// =========================================================
// 2. VISTA AMPLIADA (LIGHTBOX) PARA TRABAJOS
// =========================================================
const lightboxModal = document.getElementById("lightbox-modal");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxTitulo = document.getElementById("lightbox-titulo");
const lightboxEtiqueta = document.getElementById("lightbox-etiqueta");
const lightboxCerrar = document.getElementById("lightbox-cerrar");
const tarjetasAmpliables = document.querySelectorAll(".obra-ampliable");

function abrirLightbox(tarjeta) {
  if (!lightboxModal) return;

  const src = tarjeta.dataset.src || "";
  const titulo = tarjeta.dataset.titulo || "Obra seleccionada";
  const etiqueta = tarjeta.dataset.etiqueta || "PORTAFOLIO";

  lightboxImg.src = src;
  lightboxImg.alt = titulo;
  lightboxTitulo.textContent = titulo;
  lightboxEtiqueta.textContent = etiqueta;

  lightboxModal.classList.add("activo");
  lightboxModal.setAttribute("aria-hidden", "false");
}

function cerrarLightbox() {
  if (!lightboxModal) return;

  lightboxModal.classList.remove("activo");
  lightboxModal.setAttribute("aria-hidden", "true");
  lightboxImg.src = "";
}

tarjetasAmpliables.forEach((tarjeta) => {
  tarjeta.addEventListener("click", () => abrirLightbox(tarjeta));
});

if (lightboxCerrar) {
  lightboxCerrar.addEventListener("click", cerrarLightbox);
}

if (lightboxModal) {
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) {
      cerrarLightbox();
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightboxModal && lightboxModal.classList.contains("activo")) {
    cerrarLightbox();
  }
});

// =========================================================
// 3. CABEZA DEL GATO Y ONDAS AZUL/NEGRO AL RITMO DE LA MÚSICA
// =========================================================
const audioElemento = document.getElementById("audio-presentacion");
const tarjetaAudioGato = document.getElementById("tarjeta-audio-gato");
const escenarioGatoMusica = document.getElementById("escenario-gato-musica");
const estadoRitmoGato = document.getElementById("estado-ritmo-gato");

let audioCtx = null;
let analizador = null;
let datosFrecuencia = null;
let ritmoFrameId = null;

function inicializarAnalizadorAudio() {
  if (!audioElemento || audioCtx) return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    audioCtx = new AudioCtx();
    const fuente = audioCtx.createMediaElementSource(audioElemento);
    analizador = audioCtx.createAnalyser();
    analizador.fftSize = 128;
    fuente.connect(analizador);
    analizador.connect(audioCtx.destination);
    datosFrecuencia = new Uint8Array(analizador.frequencyBinCount);
  } catch (error) {
    analizador = null;
  }
}

function resetearCabezaYOndas() {
  if (!escenarioGatoMusica) return;
  escenarioGatoMusica.style.setProperty("--cabeza-rot", "0deg");
  escenarioGatoMusica.style.setProperty("--cabeza-y", "0px");
  escenarioGatoMusica.style.setProperty("--cabeza-escala", "1");
  escenarioGatoMusica.style.setProperty("--onda-escala", "1");
}

function animarCabezaYOndas(tiempoMs) {
  if (!audioElemento || audioElemento.paused || audioElemento.ended) {
    resetearCabezaYOndas();
    ritmoFrameId = null;
    return;
  }

  let nivelAudio = 0;
  if (analizador && datosFrecuencia) {
    analizador.getByteFrequencyData(datosFrecuencia);
    let suma = 0;
    const limite = Math.min(20, datosFrecuencia.length);
    for (let i = 0; i < limite; i++) {
      suma += datosFrecuencia[i];
    }
    nivelAudio = suma / (limite * 255);
  }

  // Movimiento de cabeza al ritmo (asentimiento y giro suave) + escala de ondas
  const pulso = tiempoMs * 0.012;
  const golpe = Math.abs(Math.sin(pulso));
  const rotacionCabeza = Math.sin(pulso) * (11 + nivelAudio * 10);
  const cabeceoY = -(golpe * (7 + nivelAudio * 9));
  const escalaCabeza = 1 + golpe * 0.04 + nivelAudio * 0.05;
  const escalaOndas = 0.9 + golpe * 0.25 + nivelAudio * 0.45;

  if (escenarioGatoMusica) {
    escenarioGatoMusica.style.setProperty("--cabeza-rot", `${rotacionCabeza.toFixed(1)}deg`);
    escenarioGatoMusica.style.setProperty("--cabeza-y", `${cabeceoY.toFixed(1)}px`);
    escenarioGatoMusica.style.setProperty("--cabeza-escala", escalaCabeza.toFixed(3));
    escenarioGatoMusica.style.setProperty("--onda-escala", escalaOndas.toFixed(2));
  }

  ritmoFrameId = requestAnimationFrame(animarCabezaYOndas);
}

if (audioElemento) {
  audioElemento.addEventListener("play", () => {
    inicializarAnalizadorAudio();
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (tarjetaAudioGato) {
      tarjetaAudioGato.classList.add("reproduciendo");
    }
    if (estadoRitmoGato) {
      estadoRitmoGato.textContent = "AL RITMO ♪";
    }
    if (!ritmoFrameId) {
      ritmoFrameId = requestAnimationFrame(animarCabezaYOndas);
    }
  });

  const detenerRitmo = () => {
    if (tarjetaAudioGato) {
      tarjetaAudioGato.classList.remove("reproduciendo");
    }
    if (estadoRitmoGato) {
      estadoRitmoGato.textContent = "EN PAUSA";
    }
    resetearCabezaYOndas();
  };

  audioElemento.addEventListener("pause", detenerRitmo);
  audioElemento.addEventListener("ended", detenerRitmo);
}

// Respaldo automático si el navegador no resuelve la ruta con espacio
document.querySelectorAll(".gato-musica-img, .gato-footer-img").forEach((imgGato) => {
  imgGato.addEventListener("error", function onErrorGato() {
    if (!this.dataset.reintento) {
      this.dataset.reintento = "1";
      this.src = encodeURI("img Individual/gato-musica.jpg");
    } else if (this.dataset.reintento === "1") {
      this.dataset.reintento = "2";
      this.src = "./img Individual/gato-musica.jpg";
    }
  });
});

// =========================================================
// 4. FORMULARIO DEMOSTRATIVO DE CONTACTO
// =========================================================
const formScarlet = document.getElementById("form-scarlet");
if (formScarlet) {
  formScarlet.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nombre-contacto").value;
    document.getElementById("respuesta-form").textContent =
      `¡Listo, ${nombre}! Tu mensaje de prueba fue registrado.`;
    formScarlet.reset();
  });
}