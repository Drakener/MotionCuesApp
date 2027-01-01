# ðŸŒŠ MotionCuesApp

> ðŸŒ *Leer esto en otros idiomas: [English](./README.md)*

> **AplicaciÃ³n de escritorio en Electron para mitigar el mareo en movimiento (cinetosis) mediante la sincronizaciÃ³n en tiempo real de sensores mÃ³viles y un overlay flotante.**

---

## ðŸ“Œ Sobre el Proyecto

**MotionCuesApp** nace de una necesidad real y cotidiana: la falta de herramientas de escritorio accesibles para combatir la cinetosis o el mareo por movimiento mientras se utiliza el ordenador.

A diferencia de otras alternativas en el mercado que obligan a contratar modelos de suscripciÃ³n mensual para funciones bÃ¡sicas, este repositorio fue desarrollado con una visiÃ³n clara: **ofrecer una soluciÃ³n de escritorio transparente y sin suscripciones recurrentes para uso personal**, permitiendo que cualquier usuario disponga de una herramienta Ãºtil sin ataduras de cuotas periÃ³dicas.

---

## âœ?CaracterÃ­sticas Principales

- ðŸŽ¯ **Modo Online y Offline:** Funciona tanto en red local como mediante tÃºneles seguros para conectar tus dispositivos mÃ³viles.
- ðŸ“± **Control MÃ³vil en Tiempo Real:** Utiliza los sensores de tu smartphone/tablet como referencia de movimiento.
- ðŸ”’ **Privacidad y Seguridad:** GeneraciÃ³n de cÃ³digos PIN dinÃ¡micos y conexiones cifradas (`selfsigned` / `cloudflared`).
- ðŸš€ **Basado en Electron:** Interfaz fluida, ligera y multiplataforma.

---

## ?? Screenshots

| Start Panel | Mobile Sensor Control |
| :---: | :---: |
| <img src="./assets/panel-inicio.png" alt="MotionCuesApp Start Panel" width="320" /> | <img src="./assets/control-movil.png" alt="MotionCuesApp Mobile Control" width="260" /> |

### Floating Overlay & QR Pairing
<p align="center">
  <img src="./assets/modo-abierto.png" alt="MotionCuesApp Floating Overlay and QR" width="100%" />
</p>

---

## ?? Instrucciones adicionales para macOS

Si macOS bloquea la aplicaci¨®n la primera vez que intentas abrirla (al no estar firmada con un certificado de desarrollador de Apple de pago), sigue estos pasos:

1. **Mover la aplicaci¨®n:** A?ade **MotionCuesApp** a la carpeta **Aplicaciones**.
2. **Desbloquear desde Terminal:** Abre **Terminal**, pega el siguiente comando y pulsa **Intro**:

   xattr -cr /Applications/MotionCuesApp.app
   
3. Abrir la aplicaci¨®n: ¨¢brela de manera normal desde Aplicaciones

---

## ðŸš€ Instrucciones de Uso

1. **Iniciar la AplicaciÃ³n:** Ejecuta **MotionCuesApp** en tu ordenador. Se abrirÃ¡ la ventana principal indicando el modo de conexiÃ³n y un cÃ³digo PIN de verificaciÃ³n de 6 dÃ­gitos.

2. **Elegir Modo de ConexiÃ³n:**
   * ðŸ  **Modo Offline (Red Local):** Ambos dispositivos (ordenador y telÃ©fono/tablet) deben estar conectados a la **misma red Wi-Fi o red local**.
    > ðŸ’¡ *Nota de red:* La aplicaciÃ³n utiliza por defecto el **puerto 3000**. Si tienes problemas de conexiÃ³n en este modo, asegÃºrate de que tu Firewall de Windows o antivirus permite conexiones entrantes en dicho puerto.
     
   * ðŸŒ **Modo Online (TÃºnel Seguro):** Ambos dispositivos **requieren conexiÃ³n a Internet** activa para enlazarse a travÃ©s del tÃºnel seguro de Cloudflare.

3. **Conectar tu Dispositivo MÃ³vil:**
   * Escanea el cÃ³digo QR mostrado en pantalla con la cÃ¡mara o navegador de tu telÃ©fono.
   * Introduce el PIN de 6 dÃ­gitos para verificar el acceso y establecer la vinculaciÃ³n.

4. **Calibrar y Utilizar:**
   * Utiliza el mÃ³vil como sensor de movimiento mientras usas el ordenador.
   * La aplicaciÃ³n ajustarÃ¡ el indicador visual en pantalla en tiempo real para ayudar a tu cerebro a anticipar el movimiento y reducir la sensaciÃ³n de mareo.

> âš ï¸ **Importante durante el uso:**
> Para garantizar la sincronizaciÃ³n continua de los sensores, la pÃ¡gina web del telÃ©fono debe **permanecer abierta en primer plano**. Aunque se han implementado mecanismos para evitar que la pantalla se suspenda, si la pantalla del telÃ©fono llega a apagarse o se minimiza el navegador, la transmisiÃ³n de datos se detendrÃ¡ temporalmente hasta abrir nuevamente la ventana del navegador.

---

## âŒ¨ï¸ Atajos de Teclado

- **`Ctrl + Alt + Shift + Q`** *(en Windows/Linux)* / **`Cmd + Option + Shift + Q`** *(en macOS)*: Cierre rÃ¡pido y completo de la aplicaciÃ³n (incluso si estÃ¡ minimizada o ejecutÃ¡ndose en segundo plano). TambiÃ©n puedes cerrarla desde la barra de tareas.

---

## ðŸ¤– Reconocimientos y Desarrollo

Este proyecto ha sido diseÃ±ado y desarrollado por **Drakener**, contando con la asistencia de herramientas de **Inteligencia Artificial (IA)** para la optimizaciÃ³n de cÃ³digo, diseÃ±o de arquitectura y resoluciÃ³n de problemas tÃ©cnicos durante su creaciÃ³n.

---

## ðŸ”§ SoluciÃ³n de Problemas (Troubleshooting)

* **No puedo conectar el mÃ³vil en Modo Offline:** 
  1. Comprueba que ambos dispositivos estÃ¡n en la misma red Wi-Fi (y que el router no tiene activada la "Aislamiento de AP / Guest mode").
  2. Revisa que el **puerto 3000** no estÃ© bloqueado por tu Firewall de Windows o software de seguridad.
  3. Se utiliza un certificado autofirmado, y al escanear el cÃ³digo QR desde el telÃ©fono, aparecerÃ¡ la advertencia 'Tu conexiÃ³n no es privada'. Necesitas hacer clic en Avanzado y luego en 'Continuar a tu_ip (sitio no seguro)'.

---

## ðŸ“„ Licencia

Este proyecto se distribuye bajo una **Licencia Personal No Comercial**. 
La descarga, clonaciÃ³n, acceso o utilizaciÃ³n de este repositorio o de cualquiera de sus archivos implica la aceptaciÃ³n de los tÃ©rminos del archivo [`LICENSE`](./LICENSE).

Se concede permiso para usar, estudiar y modificar este software Ãºnicamente con fines personales y educativos. **Queda estrictamente prohibido el uso comercial, la reventa o la redistribuciÃ³n con fines de lucro** sin la autorizaciÃ³n previa por escrito del autor.
