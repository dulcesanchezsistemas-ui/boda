// =========================================
// 1. AJUSTES
// =========================================
const INICIO_CANCION = 0;   // segundo donde empieza la canción (ej. 45 = desde el 0:45)

// =========================================
// 2. ELEMENTOS DEL HTML
// =========================================
const entrada   = document.getElementById("entrada");
const cancion   = document.getElementById("cancion");
const btnMusica = document.getElementById("btnMusica");

document.body.classList.add("bloqueado");

// =========================================
// 3. NOMBRE DEL INVITADO DESDE EL LINK
//    Ejemplo: index.html?para=Familia López&personas=4
// =========================================
const parametros = new URLSearchParams(window.location.search);
const para = parametros.get("para");
const personas = parametros.get("personas");
if (para) document.getElementById("nombreInvitado").textContent = para;
if (personas) {
  document.getElementById("personasInvitado").textContent =
    personas + (personas === "1" ? " Persona" : " Personas");
}

// Letras del nombre aparecen una por una
document.querySelectorAll(".invitado p").forEach((p, fila) => {
  const texto = p.textContent;
  p.textContent = "";
  [...texto].forEach((caracter, i) => {
    const s = document.createElement("span");
    s.className = "letra";
    s.textContent = caracter === " " ? "\u00A0" : caracter;
    s.style.animationDelay = (1.8 + fila * 0.5 + i * 0.05) + "s";
    p.appendChild(s);
  });
});

// Textos de la portada de papel: letra por letra
document.querySelectorAll(".escribir").forEach((el) => {
  const inicio = parseFloat(el.dataset.inicio || 0);
  const palabras = el.textContent.split(" ");
  el.textContent = "";
  let n = 0;                                      // contador de letras para el retraso
  palabras.forEach((palabra, j) => {
    const caja = document.createElement("span");  // cada palabra junta, sin partirse
    caja.style.whiteSpace = "nowrap";
    [...palabra].forEach((caracter) => {
      const s = document.createElement("span");
      s.className = "letra2";
      s.textContent = caracter;
      s.style.animationDelay = (inicio + n * 0.055) + "s";
      caja.appendChild(s);
      n++;
    });
    el.appendChild(caja);
    if (j < palabras.length - 1) { el.appendChild(document.createTextNode(" ")); n++; }
  });
});

// Si existe mariposa.png, se usa en lugar del dibujo
const pruebaMariposa = new Image();
pruebaMariposa.onload = () =>
  document.querySelector(".portada-papel").style.setProperty("--mariposa", 'url("mariposa.png")');
pruebaMariposa.src = "mariposa.png";

// =========================================
// 3B. EFECTOS: POLVO DE LUZ, ENTRADA Y PROFUNDIDAD
// =========================================
const particulas = document.getElementById("particulas");
for (let i = 0; i < 26; i++) {
  const p = document.createElement("span");
  const tam = 3 + Math.random() * 9;
  p.style.width = p.style.height = tam + "px";
  p.style.left = Math.random() * 100 + "%";
  p.style.top = 40 + Math.random() * 70 + "%";
  p.style.animationDuration = 10 + Math.random() * 12 + "s";
  p.style.animationDelay = -Math.random() * 20 + "s";
  particulas.appendChild(p);
}

// El sobre aparece al cargar la página
requestAnimationFrame(() => setTimeout(() => entrada.classList.add("cargado"), 80));

// La luz y el sello se mueven un poquito con el dedo, el mouse o al inclinar el celular
function mover(x, y) {                       // x, y entre -1 y 1
  entrada.style.setProperty("--px", x.toFixed(3));
  entrada.style.setProperty("--py", y.toFixed(3));
}
entrada.addEventListener("pointermove", (e) => {
  mover(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
});
window.addEventListener("deviceorientation", (e) => {
  if (e.gamma == null) return;
  mover(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
});

// =========================================
// 4. TOCAR PARA ABRIR
// =========================================
entrada.addEventListener("click", abrirSobre, { once: true });

function abrirSobre() {
  if (navigator.vibrate) navigator.vibrate(30);
  empezarMusica();

  // Paso 1: el sello se rompe en dos
  entrada.classList.add("abierta");

  // Paso 2: las solapas se abren y detrás aparece la portada de papel
  setTimeout(() => entrada.classList.add("solapas"), 700);
  setTimeout(() => document.body.classList.add("entro"), 1000);

  // Paso 3: se desvanece lo que queda del sobre
  setTimeout(() => entrada.classList.add("salir"), 3400);

  // Paso 4: quitamos el sobre
  setTimeout(() => {
    entrada.style.display = "none";
    document.body.classList.remove("bloqueado");
  }, 4900);
}

// =========================================
// 5. MÚSICA
// =========================================
function empezarMusica() {
  cancion.currentTime = INICIO_CANCION;
  cancion.volume = 0;
  cancion.play()
    .then(subirVolumen)
    .catch(() => console.log("No se encontró la canción"));
  btnMusica.classList.add("sonando");
}

function subirVolumen() {
  const intervalo = setInterval(() => {
    if (cancion.volume < 0.95) {
      cancion.volume = Math.min(1, cancion.volume + 0.05);
    } else {
      clearInterval(intervalo);
    }
  }, 150);
}

btnMusica.addEventListener("click", (e) => {
  e.stopPropagation();                         // que no abra el sobre
  if (cancion.paused) {
    cancion.play();
    btnMusica.classList.add("sonando");
  } else {
    cancion.pause();
    btnMusica.classList.remove("sonando");
  }
});

// =========================================
// 8. ANIMACIONES AL BAJAR
//    Lo que tenga la clase "revelar" aparece al llegar a la pantalla.
// =========================================
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      observador.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".revelar").forEach((el) => observador.observe(el));

// =========================================
// 9. BOTÓN "CÓMO LLEGAR": elegir Google Maps o Waze
// =========================================
const menuMapa = document.getElementById("menuMapa");

document.querySelectorAll(".como-llegar").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.getElementById("menuLugar").textContent = boton.dataset.lugar;
    document.getElementById("abrirMaps").href = boton.dataset.maps;
    document.getElementById("abrirWaze").href = boton.dataset.waze;
    menuMapa.classList.add("abierto");
    menuMapa.setAttribute("aria-hidden", "false");
  });
});

function cerrarMenuMapa() {
  menuMapa.classList.remove("abierto");
  menuMapa.setAttribute("aria-hidden", "true");
}
document.getElementById("cerrarMenu").addEventListener("click", cerrarMenuMapa);
menuMapa.querySelector(".menu-fondo").addEventListener("click", cerrarMenuMapa);
document.querySelectorAll(".opcion").forEach((o) => o.addEventListener("click", cerrarMenuMapa));

// =========================================
// 10. CUENTA REGRESIVA (sábado 6 de febrero de 2027, 4:00 p. m. hora de Guatemala)
// =========================================
const FECHA_BODA = new Date("2027-02-06T16:00:00-06:00");
const cuDias  = document.getElementById("cuDias");
const cuHoras = document.getElementById("cuHoras");
const cuMin   = document.getElementById("cuMin");
const cuSeg   = document.getElementById("cuSeg");

function ponerNumero(el, valor) {
  const texto = String(valor).padStart(2, "0");
  if (el.textContent === texto) return;
  el.textContent = texto;
  el.classList.remove("cambia");
  void el.offsetWidth;                       // reinicia la animación
  el.classList.add("cambia");
}

function actualizarCuenta() {
  const falta = FECHA_BODA - new Date();
  if (falta <= 0) {
    document.querySelector(".cu-titulo").textContent = "¡Hoy es el gran día!";
    document.querySelector(".reloj").style.display = "none";
    document.getElementById("cuMensaje").textContent = "Gracias por ser parte de nuestra historia";
    return;
  }
  ponerNumero(cuDias,  Math.floor(falta / 86400000));
  ponerNumero(cuHoras, Math.floor(falta / 3600000) % 24);
  ponerNumero(cuMin,   Math.floor(falta / 60000) % 60);
  ponerNumero(cuSeg,   Math.floor(falta / 1000) % 60);
}
actualizarCuenta();
setInterval(actualizarCuenta, 1000);

// =========================================
// 11. CONFIRMAR ASISTENCIA (se guarda en Google Sheets)
//     Pega aquí la URL de tu Apps Script cuando la tengas.
// =========================================
const URL_GOOGLE = "https://script.google.com/macros/s/AKfycbxg-ZIN6jEQRuZG0fwVp2XjXxvaDWAunASZjE0kavgSm0WITB0Tkuc8AbqmpBmvSomZ/exec";   // ejemplo: "https://script.google.com/macros/s/XXXXX/exec"

const btnSi = document.getElementById("btnSi");
const btnNo = document.getElementById("btnNo");
const coRespuesta = document.getElementById("coRespuesta");
const coBotones = document.getElementById("coBotones");

// Saludo personalizado con el nombre del link (?para=Familia López&personas=4)
if (para) {
  document.getElementById("coSaludo").textContent = para + ", hemos reservado para ustedes";
  if (personas) {
    document.getElementById("coLugares").textContent =
      personas + (personas === "1" ? " lugar" : " lugares");
  }
}

// Si ya respondió antes desde este celular, se lo recordamos
const yaRespondio = localStorage.getItem("respuestaBoda");
if (yaRespondio) mostrarRespuesta(yaRespondio, false);

btnSi.addEventListener("click", () => enviarRespuesta("Sí"));
btnNo.addEventListener("click", () => enviarRespuesta("No"));

function enviarRespuesta(respuesta) {
  btnSi.disabled = btnNo.disabled = true;

  const datos = new URLSearchParams({
    nombre: para || "Invitado sin nombre",
    personas: personas || "",
    respuesta: respuesta,
  });

  const guardar = URL_GOOGLE
    ? fetch(URL_GOOGLE + "?" + datos.toString(), { mode: "no-cors" })
    : Promise.resolve(console.log("Falta pegar URL_GOOGLE. Respuesta de prueba:", datos.toString()));

  guardar
    .then(() => {
      try { localStorage.setItem("respuestaBoda", respuesta); } catch (e) {}
      mostrarRespuesta(respuesta, true);
    })
    .catch(() => {
      btnSi.disabled = btnNo.disabled = false;
      coRespuesta.textContent = "No se pudo enviar. Revisa tu internet e inténtalo otra vez.";
    });
}

function mostrarRespuesta(respuesta, conEfecto) {
  coBotones.style.display = "none";
  if (respuesta === "Sí") {
    coRespuesta.innerHTML = "<b>¡Gracias!</b><br>Nos llena de alegría que nos acompañes. ¡Te esperamos!";
    if (conEfecto) soltarMariposas();
  } else {
    coRespuesta.innerHTML = "Gracias por avisarnos.<br>Te extrañaremos ese día. 💚";
  }
}

function soltarMariposas() {
  const vuelo = document.getElementById("vuelo");
  if (navigator.vibrate) navigator.vibrate([30, 50, 30]);
  for (let i = 0; i < 14; i++) {
    const m = document.createElement("span");
    m.className = "mini";
    m.style.left = 10 + Math.random() * 80 + "%";
    m.style.setProperty("--x", (Math.random() * 160 - 80) + "px");
    m.style.setProperty("--r", (Math.random() * 60 - 30) + "deg");
    m.style.setProperty("--t", (2.6 + Math.random() * 1.8) + "s");
    m.style.animationDelay = Math.random() * .6 + "s";
    m.style.width = 30 + Math.random() * 26 + "px";
    vuelo.appendChild(m);
    setTimeout(() => m.remove(), 5500);
  }
}