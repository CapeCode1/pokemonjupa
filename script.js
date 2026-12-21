const JUGADORES = [
  { nombre: "Julio", foto: "julio.webp" },
  { nombre: "Pablo", foto: "pablo.webp" }
];

const POKEMON = [
  {
    nombre: "Pikachu", id: 25, ataques: [
      "Impactrueno", "Rayo", "Cola Férrea", "Ataque Rápido",
      "Trueno", "Bola Voltio", "Electrobola", "Placaje",
      "Onda Trueno", "Voltio Cruel"
    ]
  },
  {
    nombre: "Bulbasaur", id: 1, ataques: [
      "Látigo Cepa", "Hoja Afilada", "Rayo Solar", "Bomba Germen",
      "Placaje", "Drenadoras", "Bomba Lodo", "Desarrollo",
      "Síntesis", "Tormenta Floral"
    ]
  },
  {
    nombre: "Geodude", id: 74, ataques: [
      "Lanzarrocas", "Avalancha", "Terremoto", "Excavar",
      "Placaje", "Rodar", "Tumba Rocas", "Doble Filo",
      "Explosión", "Roca Afilada"
    ]
  },
  {
    nombre: "Mewtwo", id: 150, ataques: [
      "Psíquico", "Psicocorte", "Bola Sombra", "Onda Mental",
      "Rayo Hielo", "Lanzallamas", "Trueno", "Poder Pasado",
      "Premonición", "Hiperrayo"
    ]
  },
  {
    nombre: "Charizard", id: 6, ataques: [
      "Lanzallamas", "Ascuas", "Giro Fuego", "Garra Dragón",
      "Tajo Aéreo", "Sofoco", "Colmillo Ígneo", "Vuelo",
      "Anillo Ígneo", "Hiperrayo"
    ]
  },
  {
    nombre: "Squirtle", id: 7, ataques: [
      "Pistola Agua", "Hidrobomba", "Burbuja", "Acua Cola",
      "Surf", "Cabezazo", "Mordisco", "Rayo Hielo",
      "Cascada", "Hidropulso"
    ]
  },
  {
    nombre: "Gengar", id: 94, ataques: [
      "Bola Sombra", "Lengüetazo", "Puño Sombra", "Tinieblas",
      "Hipnosis", "Come Sueños", "Bomba Lodo", "Rayo",
      "Puño Trueno", "Pesadilla"
    ]
  },
  {
    nombre: "Eevee", id: 133, ataques: [
      "Ataque Rápido", "Mordisco", "Placaje", "Doble Filo",
      "Excavar", "Bola Sombra", "Última Baza", "Rapidez",
      "Derribo", "Encanto"
    ]
  },
  {
    nombre: "Snorlax", id: 143, ataques: [
      "Golpe Cuerpo", "Hiperrayo", "Terremoto", "Descanso",
      "Cabeza de Hierro", "Puño Fuego", "Puño Hielo", "Mordisco",
      "Demolición", "Gigaimpacto"
    ]
  },
  {
    nombre: "Jigglypuff", id: 39, ataques: [
      "Canto", "Destructor", "Doble Bofetón", "Bola Sombra",
      "Rayo", "Carantoña", "Metrónomo", "Beso Dulce",
      "Doble Filo", "Hiperrayo"
    ]
  }
];

const POTENCIA = [
  [10, 17, 100],
  [16, 25, 85],
  [12, 21, 95],
  [8, 15, 100],
  [20, 29, 75],
  [14, 23, 90],
  [15, 24, 85],
  [7, 14, 100],
  [5, 12, 100],
  [22, 32, 70]
];

const SPRITE = id =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const $ = selector => document.querySelector(selector);

// --------------------
// PUNTUACIÓN (sessionStorage)
// --------------------

const CLAVE_PUNTOS = "monstruosJupaPuntosV2";

function cargarPuntos() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE_PUNTOS));
    if (Array.isArray(guardado) && guardado.length === 2) {
      return guardado.map(n => Number(n) || 0);
    }
  } catch (error) {
    console.warn("No se pudo leer la puntuación", error);
  }
  return [0, 0];
}

let puntos = cargarPuntos();

function sumarPuntos(jugador, cantidad) {
  puntos[jugador] += cantidad;

  try {
    sessionStorage.setItem(CLAVE_PUNTOS, JSON.stringify(puntos));
  } catch (error) {
    console.warn("No se pudo guardar la puntuación", error);
  }

  const marcador = $(`#puntos${jugador}`);
  if (marcador) marcador.textContent = `⭐ ${puntos[jugador]} puntos`;
}

// --------------------
// MÚSICA Y SILENCIO
// --------------------

const musica = {
  menu: new Audio("menu.mp3"),
  lucha: new Audio("fight.m4a"),
  victoria: new Audio("victory.mp3"),
  aplauso: new Audio("aplause.m4a")
};

// El menú se repite. Si quieres que la lucha también, pon musica.lucha.loop = true
musica.menu.loop = true;
Object.values(musica).forEach(audio => {
  audio.preload = "auto";
});

const botonSilencio = $("#silenciar");
const golpesActivos = new Set();
let silenciado = false;

function reproducir(audio) {
  audio.play().catch(error => {
    console.warn("No se pudo reproducir " + audio.src, error);
  });
}

// Detiene la música anterior y pone una o varias pistas nuevas
function ponerMusica(...pistas) {
  Object.values(musica).forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });

  pistas.forEach(nombre => reproducir(musica[nombre]));
}

botonSilencio.addEventListener("click", () => {
  silenciado = !silenciado;

  [...Object.values(musica), ...golpesActivos].forEach(audio => {
    audio.muted = silenciado;
  });

  botonSilencio.textContent = silenciado ? "🔇" : "🔊";
  botonSilencio.setAttribute(
    "aria-label",
    silenciado ? "Activar sonido" : "Silenciar sonido"
  );
});

// Los navegadores bloquean el sonido hasta que se toca la pantalla.
// Con el primer toque arrancamos el menú y "desbloqueamos" la victoria.
document.addEventListener("click", () => {
  if (musica.menu.paused && !$("#listos").hidden) {
    reproducir(musica.menu);
  }

  [musica.victoria, musica.aplauso].forEach(audio => {
    audio.muted = true;
    audio.play()
      .then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = silenciado;
      })
      .catch(() => {
        audio.muted = silenciado;
      });
  });
}, { once: true, capture: true });

// --------------------
// SONIDOS DE GOLPES
// --------------------

const sonidosGolpe = {
  debil: "golpe1.mp3",
  medio: "golpe2.mp3",
  fuerte: "golpe3.mp3"
};

function reproducirSonidoGolpe(danio) {
  let archivo;

  if (danio <= 14) {
    archivo = sonidosGolpe.debil;
  } else if (danio <= 23) {
    archivo = sonidosGolpe.medio;
  } else {
    archivo = sonidosGolpe.fuerte;
  }

  // Crear un reproductor nuevo para cada golpe
  reproducirEfecto(archivo);
}

// Reproduce un efecto corto respetando el botón de silencio
function reproducirEfecto(archivo) {
  const sonido = new Audio(archivo);

  sonido.volume = 1;
  sonido.muted = silenciado;

  golpesActivos.add(sonido);
  sonido.addEventListener("ended", () => golpesActivos.delete(sonido));

  reproducir(sonido);
}


// --------------------

let preparados = [false, false];
let elecciones = [null, null];
let ordenEleccion = [];
let turnoActual = 0;
let vidas = [100, 100];
let opcionesAtaque = [];
let ocupado = false;
let partidaActiva = false;
let pokemonPendiente = null;
let numeroPartida = 0;

// Cambia aquí los nombres de las fotos si utilizas otros archivos.
// Deja julio.webp y pablo.webp en la misma carpeta que index.html.

function cambiarPantalla(id) {
  document.querySelectorAll(".pantalla").forEach(p => {
    p.hidden = p.id !== id;
  });
}

function mezclar(array) {
  const copia = [...array];

  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }

  return copia;
}

function cargarFoto(elemento, jugador) {
  elemento.style.backgroundImage = `url("${JUGADORES[jugador].foto}")`;
  elemento.textContent = JUGADORES[jugador].nombre[0];

  const imagen = new Image();
  imagen.onload = () => {
    elemento.textContent = "";
  };
  imagen.src = JUGADORES[jugador].foto;
}

function fotoEntrenadorHTML(jugador) {
  return `
    <img
      class="foto-entrenador"
      src="${JUGADORES[jugador].foto}"
      alt="Foto de ${JUGADORES[jugador].nombre}"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"
    >
    <div class="foto-entrenador inicial-entrenador"
         style="display:none;place-items:center;font-weight:900;">
      ${JUGADORES[jugador].nombre[0]}
    </div>
  `;
}

function inicializarFotos() {
  document.querySelectorAll(".jugador0").forEach(el => cargarFoto(el, 0));
  document.querySelectorAll(".jugador1").forEach(el => cargarFoto(el, 1));
}

function imagenPokemon(pokemon, clase = "") {
  return `
    <img
      class="${clase}"
      src="${SPRITE(pokemon.id)}"
      alt="${pokemon.nombre}"
      onerror="this.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png'"
    >
  `;
}

// --------------------
// PANTALLA DE PREPARACIÓN
// --------------------

document.querySelectorAll(".listo").forEach((boton, indice) => {
  boton.addEventListener("click", () => {
    if (preparados[indice]) return;

    preparados[indice] = true;
    boton.textContent = "¡Preparado!";
    boton.disabled = true;
    boton.style.filter = "grayscale(.5)";

    if (preparados.every(Boolean)) {
      empezarSeleccion();
    }
  });
});

// --------------------
// SELECCIÓN DE POKÉMON
// --------------------

function empezarSeleccion() {
  numeroPartida++;
  elecciones = [null, null];

  // Se sortea quién elige primero en cada partida.
  ordenEleccion = Math.random() < 0.5 ? [0, 1] : [1, 0];

  dibujarRejilla();
  cambiarPantalla("seleccion");
  siguienteEleccion();
}

function dibujarRejilla() {
  const rejilla = $("#rejilla");
  rejilla.innerHTML = "";

  POKEMON.forEach(pokemon => {
    const carta = document.createElement("div");
    carta.className = "carta";
    carta.dataset.id = pokemon.id;

    carta.innerHTML = `
      ${imagenPokemon(pokemon)}
      <h3>${pokemon.nombre}</h3>
    `;

    carta.addEventListener("click", () => {
      if (carta.classList.contains("ocupada")) return;
      mostrarConfirmacion(pokemon);
    });

    rejilla.appendChild(carta);
  });
}

function siguienteEleccion() {
  const jugador = ordenEleccion.find(i => elecciones[i] === null);

  if (jugador === undefined) {
    comenzarBatalla();
    return;
  }

  turnoActual = jugador;

  $("#turno-eleccion").textContent =
    `¡Le toca elegir a ${JUGADORES[jugador].nombre}!`;

  $("#rejilla").querySelectorAll(".carta").forEach(carta => {
    const id = Number(carta.dataset.id);
    carta.classList.toggle(
      "ocupada",
      elecciones.some(p => p && p.id === id)
    );
  });
}

function mostrarConfirmacion(pokemon) {
  pokemonPendiente = pokemon;

  $("#vista").innerHTML = imagenPokemon(pokemon);
  $("#pregunta").textContent =
    `¿${JUGADORES[turnoActual].nombre}, eliges a ${pokemon.nombre}?`;

  // El botón de sonido entra en la ventana para que se pueda pulsar
  $("#confirmar").appendChild(botonSilencio);
  $("#confirmar").showModal();
}

// Al cerrarse la ventana, el botón de sonido vuelve a su sitio
$("#confirmar").addEventListener("close", () => {
  document.body.prepend(botonSilencio);
});

$("#no").addEventListener("click", () => {
  $("#confirmar").close();
  pokemonPendiente = null;
});

$("#si").addEventListener("click", () => {
  if (!pokemonPendiente) return;

  elecciones[turnoActual] = pokemonPendiente;

  $("#confirmar").close();
  pokemonPendiente = null;

  siguienteEleccion();
});

// --------------------
// INICIO DE BATALLA
// --------------------

function comenzarBatalla() {
  vidas = [100, 100];
  ocupado = false;
  partidaActiva = true;

  $("#info0").innerHTML = crearMarcador(0);
  $("#info1").innerHTML = crearMarcador(1);

  pintarPokemonBatalla(0);
  pintarPokemonBatalla(1);

  $("#mensaje").textContent = "¡Los dos Pokémon están preparados!";
  cambiarPantalla("batalla");

  // Se para el menú y empieza el sonido de la lucha
  ponerMusica("lucha");

  // Empieza atacando quien eligió primero.
  turnoActual = ordenEleccion[0];

  prepararTurno();
}

function crearMarcador(jugador) {
  const pokemon = elecciones[jugador];

  return `
    ${fotoEntrenadorHTML(jugador)}
    <div class="datos-marcador">
      <div class="nombre-entrenador">${JUGADORES[jugador].nombre}</div>
      <div class="nombre-pokemon">${pokemon.nombre}</div>
      <div class="barra"><i id="vida${jugador}"></i></div>
      <small id="porcentaje${jugador}">100 %</small>
      <div class="puntos" id="puntos${jugador}">⭐ ${puntos[jugador]} puntos</div>
    </div>
  `;
}

function pintarPokemonBatalla(jugador) {
  const pokemon = elecciones[jugador];
  const contenedor = $(`#luch${jugador}`);

  contenedor.innerHTML = `
    <div class="sombra-pokemon"></div>
    ${imagenPokemon(pokemon, "pokemon-batalla")}
  `;
}

function prepararTurno() {
  if (!partidaActiva) return;

  const pokemon = elecciones[turnoActual];

  $("#turno").textContent =
    `Turno de ${JUGADORES[turnoActual].nombre} (${pokemon.nombre})`;

  $("#mensaje").textContent = "¡Elige uno de tus cuatro ataques!";

  // Cuatro ataques aleatorios de los diez disponibles.
  opcionesAtaque = mezclar(
    pokemon.ataques.map((nombre, indice) => ({ nombre, indice }))
  ).slice(0, 4);

  const contenedor = $("#ataques");
  contenedor.innerHTML = "";

  opcionesAtaque.forEach(ataque => {
    const boton = document.createElement("button");
    boton.className = "ataque";
    boton.textContent = ataque.nombre;

    boton.addEventListener("click", () => ejecutarAtaque(ataque));

    contenedor.appendChild(boton);
  });
}

// --------------------
// COMBATE
// --------------------

function mostrarTextoCombate(jugador, texto, tipo) {
  const contenedor = $(`#luch${jugador}`);

  const elemento = document.createElement("div");
  elemento.className = `texto-combate ${tipo}`;
  elemento.textContent = texto;

  contenedor.appendChild(elemento);

  elemento.addEventListener("animationend", () => {
    elemento.remove();
  });
}


async function ejecutarAtaque(ataque) {
  if (ocupado || !partidaActiva) return;

  ocupado = true;
  $("#ataques").querySelectorAll("button").forEach(b => {
    b.disabled = true;
  });

  const atacante = turnoActual;
  const defensor = 1 - atacante;
  const nombreAtacante = JUGADORES[atacante].nombre;
  const nombrePokemon = elecciones[atacante].nombre;

  $("#mensaje").textContent =
    `${nombrePokemon} de ${nombreAtacante} usa ${ataque.nombre}!`;

  const luchador = $(`#luch${atacante}`);
  const rival = $(`#luch${defensor}`);
  const imagenRival = rival.querySelector("img");

  luchador.classList.remove("ataca0", "ataca1");
  void luchador.offsetWidth;
  luchador.classList.add(atacante === 0 ? "ataca0" : "ataca1");

  await esperar(400);

  const [minimo, maximo, precision] = POTENCIA[ataque.indice];
  const acierta = Math.random() * 100 < precision;

  if (acierta) {
    const danio = Math.floor(
      minimo + Math.random() * (maximo - minimo + 1)
    );

    // SONIDO SEGÚN LA FUERZA DEL GOLPE
    reproducirSonidoGolpe(danio);

    vidas[defensor] = Math.max(0, vidas[defensor] - danio);

    // Animación de daño del Pokémon defensor
    if (imagenRival) {
      imagenRival.classList.remove("dano");
      void imagenRival.offsetWidth;
      imagenRival.classList.add("dano");
    }

    // Número de daño flotando sobre el Pokémon golpeado
    mostrarTextoCombate(
      defensor,
      `-${danio}`,
      "texto-danio"
    );

    actualizarVida(defensor);

    $("#mensaje").textContent =
      `${nombrePokemon} ha acertado con ${ataque.nombre}!`;

  } else {

    // SONIDO DE ATAQUE FALLADO
    reproducirEfecto("woosh.mp3");

    const elemento = document.createElement("div");

    elemento.className = "texto-combate texto-fallo";
    elemento.textContent = `¡${nombrePokemon} ha fallado!`;

    // Lo colocamos en el centro de la arena
    $("#batalla .arena").appendChild(elemento);

    elemento.addEventListener("animationend", () => {
      elemento.remove();
    });

    $("#mensaje").textContent =
      `${nombrePokemon} ha fallado su ataque.`;
  }

  await esperar(850);

  if (vidas[defensor] <= 0) {
    terminarPartida(atacante);
    return;
  }

  turnoActual = defensor;
  ocupado = false;
  prepararTurno();
}

function actualizarVida(jugador) {
  const barra = $(`#vida${jugador}`);
  const porcentaje = $(`#porcentaje${jugador}`);

  if (!barra || !porcentaje) return;

  barra.style.width = `${vidas[jugador]}%`;
  porcentaje.textContent = `${vidas[jugador]} %`;

  if (vidas[jugador] <= 30) {
    barra.style.background = "linear-gradient(90deg,#d83232,#ff9b55)";
  } else if (vidas[jugador] <= 60) {
    barra.style.background = "linear-gradient(90deg,#e9a72c,#ffe66a)";
  }
}

function esperar(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// --------------------
// VICTORIA
// --------------------

function terminarPartida(ganador) {
  partidaActiva = false;
  ocupado = false;

  const pokemon = elecciones[ganador];

  // Más del 50 % de vida: 20 puntos. 50 % o menos: 10 puntos.
  const premio = vidas[ganador] > 50 ? 20 : 10;
  sumarPuntos(ganador, premio);

  $("#ganador .victoria-texto").textContent =
    `¡${JUGADORES[ganador].nombre} ha ganado ${premio} puntos! Enhorabuena`;

  $("#titulo-ganador").textContent =
    `¡${JUGADORES[ganador].nombre} gana!`;

  $("#foto").style.backgroundImage =
    `url("${JUGADORES[ganador].foto}")`;
  $("#foto").textContent = JUGADORES[ganador].nombre[0];

  const foto = new Image();
  foto.onload = () => {
    $("#foto").textContent = "";
  };
  foto.src = JUGADORES[ganador].foto;

  $("#campeon").innerHTML = imagenPokemon(pokemon);

  cambiarPantalla("ganador");

  // Música de victoria y aplausos a la vez
  ponerMusica("victoria", "aplauso");
}

// --------------------
// REINICIAR PARTIDA
// --------------------

$("#otra").addEventListener("click", () => {
  preparados = [false, false];
  elecciones = [null, null];
  ordenEleccion = [];
  vidas = [100, 100];
  ocupado = false;
  partidaActiva = false;
  pokemonPendiente = null;

  document.querySelectorAll(".listo").forEach(boton => {
    boton.disabled = false;
    boton.textContent = "Estoy listo";
    boton.style.filter = "";
  });

  $("#rejilla").innerHTML = "";
  $("#ataques").innerHTML = "";
  $("#mensaje").textContent = "";
  $("#turno").textContent = "";

  cambiarPantalla("listos");
  ponerMusica("menu");
});

inicializarFotos();
cambiarPantalla("listos");

// Intenta que el menú suene nada más entrar
ponerMusica("menu");