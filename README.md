# App del clima

Aplicación web que muestra el clima actual y el pronóstico de 5 días de cualquier ciudad, consumiendo la API de Open-Meteo.

**Ver online:** https://nahufaledesma.github.io/clima/

## Funcionalidades
- Búsqueda de ciudades por nombre
- Clima actual: temperatura, sensación térmica, humedad y viento
- Pronóstico de 5 días con mínimas y máximas
- Mensajes de carga y de error (ciudad no encontrada, fallas de red)
- Recuerda la última ciudad buscada

## Tecnologías
- HTML5
- CSS3 (variables, flexbox)
- JavaScript (fetch, async/await, manejo de errores, localStorage)
- API pública: [Open-Meteo](https://open-meteo.com/) (sin clave)

## Qué aprendí
- Consumir una API REST con `fetch` y `async/await`
- Encadenar dos consultas (geocodificación y clima)
- Manejar estados de la interfaz: cargando, error y resultado
- Construir URLs de forma segura con `URLSearchParams`

## Cómo ejecutarlo localmente
1. Clonar el repositorio
2. Abrir `index.html` en el navegador (o usar la extensión Live Server)git add