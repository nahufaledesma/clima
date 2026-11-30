const form = document.getElementById("form-ciudad");
const input = document.getElementById("input-ciudad");
const boton = form.querySelector("button");
const estado = document.getElementById("estado");
const resultado = document.getElementById("resultado");

const URL_GEOCODING = "https://geocoding-api.open-meteo.com/v1/search";
const URL_CLIMA = "https://api.open-meteo.com/v1/forecast";

// Códigos de clima estándar (WMO) que devuelve la API
function interpretarCodigo(codigo) {
  if (codigo === 0) return { icono: "☀️", texto: "Despejado" };
  if (codigo <= 3) return { icono: "⛅", texto: "Parcialmente nublado" };
  if (codigo <= 48) return { icono: "🌫️", texto: "Niebla" };
  if (codigo <= 57) return { icono: "🌦️", texto: "Llovizna" };
  if (codigo <= 67) return { icono: "🌧️", texto: "Lluvia" };
  if (codigo <= 77) return { icono: "❄️", texto: "Nieve" };
  if (codigo <= 82) return { icono: "🌧️", texto: "Chaparrones" };
  if (codigo <= 86) return { icono: "🌨️", texto: "Nevadas" };
  return { icono: "⛈️", texto: "Tormenta" };
}

function mostrarEstado(mensaje, esError = false) {
  estado.textContent = mensaje;
  estado.classList.toggle("error", esError);
}

async function buscarCiudad(nombre) {
  const params = new URLSearchParams({
    name: nombre,
    count: 1,
    language: "es",
    format: "json"
  });
  const respuesta = await fetch(`${URL_GEOCODING}?${params}`);
  if (!respuesta.ok) throw new Error("No se pudo buscar la ciudad.");

  const datos = await respuesta.json();
  if (!datos.results || datos.results.length === 0) {
    throw new Error(`No encontré la ciudad "${nombre}".`);
  }
  return datos.results[0];
}

async function obtenerClima(latitud, longitud) {
  const params = new URLSearchParams({
    latitude: latitud,
    longitude: longitud,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: 5
  });
  const respuesta = await fetch(`${URL_CLIMA}?${params}`);
  if (!respuesta.ok) throw new Error("No se pudo obtener el clima.");
  return respuesta.json();
}

function nombreDia(fecha) {
  // "T00:00:00" evita que el navegador corra la fecha un día por la zona horaria
  return new Date(`${fecha}T00:00:00`).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric"
  });
}

function mostrarClima(lugar, clima) {
  const actual = clima.current;
  const info = interpretarCodigo(actual.weather_code);

  const region = lugar.admin1 ? `, ${lugar.admin1}` : "";
  document.getElementById("ciudad").textContent = `${lugar.name}${region}, ${lugar.country}`;
  document.getElementById("icono").textContent = info.icono;
  document.getElementById("temperatura").textContent = `${Math.round(actual.temperature_2m)}°C`;
  document.getElementById("descripcion").textContent = info.texto;
  document.getElementById("sensacion").textContent = `${Math.round(actual.apparent_temperature)}°C`;
  document.getElementById("humedad").textContent = `${actual.relative_humidity_2m}%`;
  document.getElementById("viento").textContent = `${Math.round(actual.wind_speed_10m)} km/h`;

  const lista = document.getElementById("pronostico");
  lista.innerHTML = "";

  clima.daily.time.forEach((fecha, i) => {
    const diaInfo = interpretarCodigo(clima.daily.weather_code[i]);
    const max = Math.round(clima.daily.temperature_2m_max[i]);
    const min = Math.round(clima.daily.temperature_2m_min[i]);

    const li = document.createElement("li");

    const dia = document.createElement("span");
    dia.className = "dia";
    dia.textContent = nombreDia(fecha);

    const icono = document.createElement("span");
    icono.textContent = diaInfo.icono;

    const temps = document.createElement("span");
    temps.className = "temps";
    temps.textContent = `${min}° / ${max}°`;

    li.append(dia, icono, temps);
    lista.appendChild(li);
  });

  resultado.hidden = false;
}

async function consultar(nombre) {
  boton.disabled = true;
  resultado.hidden = true;
  mostrarEstado("Buscando...");

  try {
    const lugar = await buscarCiudad(nombre);
    const clima = await obtenerClima(lugar.latitude, lugar.longitude);
    mostrarClima(lugar, clima);
    mostrarEstado("");
    localStorage.setItem("ultimaCiudad", nombre);
  } catch (error) {
    mostrarEstado(error.message || "Ocurrió un error. Probá de nuevo.", true);
  } finally {
    boton.disabled = false;
  }
}

form.addEventListener("submit", evento => {
  evento.preventDefault();
  const nombre = input.value.trim();
  if (nombre !== "") consultar(nombre);
});

// Al abrir la app, carga la última ciudad buscada
const ultima = localStorage.getItem("ultimaCiudad");
if (ultima) {
  input.value = ultima;
  consultar(ultima);
}