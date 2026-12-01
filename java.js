const proyectos = [
  {
    src: "/imagenes/Anthony Trabajos/cosa1.jpeg",
    caption: "PROYECTO 01 — CONCURSO CORTOS 2D Y 3D"
  },
  {
    src: "/imagenes/Anthony Trabajos/cosa2.jpeg",
    caption: "PROYECTO 02 — COLLAGE WONG KAR WAI"
  },
  {
    src: "/imagenes/Erick Trabajos/Illustrator2.jpg",
    caption: "PROYECTO 03 — TABLERO MUKOMA"
  },
  {
    src: "/imagenes/Mimi Trabajos/a1.jpeg",
    caption: "PROYECTO 04 — IDENTIDAD MURAY"
  }
];

let indiceActual = 0;

const imgProyecto = document.getElementById("proyecto-rotativo");
const captionProyecto = document.getElementById("proyecto-caption");
const btnPrev = document.getElementById("prev-proyecto");
const btnNext = document.getElementById("next-proyecto");

function mostrarProyecto(nuevoIndice) {
  if (!imgProyecto) return;
  indiceActual = (nuevoIndice + proyectos.length) % proyectos.length;
  imgProyecto.src = proyectos[indiceActual].src;
  if (captionProyecto) {
    captionProyecto.textContent = proyectos[indiceActual].caption;
  }
}

btnPrev?.addEventListener("click", () => {
  mostrarProyecto(indiceActual - 1);
});

btnNext?.addEventListener("click", () => {
  mostrarProyecto(indiceActual + 1);
});

// Rotación automática cada 3 segundos
setInterval(() => {
  mostrarProyecto(indiceActual + 1);
}, 3000);