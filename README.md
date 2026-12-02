# QuantumOrb Landing V2.0

Landing independiente en inglés, basada en la identidad visual de QuantumOrb. No solicita conexión de wallet ni ejecuta transacciones.

## Inicio

Abre `index.html` en un navegador moderno. No requiere npm, dependencias ni backend. Opcionalmente, desde esta carpeta ejecuta `python -m http.server 8080` y abre http://localhost:8080. Publica el HTML como sitio estático en cualquier hosting HTTPS.

## Configuración

En el bloque `CONFIG` de `index.html` puedes editar `ticker`, `contract`, `appUrl` y `buyUrl`. Mantén también los enlaces y textos iniciales del HTML sincronizados para que funcionen sin JavaScript. Se conserva $QORB y el CA de la versión anterior; verifica que coincidan con el token que deseas promocionar antes de publicar. No se incluyen enlaces a redes sociales.

## V2.0

- Esfera procedural con 1440 nodos XYZ proyectados con perspectiva en Canvas 2D, controles de capas, rotación, pausa y restablecimiento; exportación PNG de 3840 × 2160.
- Archivo de ejemplo `quantumorb-entity-map-4k.png`, generado por el mismo motor.
- Caso ficticio de 20 wallets y cuatro operadores, exploración por etapas.
- Simulador pedagógico de AMM de producto constante (sin comisiones ni otras operaciones): si q = tokens vendidos / reserva de tokens, el precio final relativo es (1 + q)^−2. No reproduce el algoritmo de QuantumOrb ni utiliza datos en vivo.
- Recorrido de siete etapas, radar, Shield/Guard, preguntas frecuentes y CTAs persistentes. Metodología: https://quantumorb.app/ y https://github.com/QuantumOrb/QuantOrb.
- Compatibilidad con movimiento reducido, navegación con teclado y pausa de Canvas fuera de pantalla.

## Validación

Pruebas Chromium mediante carga directa del HTML: 1440×900, 390×844 y 320×760, sin desbordamiento horizontal ni excepciones JavaScript. Se verificaron enlaces configurados, copia del CA (o selección de respaldo), pasos de los casos, slider en extremos, modos, navegación del tutorial y dimensiones PNG. El entorno bloqueó la navegación file:// automatizada; las pruebas se realizaron mediante set_content. Pendiente validar hosting HTTPS y navegadores adicionales. El escáner real pertenece a la aplicación externa; no se ha probado la ejecución de escaneos ni compras.
