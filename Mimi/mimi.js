/* =====================================
   1. FILTRO DE GALERÍA (SELECTED WORKS)
====================================== */
const filters = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");

filters.forEach(filter => {
    filter.addEventListener("click", () => {
        filters.forEach(button => button.classList.remove("active"));
        filter.classList.add("active");

        const category = filter.dataset.filter;

        projects.forEach(project => {
            const matches = category === "all" || project.dataset.category === category;
            project.classList.toggle("hidden", !matches);
        });
    });
});


/* =====================================
   2. CYBER GRAPHIC LAB (CANVAS)
====================================== */
const canvas = document.getElementById("sigilCanvas");
const generateButton = document.getElementById("generate");
const saveButton = document.getElementById("savePNG");

if (canvas) {
    const ctx = canvas.getContext("2d");
    const W = 1000;
    const H = 700;
    const pinks = ["#ff1493", "#e6008f", "#ff4db8", "#ff8ccc", "#c90078"];

    canvas.width = W;
    canvas.height = H;

    const random = (min, max) => Math.random() * (max - min) + min;
    const color = () => pinks[Math.floor(Math.random() * pinks.length)];

    function drawStar(x, y, size, rotation = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.2, -size * 0.2);
        ctx.lineTo(size, 0);
        ctx.lineTo(size * 0.2, size * 0.2);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.2, size * 0.2);
        ctx.lineTo(-size, 0);
        ctx.lineTo(-size * 0.2, -size * 0.2);
        ctx.closePath();

        ctx.fillStyle = color();
        ctx.shadowColor = "#ff1493";
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.restore();
        ctx.shadowBlur = 0;
    }

    function drawCircle(x, y, radius) {
        const rings = Math.floor(random(2, 5));
        for (let i = 0; i < rings; i++) {
            const currentRadius = radius - i * 12;
            if (currentRadius <= 0) continue;
            ctx.beginPath();
            ctx.arc(x, y, currentRadius, 0, Math.PI * 2);
            ctx.strokeStyle = color();
            ctx.lineWidth = random(2, 5);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = color();
        ctx.fill();
    }

    function drawOrbit() {
        const x = random(100, W - 100);
        const y = random(100, H - 100);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(random(-0.7, 0.7));
        ctx.beginPath();
        ctx.ellipse(0, 0, random(100, 280), random(15, 65), 0, 0, Math.PI * 2);
        ctx.strokeStyle = color();
        ctx.lineWidth = random(1, 4);
        ctx.stroke();
        ctx.restore();
    }

    function drawCurve() {
        ctx.beginPath();
        ctx.moveTo(random(-100, W), random(0, H));
        ctx.bezierCurveTo(
            random(0, W), random(0, H),
            random(0, W), random(0, H),
            random(0, W), random(0, H)
        );
        ctx.strokeStyle = color();
        ctx.lineWidth = random(1, 3);
        ctx.globalAlpha = 0.8;
        ctx.stroke();
        ctx.globalAlpha = 1;
    }

    function drawHalftone(x, y, radius) {
        const spacing = 13;
        for (let row = -radius; row < radius; row += spacing) {
            for (let col = -radius; col < radius; col += spacing) {
                const distance = Math.sqrt(row * row + col * col);
                if (distance < radius) {
                    const alpha = 1 - distance / radius;
                    ctx.beginPath();
                    ctx.arc(x + col, y + row, random(1.5, 4) * alpha, 0, Math.PI * 2);
                    ctx.fillStyle = color();
                    ctx.globalAlpha = alpha * 0.8;
                    ctx.fill();
                }
            }
        }
        ctx.globalAlpha = 1;
    }

    function drawCross(x, y, size) {
        ctx.beginPath();
        ctx.moveTo(x - size, y);
        ctx.lineTo(x + size, y);
        ctx.moveTo(x, y - size);
        ctx.lineTo(x, y + size);
        ctx.strokeStyle = "#ff4db8";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, size * 0.2, 0, Math.PI * 2);
        ctx.stroke();
    }

    function generateDesign() {
        ctx.fillStyle = "#050505";
        ctx.fillRect(0, 0, W, H);

        for (let i = 0; i < 5; i++) drawHalftone(random(0, W), random(0, H), random(70, 180));
        for (let i = 0; i < 12; i++) drawCurve();
        for (let i = 0; i < 9; i++) drawOrbit();
        for (let i = 0; i < 9; i++) drawCircle(random(60, W - 60), random(60, H - 60), random(18, 65));
        for (let i = 0; i < 18; i++) drawStar(random(30, W - 30), random(30, H - 30), random(7, 28), random(0, Math.PI));
        for (let i = 0; i < 20; i++) drawCross(random(20, W - 20), random(20, H - 20), random(5, 20));

        for (let i = 0; i < 100; i++) {
            ctx.beginPath();
            ctx.arc(random(0, W), random(0, H), random(1, 3), 0, Math.PI * 2);
            ctx.fillStyle = color();
            ctx.fill();
        }
    }

    generateDesign();

    generateButton?.addEventListener("click", generateDesign);

    saveButton?.addEventListener("click", () => {
        const link = document.createElement("a");
        link.download = "cyber-graphic.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}


/* =====================================
   3. VISOR DE IMÁGENES (MODAL)
====================================== */
const modal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const closeModal = document.querySelector(".close-modal");
const expandableImages = document.querySelectorAll(".expand-image, .project-image img");

expandableImages.forEach(img => {
    img.addEventListener("click", () => {
        if (!modal || !modalImage) return;
        modalImage.src = img.src;
        modalImage.alt = img.alt;
        modal.classList.add("active");
    });
});

function closeImageModal() {
    if (!modal || !modalImage) return;
    modal.classList.remove("active");
    modalImage.src = "";
}

closeModal?.addEventListener("click", closeImageModal);
modal?.addEventListener("click", event => {
    if (event.target === modal) closeImageModal();
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeImageModal();
});


/* =====================================
   4. FORMULARIO DE CONTACTO
====================================== */
const contactForm = document.getElementById("contactForm");
const formResponse = document.getElementById("formResponse");

contactForm?.addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    if (formResponse) {
        formResponse.textContent = `¡Gracias, ${name}! Tu mensaje ha sido registrado en esta página.`;
    }
    contactForm.reset();
});


/* =====================================
   5. REPRODUCTOR Y PARTÍCULAS MUSICALES
====================================== */
const portfolioAudio = document.getElementById("portfolioAudio");
const musicToggle = document.getElementById("musicToggle");

if (portfolioAudio && musicToggle) {
    const symbols = ["✮", "⋆", "˙", "₊", "⊹", "ೃ", "࿔", "*:･", "˚", "꩜", "｡"];
    let particleInterval = null;

    function createMusicParticle() {
        const particle = document.createElement("span");
        particle.className = "music-particle";
        particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];

        const buttonPosition = musicToggle.getBoundingClientRect();
        particle.style.left = buttonPosition.left + buttonPosition.width / 2 + (Math.random() - 0.5) * 70 + "px";
        particle.style.top = buttonPosition.top + buttonPosition.height / 2 + (Math.random() - 0.5) * 30 + "px";

        particle.style.setProperty("--move-x", (Math.random() - 0.5) * 300 + "px");
        particle.style.setProperty("--move-y", (-100 - Math.random() * 250) + "px");
        particle.style.setProperty("--rotation", (Math.random() * 120 - 60) + "deg");
        particle.style.fontSize = (18 + Math.random() * 25) + "px";

        document.body.appendChild(particle);
        particle.addEventListener("animationend", () => particle.remove());
    }

    function stopParticles() {
        clearInterval(particleInterval);
        particleInterval = null;
    }

    musicToggle.addEventListener("click", async () => {
        if (portfolioAudio.paused) {
            try {
                await portfolioAudio.play();
                musicToggle.textContent = "꩜ PAUSE MUSIC";
                createMusicParticle();
                particleInterval = setInterval(createMusicParticle, 250);
            } catch (error) {
                musicToggle.textContent = "AUDIO NOT FOUND";
                console.error("Verifica que exista ./trabajosmimi/audio/tema2.mp3", error);
            }
        } else {
            portfolioAudio.pause();
            musicToggle.textContent = "꩜ PLAY MUSIC";
            stopParticles();
        }
    });

    portfolioAudio.addEventListener("ended", () => {
        musicToggle.textContent = "꩜ PLAY MUSIC";
        stopParticles();
    });
}