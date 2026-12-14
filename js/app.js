document.addEventListener("DOMContentLoaded", () => {
  const CLAVE_SECCION = "recicla_facil_seccion_activa";
  const enlaces = document.querySelectorAll("nav a");
  const secciones = document.querySelectorAll("main > section");

  function guardarSeccion(idSeccion) {
    try {
      localStorage.setItem(CLAVE_SECCION, idSeccion);
    } catch (_) {
      // Ignorar si el almacenamiento local no está disponible
    }
  }

  function leerSeccionGuardada() {
    try {
      return localStorage.getItem(CLAVE_SECCION);
    } catch (_) {
      return null;
    }
  }

  function mostrarSeccion(idDestino) {
    const existeSeccion = Array.from(secciones).some((sec) => sec.id === idDestino);
    const destinoFinal = existeSeccion ? idDestino : "inicio";

    secciones.forEach((seccion) => {
      if (seccion.id === destinoFinal) {
        seccion.style.display = "block";
      } else {
        seccion.style.display = "none";
      }
    });

    enlaces.forEach((enlace) => {
      const destino = (enlace.getAttribute("href") || "").replace("#", "");
      enlace.classList.toggle("activo", destino === destinoFinal);
    });

    guardarSeccion(destinoFinal);

    if (destinoFinal === "indicadores") {
      dibujarGraficoTendencia();
    }
  }

  enlaces.forEach((enlace) => {
    enlace.addEventListener("click", (evento) => {
      const href = enlace.getAttribute("href");
      if (href && href.startsWith("#")) {
        evento.preventDefault();
        mostrarSeccion(href.replace("#", ""));
      }
    });
  });

  if (secciones.length > 0) {
    const seccionGuardada = leerSeccionGuardada();
    mostrarSeccion(seccionGuardada || "inicio");
  }

  const infoCanecas = {
    verde: {
      titulo: "Residuos orgánicos aprovechables (Verde)",
      descripcion: "Restos de origen biológico que pueden transformarse en abono o compostaje.",
      items: [
        "Restos de comida cruda o cocinada (sin exceso de grasa).",
        "Cáscaras de frutas, verduras y borra de café.",
        "Hojarasca, ramas pequeñas y residuos de poda."
      ]
    },
    negro: {
      titulo: "Residuos no aprovechables (Negro)",
      descripcion: "Materiales que no se pueden reciclar fácilmente y van a disposición final.",
      items: [
        "Papel higiénico, servilletas y papeles sucios o engrasados.",
        "Empaques metalizados o contaminados con alimentos.",
        "Colillas, icopor sucio o residuos de barrido."
      ]
    },
    blanco: {
      titulo: "Residuos aprovechables (Blanco)",
      descripcion: "Materiales limpios y secos que pueden reincorporarse a procesos productivos.",
      items: [
        "Plástico (botellas PET, envases limpios).",
        "Vidrio, metales, papel y cartón secos.",
        "Evita depositar residuos húmedos o con restos de comida."
      ]
    }
  };

  const botonesCaneca = document.querySelectorAll(".botones-caneca:not(.botones-reto) .btn-caneca");
  const tituloCaneca = document.getElementById("titulo-caneca");
  const descripcionCaneca = document.getElementById("descripcion-caneca");
  const listaCaneca = document.getElementById("lista-caneca");

  botonesCaneca.forEach((boton) => {
    boton.addEventListener("click", () => {
      const tipo = boton.getAttribute("data-caneca");
      const datos = infoCanecas[tipo];
      if (!datos) return;

      botonesCaneca.forEach((b) => b.classList.remove("activa"));
      boton.classList.add("activa");

      if (tituloCaneca) tituloCaneca.textContent = datos.titulo;
      if (descripcionCaneca) descripcionCaneca.textContent = datos.descripcion;
      if (listaCaneca) {
        listaCaneca.innerHTML = datos.items.map((item) => `<li>${item}</li>`).join("");
      }
    });
  });

  /* Gráfico de tendencia en <canvas> sin librerías externas */
  function dibujarGraficoTendencia() {
    const canvas = document.getElementById("graficoTendencia");
    if (!canvas || !canvas.getContext) return;

    const anchoCss = canvas.clientWidth || 760;
    const altoCss = canvas.clientHeight || 230;
    if (anchoCss <= 0 || altoCss <= 0) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    canvas.width = anchoCss * dpr;
    canvas.height = altoCss * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, anchoCss, altoCss);

    const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
    const seriePrincipal = [140, 175, 165, 215, 205, 250];
    const serieSecundaria = [95, 120, 115, 145, 150, 180];

    const padLeft = 42;
    const padRight = 24;
    const padTop = 24;
    const padBottom = 34;
    const areaAncho = anchoCss - padLeft - padRight;
    const areaAlto = altoCss - padTop - padBottom;
    const maxValor = 280;

    ctx.strokeStyle = "#e2f0e7";
    ctx.lineWidth = 1;
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillStyle = "#3d5a48";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 4; i++) {
      const valor = Math.round((maxValor / 4) * i);
      const y = padTop + areaAlto - (i / 4) * areaAlto;

      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(anchoCss - padRight, y);
      ctx.stroke();

      ctx.fillText(String(valor), padLeft - 8, y);
    }

    const puntosPrincipales = [];
    const puntosSecundarios = [];

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    meses.forEach((mes, idx) => {
      const x =
        meses.length === 1
          ? padLeft + areaAncho / 2
          : padLeft + (idx / (meses.length - 1)) * areaAncho;

      const y1 = padTop + areaAlto - (seriePrincipal[idx] / maxValor) * areaAlto;
      const y2 = padTop + areaAlto - (serieSecundaria[idx] / maxValor) * areaAlto;

      puntosPrincipales.push({ x, y: y1 });
      puntosSecundarios.push({ x, y: y2 });

      ctx.fillStyle = "#3d5a48";
      ctx.fillText(mes, x, padTop + areaAlto + 10);
    });

    ctx.beginPath();
    ctx.strokeStyle = "#6c8f79";
    ctx.lineWidth = 2.2;
    puntosSecundarios.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = "#1b6b3a";
    ctx.lineWidth = 3;
    puntosPrincipales.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    puntosPrincipales.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#124927";
      ctx.fill();
    });
  }

  dibujarGraficoTendencia();
  window.addEventListener("resize", dibujarGraficoTendencia);

  /* Simulador de indicadores y llenado de canecas */
  const datosInicialesIndicadores = [
    {
      caneca: "Caneca Verde",
      tipoResiduo: "Orgánicos aprovechables",
      llenado: 75
    },
    {
      caneca: "Caneca Negra",
      tipoResiduo: "No aprovechables",
      llenado: 40
    },
    {
      caneca: "Caneca Blanca",
      tipoResiduo: "Aprovechables (plástico, cartón, papel, vidrio, metal)",
      llenado: 90
    }
  ];

  let estadoIndicadores = datosInicialesIndicadores.map((item) => ({ ...item }));

  const cuerpoTablaIndicadores = document.querySelector("#indicadores tbody");
  const selectPuntoSim = document.getElementById("sim-punto");
  const selectEventoSim = document.getElementById("sim-evento");
  const btnSimularEvento = document.getElementById("btn-simular-evento");
  const btnResetIndicadores = document.getElementById("btn-reset-indicadores");
  const textoLogSimulador = document.getElementById("texto-log-simulador");

  function obtenerEstadoLlenado(porcentaje) {
    if (porcentaje >= 85) {
      return { texto: "Alerta de recolección", clase: "estado-alerta" };
    }
    return { texto: "Operativo", clase: "estado-operativo" };
  }

  function renderizarTablaIndicadores() {
    if (!cuerpoTablaIndicadores) return;

    cuerpoTablaIndicadores.innerHTML = estadoIndicadores
      .map((fila) => {
        const estado = obtenerEstadoLlenado(fila.llenado);
        const porcentajeSeguro = Math.max(0, Math.min(100, fila.llenado));
        return `
          <tr>
            <td>${fila.caneca}</td>
            <td>${fila.tipoResiduo}</td>
            <td>
              <div class="barra-llenado-wrap">
                <div class="barra-llenado-fondo">
                  <div class="barra-llenado-relleno" style="width: ${porcentajeSeguro}%;"></div>
                </div>
                <span class="texto-porcentaje">${porcentajeSeguro}%</span>
              </div>
            </td>
            <td><span class="estado-badge ${estado.clase}">${estado.texto}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  if (btnSimularEvento && selectPuntoSim && selectEventoSim) {
    renderizarTablaIndicadores();

    btnSimularEvento.addEventListener("click", () => {
      const indice = Number(selectPuntoSim.value);
      const evento = selectEventoSim.value;
      const canecaActual = estadoIndicadores[indice];
      if (!canecaActual) return;

      const deltas = {
        organico: { cambio: 10, detalle: "Sensor IoT e IA detectaron residuo orgánico (+10%)." },
        "no-aprovechable": { cambio: 8, detalle: "Sensor IoT e IA detectaron residuo no aprovechable (+8%)." },
        aprovechable: { cambio: 15, detalle: "Sensor IoT e IA detectaron residuo aprovechable (+15%)." },
        recolectar: { cambio: -canecaActual.llenado, detalle: "Recolección completada: la caneca quedó vacía (0%)." }
      };

      const configEvento = deltas[evento];
      if (!configEvento) return;

      canecaActual.llenado = Math.max(0, Math.min(100, canecaActual.llenado + configEvento.cambio));

      renderizarTablaIndicadores();

      const estadoActual = obtenerEstadoLlenado(canecaActual.llenado);
      if (textoLogSimulador) {
        textoLogSimulador.textContent = `${canecaActual.caneca}: ${configEvento.detalle} Nivel actual: ${canecaActual.llenado}% (${estadoActual.texto}).`;
      }
    });
  }

  if (btnResetIndicadores) {
    btnResetIndicadores.addEventListener("click", () => {
      estadoIndicadores = datosInicialesIndicadores.map((item) => ({ ...item }));
      renderizarTablaIndicadores();
      if (textoLogSimulador) {
        textoLogSimulador.textContent = "Indicadores restablecidos a los valores iniciales de muestra.";
      }
    });
  }

  /* Simulador / Reto rápido con orden aleatorio */
  const retosResiduos = [
    {
      nombre: "Cáscaras de frutas y verduras",
      correcta: "verde",
      explicacion: "Van en la Caneca Verde porque son residuos orgánicos aprovechables para compostaje o abono."
    },
    {
      nombre: "Servilletas sucias o papel higiénico usado",
      correcta: "negro",
      explicacion: "Van en la Caneca Negra porque son residuos no aprovechables y no se pueden reciclar."
    },
    {
      nombre: "Botella PET limpia y seca",
      correcta: "blanco",
      explicacion: "Va en la Caneca Blanca porque es un material aprovechable limpio y seco."
    },
    {
      nombre: "Restos de comida y borra de café",
      correcta: "verde",
      explicacion: "Van en la Caneca Verde como residuos orgánicos aprovechables."
    },
    {
      nombre: "Empaques metalizados o icopor sucio",
      correcta: "negro",
      explicacion: "Van en la Caneca Negra porque van a disposición final."
    },
    {
      nombre: "Cartón y papel secos sin grasa",
      correcta: "blanco",
      explicacion: "Van en la Caneca Blanca porque son aprovechables limpios y secos."
    },
    {
      nombre: "Hojarasca, ramas pequeñas y residuos de poda",
      correcta: "verde",
      explicacion: "Van en la Caneca Verde porque son residuos de origen biológico aprovechables."
    },
    {
      nombre: "Latas de bebida o envases de vidrio limpios",
      correcta: "blanco",
      explicacion: "Van en la Caneca Blanca porque son materiales reciclables limpios y secos."
    },
    {
      nombre: "Colillas de cigarrillo o residuos de barrido",
      correcta: "negro",
      explicacion: "Van en la Caneca Negra porque no son aprovechables y van a disposición final."
    }
  ];

  let indiceReto = 0;
  let rondaActual = 1;
  let puntajeReto = 0;
  let respondidoEnRonda = false;

  const elResiduoActual = document.getElementById("residuo-actual");
  const elPuntajeReto = document.getElementById("puntaje-reto");
  const elRondaReto = document.getElementById("ronda-reto");
  const elMensajeReto = document.getElementById("mensaje-reto");
  const elResultadoReto = document.getElementById("resultado-reto");
  const botonesReto = document.querySelectorAll(".botones-reto [data-respuesta]");
  const btnSiguienteReto = document.getElementById("btn-siguiente-reto");

  function obtenerIndiceAleatorio(excluirIndice) {
    if (retosResiduos.length <= 1) return 0;
    let nuevoIndice = Math.floor(Math.random() * retosResiduos.length);
    while (nuevoIndice === excluirIndice) {
      nuevoIndice = Math.floor(Math.random() * retosResiduos.length);
    }
    return nuevoIndice;
  }

  function cargarReto(esInicial = false) {
    if (!elResiduoActual) return;
    if (esInicial) {
      indiceReto = Math.floor(Math.random() * retosResiduos.length);
    }
    const item = retosResiduos[indiceReto];
    elResiduoActual.textContent = item.nombre;
    if (elRondaReto) elRondaReto.textContent = rondaActual;
    if (elPuntajeReto) elPuntajeReto.textContent = puntajeReto;
    if (elMensajeReto) elMensajeReto.textContent = "Selecciona una caneca para comprobar tu respuesta.";
    if (elResultadoReto) elResultadoReto.classList.remove("reto-acierto", "reto-error");
    botonesReto.forEach((b) => b.blur());
    respondidoEnRonda = false;
  }

  if (botonesReto.length > 0) {
    botonesReto.forEach((boton) => {
      boton.addEventListener("click", () => {
        if (respondidoEnRonda) return;
        respondidoEnRonda = true;

        const seleccion = boton.dataset.respuesta;
        const item = retosResiduos[indiceReto];

        if (elResultadoReto) {
          elResultadoReto.classList.remove("reto-acierto", "reto-error");
        }

        if (seleccion === item.correcta) {
          puntajeReto += 10;
          if (elPuntajeReto) elPuntajeReto.textContent = puntajeReto;
          if (elResultadoReto) elResultadoReto.classList.add("reto-acierto");
          if (elMensajeReto) elMensajeReto.textContent = "¡Correcto! (+10 pts) " + item.explicacion;
        } else {
          if (elResultadoReto) elResultadoReto.classList.add("reto-error");
          if (elMensajeReto) elMensajeReto.textContent = "Casi. " + item.explicacion;
        }
      });
    });
  }

  if (btnSiguienteReto) {
    btnSiguienteReto.addEventListener("click", () => {
      indiceReto = obtenerIndiceAleatorio(indiceReto);
      rondaActual += 1;
      cargarReto(false);
    });
  }

  cargarReto(true);

  /* Formulario de contacto */
  const formContacto = document.getElementById("form-contacto");
  const cajaRespuestaContacto = document.getElementById("respuesta-contacto");
  const tituloRespuestaContacto = document.getElementById("titulo-respuesta-contacto");
  const textoRespuestaContacto = document.getElementById("texto-respuesta-contacto");

  if (formContacto) {
    formContacto.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const nombre = document.getElementById("nombre-contacto")?.value.trim() || "Usuario";
      const asunto = document.getElementById("asunto-contacto")?.value || "Consulta";

      if (cajaRespuestaContacto && tituloRespuestaContacto && textoRespuestaContacto) {
        tituloRespuestaContacto.textContent = "Registro recibido en Recicla Fácil";
        textoRespuestaContacto.textContent = `Gracias, ${nombre}. Tu solicitud sobre "${asunto}" quedó registrada para revisión del equipo.`;
        cajaRespuestaContacto.classList.remove("oculto");
      }

      formContacto.reset();
    });
  }
});
