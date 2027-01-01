# 🌊 MotionCuesApp

> 🌐 *Leer esto en otros idiomas: [English](./README.md)*

> **Aplicación de escritorio en Electron para mitigar el mareo en movimiento (cinetosis) mediante la sincronización en tiempo real de sensores móviles y un overlay flotante.**

---

## 📌 Sobre el Proyecto

**MotionCuesApp** nace de una necesidad real y cotidiana: la falta de herramientas de escritorio accesibles para combatir la cinetosis o el mareo por movimiento mientras se utiliza el ordenador.

A diferencia de otras alternativas en el mercado que obligan a contratar modelos de suscripción mensual para funciones básicas, este repositorio fue desarrollado con una visión clara: **ofrecer una solución de escritorio transparente y sin suscripciones recurrentes para uso personal**, permitiendo que cualquier usuario disponga de una herramienta útil sin ataduras de cuotas periódicas.

---

## ✨ Caracteristicas Principales

- 🎯 **Modo Online y Offline:** Funciona tanto en red local como mediante túneles seguros para conectar tus dispositivos móviles.
- 📱 **Control Móvil en Tiempo Real:** Utiliza los sensores de tu smartphone/tablet como referencia de movimiento.
- 🔒 **Privacidad y Seguridad:** Generación de códigos PIN dinámicos y conexiones cifradas (`selfsigned` / `cloudflared`).
- 🚀 **Basado en Electron:** Interfaz fluida, ligera y multiplataforma.

---

## 🍎 Instrucciones adicionales para macOS

Si macOS bloquea la aplicaci¨®n la primera vez que intentas abrirla (al no estar firmada con un certificado de desarrollador de Apple de pago), sigue estos pasos:

1. **Mover la aplicación:** Añade **MotionCuesApp** a la carpeta **Aplicaciones**.
2. **Desbloquear desde Terminal:** Abre **Terminal**, pega el siguiente comando y pulsa **Intro**:

   xattr -cr /Applications/MotionCuesApp.app
   
3. Abrir la aplicación: ábrela de manera normal desde Aplicaciones

---

## 📸 Screenshots

| Start Panel | Mobile Sensor Control |
| :---: | :---: |
| <img src="./assets/panel-inicio.png" alt="MotionCuesApp Start Panel" width="320" /> | <img src="./assets/control-movil.png" alt="MotionCuesApp Mobile Control" width="260" /> |

### Floating Overlay & QR Pairing
<p align="center">
  <img src="./assets/modo-abierto.png" alt="MotionCuesApp Floating Overlay and QR" width="100%" />
</p>

---

## 🚀 Instrucciones de Uso

1. **Iniciar la Aplicación:** Ejecuta **MotionCuesApp** en tu ordenador. Se abrirá la ventana principal indicando el modo de conexión y un código PIN de verificación de 6 dí­gitos.

2. **Elegir Modo de Conexión:**
   * 🏠  **Modo Offline (Red Local):** Ambos dispositivos (ordenador y teléfono/tablet) deben estar conectados a la **misma red Wi-Fi o red local**.
    > 💡 *Nota de red:* La aplicación utiliza por defecto el **puerto 3000**. Si tienes problemas de conexión en este modo, asegúrate de que tu Firewall de Windows o antivirus permite conexiones entrantes en dicho puerto.
     
   * 🌐 **Modo Online (Túnel Seguro):** Ambos dispositivos **requieren conexión a Internet** activa para enlazarse a través del túnel seguro de Cloudflare.

3. **Conectar tu Dispositivo Móvil:**
   * Escanea el código QR mostrado en pantalla con la cÃ¡mara o navegador de tu teléfono.
   * Introduce el PIN de 6 dÃ­gitos para verificar el acceso y establecer la vinculación.

4. **Calibrar y Utilizar:**
   * Utiliza el móvil como sensor de movimiento mientras usas el ordenador.
   * La aplicación ajustarÃ¡ el indicador visual en pantalla en tiempo real para ayudar a tu cerebro a anticipar el movimiento y reducir la sensación de mareo.

> ⚠️ **Importante durante el uso:**
> Para garantizar la sincronización continua de los sensores, la página web del teléfono debe **permanecer abierta en primer plano**. Aunque se han implementado mecanismos para evitar que la pantalla se suspenda, si la pantalla del teléfono llega a apagarse o se minimiza el navegador, la transmisión de datos se detendrá temporalmente hasta abrir nuevamente la ventana del navegador.

---

## ⌨️ Atajos de Teclado

- **`Ctrl + Alt + Shift + Q`** *(en Windows/Linux)* / **`Cmd + Option + Shift + Q`** *(en macOS)*: Cierre rápido y completo de la aplicación (incluso si está minimizada o ejecutándose en segundo plano). TambiÃ©n puedes cerrarla desde la barra de tareas.

---

## 🤖 Reconocimientos y Desarrollo

Este proyecto ha sido diseÃ±ado y desarrollado por **Drakener**, contando con la asistencia de herramientas de **Inteligencia Artificial (IA)** para la optimización de código, diseño de arquitectura y resolución de problemas técnicos durante su creación.

---

## 🔧 Solución de Problemas (Troubleshooting)

* **No puedo conectar el móvil en Modo Offline:** 
  1. Comprueba que ambos dispositivos están en la misma red Wi-Fi (y que el router no tiene activada la "Aislamiento de AP / Guest mode").
  2. Revisa que el **puerto 3000** no está bloqueado por tu Firewall de Windows o software de seguridad.
  3. Se utiliza un certificado autofirmado, y al escanear el código QR desde el teléfono, aparecerá la advertencia 'Tu conexión no es privada'. Necesitas hacer clic en Avanzado y luego en 'Continuar a tu_ip (sitio no seguro)'.

---

## 📄 Licencia

Este proyecto se distribuye bajo una **Licencia Personal No Comercial**. 
La descarga, clonación, acceso o utilización de este repositorio o de cualquiera de sus archivos implica la aceptación de los términos del archivo [`LICENSE`](./LICENSE).

Se concede permiso para usar, estudiar y modificar este software únicamente con fines personales y educativos. **Queda estrictamente prohibido el uso comercial, la reventa o la redistribución con fines de lucro** sin la autorización previa por escrito del autor.
