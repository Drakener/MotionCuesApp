const { app, BrowserWindow } = require('electron');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const QRCode = require('qrcode');

const PORT = 3000;

// Obtener el idioma seleccionado desde el menú principal (por defecto 'es')
const currentLang = global.appLang || 'es';

// Diccionario centralizado de traducciones
const translations = {
  es: {
    appTitle: "Sensor MotionCuesApp",
    appSub: "Coloca el móvil firmemente en el vehículo.",
    protectedAccess: "Acceso protegido",
    promptCode: "Introduce el código de 6 dígitos<br>que aparece en la pantalla del PC.",
    enterCodeErr: "Introduce los 6 dígitos",
    wrongCodeErr: "Código incorrecto",
    connErr: "Error de conexión",
    btnAccess: "Acceder",
    btnStart: "ACTIVAR SENSORES",
    btnStop: "DESCONECTAR",
    oled: "Modo Pantalla Negra OLED",
    oledWake: "Toca la pantalla para reactivar",
    colorLabel: "Color de los Puntos",
    white: "Blanco",
    blue: "Azul",
    sizeLabel: "Tamaño de los Puntos",
    small: "Discreto",
    normal: "Normal",
    large: "Grande",
    stStopped: "Estado: Detenido",
    stTransmitting: "Transmitiendo (Pantalla activa)",
    debugReady: "Listo para transmitir...",
    denied: "Permiso denegado",
    qrTitle: "Puntos Sensor MotionCuesApp",
    qrScan: "Escanea con el móvil",
    qrPin: "PIN de acceso:"
  },
  en: {
    appTitle: "MotionCuesApp Sensor",
    appSub: "Place phone securely in vehicle.",
    protectedAccess: "Protected Access",
    promptCode: "Enter the 6-digit code<br>shown on your PC screen.",
    enterCodeErr: "Enter all 6 digits",
    wrongCodeErr: "Incorrect code",
    connErr: "Connection error",
    btnAccess: "Access",
    btnStart: "START SENSORS",
    btnStop: "DISCONNECT",
    oled: "OLED Black Screen Mode",
    oledWake: "Tap screen to wake up",
    colorLabel: "Dot Color",
    white: "White",
    blue: "Blue",
    sizeLabel: "Dot Size",
    small: "Small",
    normal: "Normal",
    large: "Large",
    stStopped: "Status: Stopped",
    stTransmitting: "Transmitting (Screen active)",
    debugReady: "Ready to transmit...",
    denied: "Permission denied",
    qrTitle: "MotionCuesApp Sensor Dots",
    qrScan: "Scan with your phone",
    qrPin: "Access PIN:"
  }
};

const t = translations[currentLang] || translations.es;

let overlayWindow;
let cloudflareProcess = null;

const SECURITY_CODE = Math.floor(100000 + Math.random() * 900000).toString();
const validTokens = new Set();

function generateToken() {
  return crypto.randomBytes(16).toString('hex');
}

const isPackaged = app.isPackaged;

const cloudflaredName = process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared';
const cloudflarePath = isPackaged
  ? path.join(process.resourcesPath, cloudflaredName)
  : path.join(__dirname, cloudflaredName);

const iconPath = isPackaged
  ? path.join(process.resourcesPath, 'icon.ico')
  : path.join(__dirname, 'icon.ico');

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST');

  if (req.url.startsWith('/verify')) {
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const inputCode = (urlParams.get('code') || '').trim();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (inputCode === SECURITY_CODE) {
      const token = generateToken();
      validTokens.add(token);
      res.end(JSON.stringify({ success: true, token: token }));
    } else {
      res.end(JSON.stringify({ success: false }));
    }
    return;
  }

  if (req.url.startsWith('/checkToken')) {
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const token = urlParams.get('token');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ valid: validTokens.has(token) }));
    return;
  }

  if (req.url.startsWith('/data')) {
    const urlParams = new URLSearchParams(req.url.split('?')[1]);
    const token = urlParams.get('token');

    if (!validTokens.has(token)) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }

    const ax = parseFloat(urlParams.get('ax')) || 0;
    const ay = parseFloat(urlParams.get('ay')) || 0;
    const color = urlParams.get('color') || 'white';
    const size = urlParams.get('size') || 'normal';

    if (overlayWindow && overlayWindow.webContents) {
      overlayWindow.webContents.send('motion-data', { ax: ax, ay: ay, color: color, size: size });
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('OK');
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!DOCTYPE html>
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
#oledOverlay { display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #000000; z-index: 99999; cursor: pointer; align-items: center; justify-content: center; flex-direction: column; }
#oledOverlay span { color: #333; font-size: 13px; font-family: sans-serif; letter-spacing: 1px; }
#loginOverlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #0d0d0d; z-index: 999999; display: flex; align-items: center; justify-content: center; flex-direction: column; padding: 30px; box-sizing: border-box; }
#loginOverlay h2 { margin-bottom: 8px; }
#loginOverlay p { color: #a1a1a6; font-size: 14px; margin-top: 0; }
#codeInput { width: 220px; text-align: center; font-size: 32px; letter-spacing: 12px; padding: 16px 10px; border-radius: 14px; border: 2px solid #3a3a3c; background: #1c1c1e; color: #fff; margin-top: 20px; font-weight: 700; }
#codeInput:focus { outline: none; border-color: #007aff; }
#loginBtn { width: 220px; margin-top: 18px; padding: 16px; font-size: 17px; font-weight: 700; border-radius: 14px; border: none; background: #007aff; color: white; cursor: pointer; }
#loginError { color: #ff3b30; margin-top: 14px; font-size: 14px; min-height: 18px; }
#mainContent { display: none; }
</style>
</head>
<body>

<div id="loginOverlay">
  <h2>${t.protectedAccess}</h2>
  <p>${t.promptCode}</p>
  <input id="codeInput" type="tel" maxlength="6" inputmode="numeric" pattern="[0-9]*" placeholder="------" autofocus>
  <button id="loginBtn" onclick="verifyCode()">${t.btnAccess}</button>
  <p id="loginError"></p>
</div>

<div id="mainContent">
  <div id="oledOverlay" onclick="toggleOledMode()">
    <span>${t.oledWake}</span>
  </div>

  <h2>${t.appTitle}</h2>
  <p style="color: #a1a1a6; font-size: 14px;">${t.appSub}</p>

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
</div>

<script>
let isActive = false;
let lastSend = 0;
let currentColor = 'white';
let currentSize = 'normal';
let wakeLock = null;
let audioCtx = null;
let silentInterval = null;
let authToken = localStorage.getItem('authToken') || null;

const btn = document.getElementById('mainBtn');
const debug = document.getElementById('debug');
const st = document.getElementById('st');
const oledOverlay = document.getElementById('oledOverlay');
const loginOverlay = document.getElementById('loginOverlay');
const mainContent = document.getElementById('mainContent');
const codeInput = document.getElementById('codeInput');
const loginError = document.getElementById('loginError');

function showMain() {
  loginOverlay.style.display = 'none';
  mainContent.style.display = 'block';
}

function verifyCode() {
  const code = codeInput.value.trim();
  if (code.length !== 6) {
    loginError.innerText = "${t.enterCodeErr}";
    return;
  }
  fetch('/verify?code=' + code)
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.success) {
        authToken = data.token;
        localStorage.setItem('authToken', authToken);
        loginError.innerText = '';
        showMain();
      } else {
        loginError.innerText = "${t.wrongCodeErr}";
        codeInput.value = '';
      }
    })
    .catch(function() { loginError.innerText = "${t.connErr}"; });
}

codeInput.addEventListener('keyup', function(e) {
  if (e.key === 'Enter') verifyCode();
});

window.addEventListener('load', function() {
  if (authToken) {
    fetch('/checkToken?token=' + authToken)
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d.valid) {
          showMain();
        } else {
          localStorage.removeItem('authToken');
          authToken = null;
        }
      })
      .catch(function() {});
  }
});

function toggleOledMode() {
  if (oledOverlay.style.display === 'flex') {
    oledOverlay.style.display = 'none';
  } else {
    oledOverlay.style.display = 'flex';
  }
}

function startAudioKeepAlive() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
    silentInterval = setInterval(function() {
      if (!audioCtx || !isActive) return;
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      gainNode.gain.value = 0.0001;
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      setTimeout(function() { oscillator.stop(); }, 100);
    }, 10000);
  } catch (e) {
    console.log('Audio Keep-Alive no soportado', e);
  }
}

function stopAudioKeepAlive() {
  if (silentInterval) clearInterval(silentInterval);
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
    }
  } catch (err) {
    console.log('Error Wake Lock:', err);
  }
}

async function releaseWakeLock() {
  if (wakeLock !== null) {
    try {
      await wakeLock.release();
      wakeLock = null;
    } catch (err) {
      console.log('Error Wake Lock release:', err);
    }
  }
}

function sendCurrentConfig() {
  fetch('/data?ax=0&ay=0&color=' + currentColor + '&size=' + currentSize + '&token=' + authToken, { cache: 'no-store' }).catch(function(){});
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
  requestWakeLock();
  startAudioKeepAlive();
  btn.className = 'btn btn-on';
  btn.innerText = "${t.btnStop}";
  st.innerText = "${t.stTransmitting}";
}

function stopListening() {
  isActive = false;
  window.removeEventListener('devicemotion', handleMotion, true);
  releaseWakeLock();
  stopAudioKeepAlive();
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
  fetch('/data?ax=' + ax + '&ay=' + ay + '&color=' + currentColor + '&size=' + currentSize + '&token=' + authToken, { cache: 'no-store' }).catch(function(){});
}

document.addEventListener('visibilitychange', async () => {
  if (wakeLock !== null && document.visibilityState === 'visible' && isActive) {
    await requestWakeLock();
  }
});
</script>
</body>
</html>`);
});

server.listen(PORT, '0.0.0.0');

function startCloudflared() {
  return new Promise((resolve) => {
    cloudflareProcess = spawn(cloudflarePath, ['tunnel', '--url', `http://localhost:${PORT}`]);

    cloudflareProcess.stdout.on('data', (data) => {
      console.log(`Cloudflare output: ${data}`);
    });

    cloudflareProcess.stderr.on('data', (data) => {
      const msg = data.toString();
      console.log(`Cloudflare error/info: ${msg}`);
      const match = msg.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
      if (match) {
        resolve(match[0]);
      }
    });
  });
}

app.whenReady().then(async () => {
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
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  // Fuerza el nivel más alto de superposición (por encima de juegos en pantalla completa, otros overlays, etc.)
  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Reafirma el "always on top" periódicamente, por si otra ventana (juego, launcher, etc.) se lo roba
  setInterval(() => {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.setAlwaysOnTop(true, 'screen-saver');
    }
  }, 3000);


  const publicURL = await startCloudflared();

  QRCode.toDataURL(publicURL, { margin: 1, width: 180 }).then((qrImageData) => {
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
      '  <span style="font-size:10px; color:#30d158; margin-top:6px;">' + publicURL + '</span><br>',
      '  <div style="font-size:11px; color:#aaa; margin-top:8px;">' + t.qrPin + '</div>',
      '  <div class="pin-code">' + SECURITY_CODE + '</div>',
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
});

app.on('will-quit', () => {
  if (cloudflareProcess) {
    cloudflareProcess.kill();
  }
});
