{
  // =========================================================
  // CANVAS 2D: PISO DE MALLA PERSPECTIVA + SILUETA BAILANDO
  // =========================================================
  const canvasErick = document.getElementById("lienzo-erick");
  const ctx = canvasErick.getContext("2d");

  // Variaciones cromáticas por paleta (el personaje siempre permanece negro)
  const temasPaleta1 = [
    { cieloTop: "#050714", cieloHorizonte: "#1e1b4b", lineaMalla: "#2dd4bf", glowMalla: "rgba(45, 212, 191, 0.75)", sol: "#ffaa4c" },
    { cieloTop: "#070a18", cieloHorizonte: "#31102f", lineaMalla: "#ff6b4a", glowMalla: "rgba(255, 107, 74, 0.75)", sol: "#ffd166" },
    { cieloTop: "#040b16", cieloHorizonte: "#0f2942", lineaMalla: "#38bdf8", glowMalla: "rgba(56, 189, 248, 0.75)", sol: "#2dd4bf" }
  ];

  const temasPaleta2 = [
    { cieloTop: "#060412", cieloHorizonte: "#2e1065", lineaMalla: "#a855f7", glowMalla: "rgba(168, 85, 247, 0.85)", sol: "#00f3ff" },
    { cieloTop: "#090414", cieloHorizonte: "#4c0519", lineaMalla: "#ff2a85", glowMalla: "rgba(255, 42, 133, 0.85)", sol: "#c084fc" },
    { cieloTop: "#040814", cieloHorizonte: "#161e4a", lineaMalla: "#00f3ff", glowMalla: "rgba(0, 243, 255, 0.85)", sol: "#ff2a85" }
  ];

  let grupoActual = temasPaleta1;
  let indiceColor = 0;
  let tema = grupoActual[indiceColor];

  // Estado de la silueta humana negra (3 poses de baile + desplazamiento izquierda -> derecha)
  let poseActual = 0; // 0, 1, 2
  let posX = 160;
  const velocidadX = 1.45;
  let desplazamientoMalla = 0;

  function dibujarEscenario() {
    const w = canvasErick.width;
    const h = canvasErick.height;
    const horizonteY = h * 0.56;

    // 1. Cielo oscuro con degradado hacia el horizonte
    const gradCielo = ctx.createLinearGradient(0, 0, 0, horizonteY);
    gradCielo.addColorStop(0, tema.cieloTop);
    gradCielo.addColorStop(1, tema.cieloHorizonte);
    ctx.fillStyle = gradCielo;
    ctx.fillRect(0, 0, w, horizonteY);

    // Resplandor ambiental en el horizonte
    const halo = ctx.createRadialGradient(w * 0.5, horizonteY, 10, w * 0.5, horizonteY, w * 0.45);
    halo.addColorStop(0, tema.glowMalla);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, horizonteY);

    // 2. Suelo base oscuro
    ctx.fillStyle = "#04050c";
    ctx.fillRect(0, horizonteY, w, h - horizonteY);

    // 3. Piso de malla perspectiva neón (cambia de color con cada composición)
    ctx.save();
    ctx.strokeStyle = tema.lineaMalla;
    ctx.shadowColor = tema.glowMalla;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.8;

    // Línea principal del horizonte
    ctx.beginPath();
    ctx.moveTo(0, horizonteY);
    ctx.lineTo(w, horizonteY);
    ctx.stroke();

    // Líneas verticales en perspectiva desde el punto de fuga central
    const puntoFugaX = w * 0.5;
    const numColumnas = 18;
    for (let i = -numColumnas; i <= numColumnas; i++) {
      const xArriba = puntoFugaX + i * 32;
      const xAbajo = puntoFugaX + i * 115;
      ctx.beginPath();
      ctx.moveTo(xArriba, horizonteY);
      ctx.lineTo(xAbajo, h);
      ctx.stroke();
    }

    // Líneas horizontales con perspectiva acelerada
    const numFilas = 10;
    for (let j = 0; j < numFilas; j++) {
      const t = ((j + desplazamientoMalla) % numFilas) / numFilas;
      const yFila = horizonteY + Math.pow(t, 1.85) * (h - horizonteY);
      ctx.globalAlpha = 0.25 + t * 0.75;
      ctx.beginPath();
      ctx.moveTo(0, yFila);
      ctx.lineTo(w, yFila);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Dibuja una extremidad articulada sólida para formar una silueta humana limpia
  function trazarExtremidad(x1, y1, x2, y2, grosor) {
    ctx.lineWidth = grosor;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function dibujarSiluetaBailarin(x, yPiso, pose, tiempo) {
    ctx.save();
    ctx.translate(x, yPiso);

    // Rebote rítmico sutil
    const rebote = Math.abs(Math.sin(tiempo * 0.006)) * 6;
    ctx.translate(0, -rebote);

    // Sombra proyectada en el piso de malla
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.beginPath();
    ctx.ellipse(0, rebote + 4, 42, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Silueta humana estrictamente negra (#050508) con contorno sutil para contraste
    ctx.fillStyle = "#050508";
    ctx.strokeStyle = "#050508";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255, 255, 255, 0.22)";
    ctx.shadowBlur = 4;

    if (pose === 0) {
      // POSE DE BAILE 1: Groove Disco (brazo derecho arriba diagonal, pierna izquierda flexionada)
      // Cabeza
      ctx.beginPath();
      ctx.arc(4, -162, 16, 0, Math.PI * 2);
      ctx.fill();

      // Torso estilizado
      ctx.beginPath();
      ctx.moveTo(-16, -138);
      ctx.lineTo(20, -142);
      ctx.lineTo(14, -84);
      ctx.lineTo(-14, -84);
      ctx.closePath();
      ctx.fill();

      // Brazo derecho levantado
      trazarExtremidad(18, -138, 44, -168, 12);
      trazarExtremidad(44, -168, 62, -196, 10);

      // Brazo izquierdo en cadera
      trazarExtremidad(-15, -135, -36, -110, 12);
      trazarExtremidad(-36, -110, -16, -90, 10);

      // Pierna derecha apoyo
      trazarExtremidad(8, -84, 14, -42, 15);
      trazarExtremidad(14, -42, 18, 0, 13);

      // Pierna izquierda paso de baile
      trazarExtremidad(-8, -84, -28, -46, 15);
      trazarExtremidad(-28, -46, -16, -4, 13);

    } else if (pose === 1) {
      // POSE DE BAILE 2: Hip-Hop Open Wave (brazos abiertos dinámicos, rodillas semiflexionadas)
      // Cabeza
      ctx.beginPath();
      ctx.arc(-4, -156, 16, 0, Math.PI * 2);
      ctx.fill();

      // Torso inclinado
      ctx.beginPath();
      ctx.moveTo(-22, -134);
      ctx.lineTo(16, -134);
      ctx.lineTo(14, -80);
      ctx.lineTo(-16, -80);
      ctx.closePath();
      ctx.fill();

      // Brazo izquierdo extendido en onda
      trazarExtremidad(-20, -130, -52, -142, 12);
      trazarExtremidad(-52, -142, -76, -124, 10);

      // Brazo derecho extendido en onda
      trazarExtremidad(15, -130, 48, -118, 12);
      trazarExtremidad(48, -118, 72, -138, 10);

      // Piernas abiertas en ritmo
      trazarExtremidad(-10, -80, -32, -40, 15);
      trazarExtremidad(-32, -40, -38, 0, 13);

      trazarExtremidad(10, -80, 30, -40, 15);
      trazarExtremidad(30, -40, 36, 0, 13);

    } else {
      // POSE DE BAILE 3: Freeze / Popping Pose (inclinación estilizada y brazo cruzado)
      // Cabeza
      ctx.beginPath();
      ctx.arc(14, -156, 16, 0, Math.PI * 2);
      ctx.fill();

      // Torso inclinado hacia adelante
      ctx.beginPath();
      ctx.moveTo(-10, -134);
      ctx.lineTo(26, -130);
      ctx.lineTo(12, -80);
      ctx.lineTo(-16, -82);
      ctx.closePath();
      ctx.fill();

      // Brazo delantero apuntando
      trazarExtremidad(24, -128, 56, -120, 12);
      trazarExtremidad(56, -120, 82, -126, 10);

      // Brazo trasero equilibrando
      trazarExtremidad(-10, -132, -38, -148, 12);
      trazarExtremidad(-38, -148, -56, -132, 10);

      // Pierna trasera extendida
      trazarExtremidad(-10, -82, -34, -42, 15);
      trazarExtremidad(-34, -42, -46, 0, 13);

      // Pierna delantera flexionada
      trazarExtremidad(8, -80, 34, -44, 15);
      trazarExtremidad(34, -44, 24, 0, 13);
    }

    ctx.restore();
  }

  function generarNuevaComposicion() {
    // Cambiar al siguiente color dentro de la paleta activa
    indiceColor = (indiceColor + 1) % grupoActual.length;
    tema = grupoActual[indiceColor];

    // Cambiar a la siguiente pose de baile (3 poses) y avanzar/reiniciar recorrido izquierda -> derecha
    poseActual = (poseActual + 1) % 3;
    posX += 110;
    if (posX > canvasErick.width - 120) {
      posX = 120;
    }
  }

  function animarCanvas(tiempo) {
    // Movimiento continuo suave de izquierda a derecha sobre el piso de malla
    posX += velocidadX;
    if (posX > canvasErick.width + 70) {
      posX = -70;
    }

    // Desplazamiento sutil de la malla perspectiva
    desplazamientoMalla = (desplazamientoMalla + 0.025) % 10;

    dibujarEscenario();
    dibujarSiluetaBailarin(posX, canvasErick.height * 0.86, poseActual, tiempo);

    requestAnimationFrame(animarCanvas);
  }

  document.getElementById("btn-erick-generar").addEventListener("click", generarNuevaComposicion);

  document.getElementById("btn-erick-paleta-1").addEventListener("click", () => {
    grupoActual = temasPaleta1;
    indiceColor = 0;
    tema = grupoActual[indiceColor];
  });

  document.getElementById("btn-erick-paleta-2").addEventListener("click", () => {
    grupoActual = temasPaleta2;
    indiceColor = 0;
    tema = grupoActual[indiceColor];
  });

  document.getElementById("btn-erick-png").addEventListener("click", () => {
    const enlace = document.createElement("a");
    enlace.download = "Erick_Sanchez_Canvas2D.png";
    enlace.href = canvasErick.toDataURL("image/png");
    enlace.click();
  });

  requestAnimationFrame(animarCanvas);
}