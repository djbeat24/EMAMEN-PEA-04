"use strict";

/* Fondo animado de constelaciones: estrellas que flotan y se unen con líneas */
(function () {
  const lienzo = document.getElementById("constelacion");
  if (!lienzo) return;
  const ctx = lienzo.getContext("2d");

  const DISTANCIA = 140;      // distancia máxima para unir dos estrellas
  let ancho = 0, alto = 0, estrellas = [], idAnimacion = null;

  function crearEstrellas() {
    const cantidad = Math.min(140, Math.max(40, Math.floor((ancho * alto) / 11000)));
    estrellas = [];
    for (let i = 0; i < cantidad; i++) {
      estrellas.push({
        x: Math.random() * ancho,
        y: Math.random() * alto,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        r: Math.random() * 1.6 + 0.6,
        fase: Math.random() * Math.PI * 2
      });
    }
  }

  function ajustarTamano() {
    const ratio = window.devicePixelRatio || 1;
    ancho = window.innerWidth;
    alto = window.innerHeight;
    lienzo.width = ancho * ratio;
    lienzo.height = alto * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    crearEstrellas();
    dibujar(0);
  }

  function dibujar(tiempo) {
    ctx.clearRect(0, 0, ancho, alto);

    // Líneas entre estrellas cercanas
    for (let i = 0; i < estrellas.length; i++) {
      for (let j = i + 1; j < estrellas.length; j++) {
        const dx = estrellas[i].x - estrellas[j].x;
        const dy = estrellas[i].y - estrellas[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < DISTANCIA) {
          ctx.strokeStyle = "rgba(255,255,255," + (0.35 * (1 - d / DISTANCIA)).toFixed(3) + ")";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(estrellas[i].x, estrellas[i].y);
          ctx.lineTo(estrellas[j].x, estrellas[j].y);
          ctx.stroke();
        }
      }
    }

    // Estrellas con brillo suave
    estrellas.forEach((e) => {
      const brillo = 0.6 + 0.4 * Math.sin(tiempo / 900 + e.fase);
      ctx.fillStyle = "rgba(255,255,255," + brillo.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function mover() {
    estrellas.forEach((e) => {
      e.x += e.vx;
      e.y += e.vy;
      if (e.x < 0 || e.x > ancho) e.vx *= -1;
      if (e.y < 0 || e.y > alto) e.vy *= -1;
    });
  }

  function animar(tiempo) {
    mover();
    dibujar(tiempo);
    idAnimacion = requestAnimationFrame(animar);
  }

  window.addEventListener("resize", ajustarTamano);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(idAnimacion);
      idAnimacion = null;
    } else if (idAnimacion === null) {
      idAnimacion = requestAnimationFrame(animar);
    }
  });

  ajustarTamano();
  idAnimacion = requestAnimationFrame(animar);
})();