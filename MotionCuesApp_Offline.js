const { app, BrowserWindow } = require('electron');
const path = require('path');
const https = require('https');
const os = require('os');
const selfsigned = require('selfsigned');
const QRCode = require('qrcode');
const forge = require('node-forge'); 

const PORT = 3000;
let overlayWindow;

// Obtener el idioma seleccionado desde el menú principal (por defecto 'es')
const currentLang = global.appLang || 'es';

// Diccionario centralizado de traducciones
const translations = {
  es: {
    appTitle: "Sensor MotionCuesApp",
    verified: "🔒 Sesión Segura Verificada",
    btnStart: "ACTIVAR SENSORES",
    btnStop: "DESCONECTAR",
    oled: "🌑 Modo Pantalla Negra OLED",
    oledWake: "Toca la pantalla para reactivar",
    colorLabel: "Color de los Puntos",
    white: "Blanco",
    blue: "Azul",
    sizeLabel: "Tamaño de los Puntos",
    small: "Discreto",
    normal: "Normal",
    large: "Grande",
    stStopped: "Estado: Detenido",
    stTransmitting: "Transmitiendo movimiento...",
    debugReady: "Listo para transmitir...",
    denied: "Permiso denegado",
    loginPrompt: "Introduce el código de 6 dígitos que aparece en la pantalla de tu ordenador.",
    loginBtn: "Acceder",
    loginError: "Código PIN incorrecto. Inténtalo de nuevo.",
    qrTitle: "Puntos Sensor MotionCuesApp",
    qrScan: "Escanea con el móvil",
    qrPin: "PIN de acceso:"
  },
  en: {
    appTitle: "MotionCuesApp Sensor",
    verified: "?? Secure Verified Session",
    btnStart: "START SENSORS",
    btnStop: "DISCONNECT",
    oled: "?? OLED Black Screen Mode",
    oledWake: "Tap screen to wake up",
    colorLabel: "Dot Color",
    white: "White",
    blue: "Blue",
    sizeLabel: "Dot Size",
    small: "Small",
    normal: "Normal",
    large: "Large",
    stStopped: "Status: Stopped",
    stTransmitting: "Transmitting motion...",
    debugReady: "Ready to transmit...",
    denied: "Permission denied",
    loginPrompt: "Enter the 6-digit code shown on your computer screen.",
    loginBtn: "Access",
    loginError: "Incorrect PIN code. Please try again.",
    qrTitle: "MotionCuesApp Sensor Dots",
    qrScan: "Scan with your phone",
    qrPin: "Access PIN:"
  }
};

const t = translations[currentLang] || translations.es;

const AUTH_PIN = Math.floor(100000 + Math.random() * 900000).toString();
console.log(`[Seguridad] PIN de acceso generado: ${AUTH_PIN}`);

const iconPath = app.isPackaged
  ? path.join(process.resourcesPath, 'icon.ico')
  : path.join(__dirname, 'icon.ico');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        if (!name.toLowerCase().includes('veth') && !name.toLowerCase().includes('wsl') && !name.toLowerCase().includes('vmnet')) {
          return net.address;
        }
      }
    }
  }
  return '127.0.0.1';
}

const LOCAL_IP = getLocalIP();
const FIX_URL = `https://${LOCAL_IP}:${PORT}`;

let pemKey, pemCert;
try {
  const pki = forge.pki;
  const keys = pki.rsa.generateKeyPair(2048);
  const cert = pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = '01';
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1);
  
  const attrs = [{ name: 'commonName', value: LOCAL_IP }];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.setExtensions([
    { name: 'subjectAltName', altNames: [{ type: 2, value: LOCAL_IP }, { type: 2, value: 'localhost' }] }
  ]);
  
  cert.sign(keys.privateKey, forge.md.sha256.create());

  pemKey = pki.privateKeyToPem(keys.privateKey);
  pemCert = pki.certificateToPem(cert);
} catch (e) {
  console.error('[Error] Fallo al generar certificado con node-forge:', e);
}

const serverOptions = {
  key: pemKey,
  cert: pemCert,
  minVersion: 'TLSv1.2'
};

const server = https.createServer(serverOptions, (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST');

  const parsedUrl = new URL(req.url, `https://${req.headers.host}`);
  const pathname = parsedUrl.pathname;
  const urlParams = parsedUrl.searchParams;
  
  const pinInput = urlParams.get('pin');

  if (pathname.startsWith('/login')) {
    if (pinInput === AUTH_PIN) {
      res.writeHead(302, { 'Location': `/?session=${AUTH_PIN}` });
      res.end();
      return;
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${t.appTitle}</title>
          <style>
            body { font-family: -apple-system, sans-serif; text-align: center; padding: 40px 20px; background: #0d0d0d; color: #fff; }
            input { padding: 15px; font-size: 22px; width: 80%; max-width: 250px; text-align: center; border-radius: 12px; border: 1px solid #333; background: #1c1c1e; color: #fff; margin-bottom: 15px; }
            button { padding: 15px 30px; font-size: 18px; border-radius: 12px; border: none; background: #ff3b30; color: white; font-weight: bold; cursor: pointer; }
            .error { color: #ff3b30; margin-bottom: 15px; font-weight: 600; }
          </style>
        </head>
        <body>
          <h2>${t.appTitle}</h2>
          <p class="error">${t.loginError}</p>
          <form action="/login" method="GET">
            <input type="text" name="pin" placeholder="------" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"><br>
            <button type="submit">${t.loginBtn}</button>
          </form>
        </body>
        </html>
      `);
      return;
    }
  }

  const currentSessionPin = urlParams.get('session') || pinInput;

  if (currentSessionPin !== AUTH_PIN) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${t.appTitle}</title>
        <style>
          body { font-family: -apple-system, sans-serif; text-align: center; padding: 40px 20px; background: #0d0d0d; color: #fff; }
          input { padding: 15px; font-size: 22px; width: 80%; max-width: 250px; text-align: center; border-radius: 12px; border: 1px solid #333; background: #1c1c1e; color: #fff; margin-bottom: 15px; letter-spacing: 4px; }
          button { padding: 15px 30px; font-size: 18px; border-radius: 12px; border: none; background: #007aff; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 4px 15px rgba(0, 122, 255, 0.4); }
        </style>
      </head>
      <body>
        <h2>${t.appTitle}</h2>
        <p style="color: #a1a1a6; font-size: 14px;">${t.loginPrompt}</p>
        <form action="/login" method="GET">
          <input type="tel" name="pin" placeholder="------" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"><br>
          <button type="submit">${t.loginBtn}</button>
        </form>
      </body>
      </html>
    `);
    return;
  }

  if (pathname === '/data') {
    const ax = parseFloat(urlParams.get('ax')) || 0;
    const ay = parseFloat(urlParams.get('ay')) || 0;
    const color = urlParams.get('color') || 'white';
    const size = urlParams.get('size') || 'normal';

    if (overlayWindow && overlayWindow.webContents) {
      overlayWindow.webContents.send('motion-data', { ax, ay, color, size });
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('OK');
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${t.appTitle}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; text-align: center; padding: 25px 20px; background: #0d0d0d; color: #fff; margin: 0; }
        .btn { width: 100%; padding: 22px; font-size: 20px; font-weight: 700; border-radius: 18px; border: none; color: white; cursor: pointer; margin-top: 20px; transition: all 0.2s; }
        .btn-off { background: #007aff; box-shadow: 0 4px 15px rgba(0, 122, 255, 0.4); }
        .btn-on { background: #ff3b30; box-shadow: 0 4px 15px rgba(255, 59, 48, 0.4); }
        .btn-oled { background: #2c2c2e; color: #30d158; border: 1px solid #3a3a3c; font-size: 15px; padding: 14px; margin-top: 10px; width: 100%; border-radius: 14px; cursor: pointer; font-weight: 600; }
        
        .selector-label { margin-top: 22px; font-size: 13px; color: #a1a1a6; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .picker { display: flex; justify-content: center; gap: 8px; margin-top: 10px; }
        .picker-btn { flex: 1; padding: 12px 8px; font-size: 14px; font-weight: 600; border-radius: 12px; border: 2px solid transparent; background: #1c1c1e; color: #8e8e93; cursor: pointer; transition: all 0.2s; }
        .picker-btn.active-white { border-color: #ffffff; color: #ffffff; background: #2c2c2e; }
        .picker-btn.active-blue { border-color: #00aaff; color: #00aaff; background: #1a2936; }
        .picker-btn.active-size { border-color: #30d158; color: #30d158; background: #1a3322; }
        #st { margin-top: 22px; font-size: 14px; color: #8e8e93; }
        #debug { margin-top: 10px; font-size: 13px; color: #30d158; font-family: monospace; }

        #oledOverlay {
          display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: #000000; z-index: 99999; cursor: pointer;
          align-items: center; justify-content: center; flex-direction: column;
        }
        #oledOverlay span { color: #333; font-size: 13px; font-family: sans-serif; letter-spacing: 1px; }
      </style>
    </head>
    <body>

      <div id="oledOverlay" onclick="toggleOledMode()">
        <span>${t.oledWake}</span>
      </div>

      <h2>${t.appTitle}</h2>
      <p style="color: #30d158; font-size: 13px; font-weight: 600;">${t.verified}</p>
      
      <button id="mainBtn" class="btn btn-off">${t.btnStart}</button>
      <button class="btn-oled" onclick="toggleOledMode()">${t.oled}</button>

      <div class="selector-label">${t.colorLabel}</div>
      <div class="picker">
        <button id="btnWhite" class="picker-btn active-white" onclick="selectColor('white')">${t.white}</button>
        <button id="btnBlue" class="picker-btn" onclick="selectColor('blue')">${t.blue}</button>
      </div>

      <div class="selector-label">${t.sizeLabel}</div>
      <div class="picker">
        <button id="sizeSmall" class="picker-btn" onclick="selectSize('small')">${t.small}</button>
        <button id="sizeNormal" class="picker-btn active-size" onclick="selectSize('normal')">${t.normal}</button>
        <button id="sizeLarge" class="picker-btn" onclick="selectSize('large')">${t.large}</button>
      </div>

      <p id="st">${t.stStopped}</p>
      <div id="debug">${t.debugReady}</div>

      <script>
        const sessionPin = "${AUTH_PIN}";
        let isActive = false;
        let lastSend = 0;
        let currentColor = 'white';
        let currentSize = 'normal';

        const btn = document.getElementById('mainBtn');
        const debug = document.getElementById('debug');
        const st = document.getElementById('st');
        const oledOverlay = document.getElementById('oledOverlay');

        function toggleOledMode() {
          if (oledOverlay.style.display === 'flex') {
            oledOverlay.style.display = 'none';
          } else {
            oledOverlay.style.display = 'flex';
          }
        }

        function sendCurrentConfig() {
          fetch('/data?session=' + sessionPin + '&ax=0&ay=0&color=' + currentColor + '&size=' + currentSize, { cache: 'no-store' }).catch(()=>{});
        }

        function selectColor(color) {
          currentColor = color;
          document.getElementById('btnWhite').className = 'picker-btn' + (color === 'white' ? ' active-white' : '');
          document.getElementById('btnBlue').className = 'picker-btn' + (color === 'blue' ? ' active-blue' : '');
          sendCurrentConfig();
        }

        function selectSize(size) {
          currentSize = size;
          document.getElementById('sizeSmall').className = 'picker-btn' + (size === 'small' ? ' active-size' : '');
          document.getElementById('sizeNormal').className = 'picker-btn' + (size === 'normal' ? ' active-size' : '');
          document.getElementById('sizeLarge').className = 'picker-btn' + (size === 'large' ? ' active-size' : '');
          sendCurrentConfig();
        }

        btn.addEventListener('click', async () => {
          if (!isActive) {
            if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
              try {
                const response = await DeviceMotionEvent.requestPermission();
                if (response === 'granted') {
                  startListening();
                } else {
                  debug.innerText = "${t.denied}";
                }
              } catch (e) {
                debug.innerText = 'Error: ' + e.message;
              }
            } else {
              startListening();
            }
          } else {
            stopListening();
          }
        });

        function startListening() {
          isActive = true;
          window.addEventListener('devicemotion', handleMotion, true);
          btn.className = 'btn btn-on';
          btn.innerText = "${t.btnStop}";
          st.innerText = "${t.stTransmitting}";
        }

        function stopListening() {
          isActive = false;
          window.removeEventListener('devicemotion', handleMotion, true);
          btn.className = 'btn btn-off';
          btn.innerText = "${t.btnStart}";
          st.innerText = "${t.stStopped}";
          debug.innerText = 'AX: 0.00 | AY: 0.00';
          sendCurrentConfig();
        }

        function handleMotion(e) {
          if (!isActive) return;

          const acc = e.accelerationIncludingGravity || e.acceleration;
          if (!acc) return;

          const now = Date.now();
          if (now - lastSend < 30) return;
          lastSend = now;

          const ax = (acc.x || 0).toFixed(2);
          const ay = (acc.y || 0).toFixed(2);

          debug.innerText = 'AX: ' + ax + ' | AY: ' + ay;
          fetch('/data?session=' + sessionPin + '&ax=' + ax + '&ay=' + ay + '&color=' + currentColor + '&size=' + currentSize, { cache: 'no-store' }).catch(()=>{});
        }
      </script>
    </body>
    </html>
  `);
});

server.on('tlsClientError', (err, socket) => {
  console.error('[Error de TLS en el servidor]:', err.message);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Red] Servidor HTTPS escuchando en ${FIX_URL}`);
});

function createOverlayWindow() {
  overlayWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    icon: iconPath,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });

  overlayWindow.maximize();
  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  setInterval(() => {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    }
  }, 3000);

  QRCode.toDataURL(FIX_URL, { margin: 1, width: 180 }).then((qrImageData) => {
    const htmlPayload = [
      '<!DOCTYPE html>',
      '<html>',
      '<head>',
      '<style>',
      'body { margin: 0; overflow: hidden; background: transparent; user-select: none; pointer-events: none; }',
      '.dot { position: absolute; border-radius: 50%; will-change: transform, background, box-shadow, width, height; transition: background 0.3s ease, box-shadow 0.3s ease, width 0.3s ease, height 0.3s ease; }',
      '.size-small { width: 10px; height: 10px; margin-left: -5px; margin-top: -5px; }',
      '.size-normal { width: 14px; height: 14px; margin-left: -7px; margin-top: -7px; }',
      '.size-large { width: 20px; height: 20px; margin-left: -10px; margin-top: -10px; }',
      '.dot-white { background: rgba(255, 255, 255, 0.85); box-shadow: 0 0 12px rgba(255, 255, 255, 0.7), 0 0 4px rgba(255, 255, 255, 1); }',
      '.dot-blue { background: rgba(0, 180, 255, 0.9); box-shadow: 0 0 14px rgba(0, 170, 255, 0.8), 0 0 5px rgba(0, 220, 255, 1); }',
      '#qr-box { position: fixed; top: 25px; left: 50%; transform: translateX(-50%); background: rgba(18, 18, 18, 0.92); backdrop-filter: blur(10px); padding: 16px 20px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.1); text-align: center; color: white; font-family: -apple-system, sans-serif; font-size: 13px; z-index: 9999; pointer-events: auto; box-shadow: 0 10px 30px rgba(0,0,0,0.5); width: 220px; }',
      '#qr-box img { border-radius: 10px; margin-top: 10px; width: 180px; height: 180px; }',
      '.pin-code { font-size: 20px; font-weight: bold; letter-spacing: 3px; color: #ff3b30; background: rgba(255, 59, 48, 0.1); padding: 6px 12px; border-radius: 8px; display: inline-block; margin-top: 8px; border: 1px dashed rgba(255, 59, 48, 0.4); }',
      '</style>',
      '</head>',
      '<body>',
      '<div id="qr-box">',
      '  <b>' + t.qrTitle + '</b><br>',
      '  <span style="font-size:11px; color:#aaa;">' + t.qrScan + '</span><br>',
      '  <img src="' + qrImageData + '"><br>',
      '  <span style="font-size:10px; color:#30d158; margin-top:6px;">' + FIX_URL + '</span><br>',
      '  <div style="font-size:11px; color:#aaa; margin-top:8px;">' + t.qrPin + '</div>',
      '  <div class="pin-code">' + AUTH_PIN + '</div>',
      '</div>',
      '<div id="container"></div>',
      '<script>',
      '  const { ipcRenderer } = require("electron");',
      '  const container = document.getElementById("container");',
      '  const dots = [];',
      '  const dotConfigs = [',
      '    { x: 2, y: 15 }, { x: 3, y: 35 }, { x: 2, y: 55 }, { x: 4, y: 75 }, { x: 2, y: 90 },',
      '    { x: 8, y: 25 }, { x: 7, y: 48 }, { x: 9, y: 68 },',
      '    { x: 98, y: 15 }, { x: 97, y: 35 }, { x: 98, y: 55 }, { x: 96, y: 75 }, { x: 98, y: 90 },',
      '    { x: 92, y: 25 }, { x: 93, y: 48 }, { x: 91, y: 68 },',
      '    { x: 30, y: 3 }, { x: 70, y: 3 }, { x: 30, y: 97 }, { x: 70, y: 97 }',
      '  ];',
      '  dotConfigs.forEach(cfg => {',
      '    const dot = document.createElement("div");',
      '    dot.className = "dot dot-white size-normal";',
      '    dot.style.left = cfg.x + "vw";',
      '    dot.style.top = cfg.y + "vh";',
      '    container.appendChild(dot);',
      '    dots.push(dot);',
      '  });',
      '  let targetX = 0, targetY = 0;',
      '  let currentX = 0, currentY = 0;',
      '  ipcRenderer.on("motion-data", (event, data) => {',
      '    const qrBox = document.getElementById("qr-box");',
      '    if (qrBox && (data.ax !== 0 || data.ay !== 0)) {',
      '      qrBox.style.display = "none";',
      '    }',
      '    const colorClass = data.color === "blue" ? "dot-blue" : "dot-white";',
      '    const sizeClass = "size-" + (data.size || "normal");',
      '    const fullClass = "dot " + colorClass + " " + sizeClass;',
      '    dots.forEach(dot => {',
      '      if (dot.className !== fullClass) {',
      '        dot.className = fullClass;',
      '      }',
      '    });',
      '    targetX = -data.ax * 28;',
      '    targetY = data.ay * 28;',
      '  });',
      '  function updatePhysics() {',
      '    currentX += (targetX - currentX) * 0.12;',
      '    currentY += (targetY - currentY) * 0.12;',
      '    const transformStr = "translate3d(" + currentX.toFixed(2) + "px, " + currentY.toFixed(2) + "px, 0)";',
      '    dots.forEach(dot => {',
      '      dot.style.transform = transformStr;',
      '    });',
      '    requestAnimationFrame(updatePhysics);',
      '  }',
      '  updatePhysics();',
      '</script>',
      '</body>',
      '</html>'
    ].join('\n');

    overlayWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(htmlPayload));
  });
}

app.whenReady().then(createOverlayWindow);