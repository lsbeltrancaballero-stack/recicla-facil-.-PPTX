document.addEventListener("DOMContentLoaded", () => {
  const enlaces = document.querySelectorAll("nav a");
  const secciones = document.querySelectorAll("main > section");

  function mostrarSeccion(idDestino) {
    secciones.forEach((seccion) => {
      if (seccion.id === idDestino) {
        seccion.style.display = "block";
      } else {
        seccion.style.display = "none";
      }
    });

    enlaces.forEach((enlace) => {
      const destino = (enlace.getAttribute("href") || "").replace("#", "");
      enlace.classList.toggle("activo", destino === idDestino);
    });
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
    mostrarSeccion("inicio");
  }
  const infoCanecas = {
    blanco: {
      titulo: "Residuos aprovechables (Blanco)",
      descripcion: "Materiales limpios y secos que pueden reincorporarse a procesos productivos.",
      items: [
        "Plástico (botellas PET, envases limpios).",
        "Vidrio, metales, papel y cartón secos.",
        "Evita depositar residuos húmedos o con restos de comida."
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
    verde: {
      titulo: "Residuos orgánicos aprovechables (Verde)",
      descripcion: "Restos de origen biológico que pueden transformarse en abono o compostaje.",
      items: [
        "Restos de frutas, verduras y cáscaras sin cocinar en exceso.",
        "Residuos de poda, hojas secas o café.",
        "Sepáralos de plásticos y empaques para facilitar su manejo."
      ]
    }
  };

  const botonesCaneca = document.querySelectorAll(".btn-caneca");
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
});