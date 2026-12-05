# Café Nubecilla

Web de una cafetería ficticia hecha con Codex para la guía de IA en Serio.

## Abrir la web

Abre `index.html` en el navegador. La carta, el horario y las ilustraciones funcionan también desde una carpeta local. La reserva prepara un mensaje en WhatsApp, donde el cliente puede revisarlo y enviarlo.

## Cambiar la carta, el horario o WhatsApp

1. Abre `editar.html` en el navegador.
2. Cambia los precios, añade o quita productos y modifica las horas. Puedes marcar un día como cerrado. Para WhatsApp, escribe el número con prefijo internacional, sin el signo + ni espacios.
3. Pulsa **Descargar datos.js**. Pon ese archivo en la misma carpeta que `index.html` y sustituye el `datos.js` anterior. Comprueba que se llame exactamente `datos.js`.
4. Vuelve a abrir la web. Si ya está publicada, sube el nuevo `datos.js` a la misma rama y carpeta en GitHub.

El indicador de apertura usa la zona horaria Europe/Madrid. El formulario ofrece horas cada 30 minutos dentro del tramo de apertura del día elegido. Cada día admite un tramo de apertura y cierre o puede marcarse como cerrado.

## Publicar gratis con GitHub Pages

1. Pon los archivos de la web en la raíz de la rama `main` de un repositorio público.
2. En GitHub, abre **Settings → Pages**. En **Source**, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta **/ (root)**. Pulsa **Save**.
4. Cuando GitHub termine el despliegue, encontrarás la dirección pública en esa misma pantalla.

Los visitantes pueden usar la web sin cuenta. GitHub requiere una cuenta con permisos en el repositorio para publicar o subir cambios.
