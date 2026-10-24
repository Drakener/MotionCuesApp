const { app, BrowserWindow, ipcMain, dialog, Tray, Menu, globalShortcut } = require('electron');
const path = require('path');
// Leer versión y autor desde el package.json
const { version, author } = require('./package.json');
const forge = require('node-forge');

global.appLang = 'es';

process.on('uncaughtException', (err) => {
  console.error('ERROR NO CAPTURADO:', err);
  dialog.showErrorBox('Error inesperado', err.stack || err.message || String(err));
});

let launcherWindow;
let tray = null;

const iconPath = app.isPackaged
  ? path.join(process.resourcesPath, 'icon.ico')
  : path.join(__dirname, 'icon.ico');

function createTray() {
  try {
    tray = new Tray(iconPath);
  } catch (e) {
    console.error('No se pudo cargar el icono de la bandeja:', e);
    return;
  }

  const contextMenu = Menu.buildFromTemplate([
    { label: 'MotionCuesApp Overlay', enabled: false },
    { type: 'separator' },
    { label: 'Cerrar Aplicacion', click: () => { app.quit(); } }
  ]);

  tray.setToolTip('MotionCuesApp Overlay - Clic derecho para cerrar');
  tray.setContextMenu(contextMenu);
}

app.whenReady().then(() => {
	app.setName('MotionCuesApp');
  createTray();

  globalShortcut.register('CommandOrControl+Alt+Shift+Q', () => {
    app.quit();
  });

  launcherWindow = new BrowserWindow({
    width: 440,
    height: 540,
    resizable: false,
    frame: true,
    autoHideMenuBar: true,
    title: "MotionCuesApp",
    icon: iconPath,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  launcherWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #121214;
          color: #ffffff;
          padding: 25px;
          margin: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          box-sizing: border-box;
        }
        .lang-bar {
          display: flex;
          justify-content: flex-end;
          width: 100%;
          gap: 8px;
          margin-bottom: 15px;
        }
        .lang-btn {
          background: #1c1c1e;
          border: 1px solid #333;
          color: #8e8e93;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.2s;
        }
        .lang-btn.active {
          background: #007aff;
          color: white;
          border-color: #007aff;
        }
        h2 { margin-top: 0; font-size: 20px; color: #fff; }
        p { color: #a1a1a6; font-size: 13px; text-align: center; margin-bottom: 20px; line-height: 1.4; }
        .card {
          width: 100%;
          background: #1c1c1e;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }
        .card:hover {
          background: #2c2c2e;
          border-color: #007aff;
          transform: translateY(-2px);
        }
        .card-title { font-weight: 700; font-size: 15px; color: #30d158; margin-bottom: 4px; }
        .card-desc { font-size: 12px; color: #8e8e93; }
		.footer {
          margin-top: 20px;
          font-size: 11px;
          color: #636366;
          text-align: center;
          width: 100%;
          border-top: 1px solid rgba(255,255,255,0.05);
          padding-top: 12px;
          letter-spacing: 0.3px;
        }
      </style>
    </head>
    <body>
      <div class="lang-bar">
        <button id="btnEs" class="lang-btn active" onclick="setLang('es')">&#127466;&#127480; ES</button>
        <button id="btnEn" class="lang-btn" onclick="setLang('en')">&#127468;&#127463; EN</button>
      </div>

      <h2 id="txtTitle">Panel MotionCuesApp</h2>
      <p id="txtSub">Selecciona la version del servidor que deseas iniciar para conectar con tu movil:</p>

      <div class="card" onclick="launch('offline')">
        <div class="card-title" id="tOffTitle">&#128274; Modo Offline / HTTPS Directo (RECOMENDADO)</div>
        <div class="card-desc" id="tOffDesc">Conexion local por IP directa. No requiere internet. Muestra la pantalla de advertencia SSL en el movil solo la 1a vez.</div>
      </div>

      <div class="card" onclick="launch('http')">
        <div class="card-title" id="tOnTitle">&#9889; Modo Online / HTTPS (Con Túnel)</div>
        <div class="card-desc" id="tOnDesc">Conexion por HTTPS estandar. Requiere tener internet en ambos dispositivos para utilizarse (no requiere estar en la misma red).</div>
      </div>

      <!-- Pie de página dinámico -->
      <div class="footer">
        v<span id="appVersion"></span> | ${author || 'MotionCuesApp'}
      </div>

      <script>
        // Rellenar la versión automáticamente al cargar
        document.getElementById('appVersion').innerText = '${version}';
        
        const { ipcRenderer } = require('electron');
        let selectedLang = 'es';

        const dict = {
          es: {
            title: "Panel MotionCuesApp",
            sub: "Selecciona la version del servidor que deseas iniciar para conectar con tu movil:",
            offTitle: "🔒 Modo Offline / HTTPS Directo (RECOMENDADO)",
            offDesc: "Conexion local por IP directa. No requiere internet. Muestra la pantalla de advertencia SSL en el movil solo la 1a vez.",
            onTitle: "⚡ Modo Online / HTTPS (Con Tunel)",
            onDesc: "Conexion por HTTPS estandar. Requiere tener internet en ambos dispositivos para utilizarse (no requiere estar en la misma red)."
          },
          en: {
            title: "MotionCuesApp Panel",
            sub: "Select the server version you wish to launch to connect with your mobile:",
            offTitle: "🔒 Offline Mode / Direct HTTPS (RECOMMENDED)",
            offDesc: "Local connection via direct IP. No internet required. Displays SSL warning screen on phone on 1st access.",
            onTitle: "⚡ Online Mode / HTTPS (Tunnel)",
            onDesc: "Standard HTTPS connection. Requires internet access on both devices (devices do not need to be on the same network)."
          }
        };

        function setLang(lang) {
          selectedLang = lang;
          document.getElementById('btnEs').className = 'lang-btn' + (lang === 'es' ? ' active' : '');
          document.getElementById('btnEn').className = 'lang-btn' + (lang === 'en' ? ' active' : '');
          
          const t = dict[lang];
          document.getElementById('txtTitle').innerText = t.title;
          document.getElementById('txtSub').innerText = t.sub;
          document.getElementById('tOffTitle').innerText = t.offTitle;
          document.getElementById('tOffDesc').innerText = t.offDesc;
          document.getElementById('tOnTitle').innerText = t.onTitle;
          document.getElementById('tOnDesc').innerText = t.onDesc;
        }

        function launch(mode) {
          ipcRenderer.send('start-mode', { mode: mode, lang: selectedLang });
        }
      </script>
    </body>
	
    </html>
  `)}`);
});

ipcMain.on('start-mode', (event, data) => {
  if (launcherWindow) launcherWindow.close();

  global.appLang = (data && data.lang) ? data.lang : 'es';
  const mode = (data && data.mode) ? data.mode : data;

  try {
    if (mode === 'offline') {
      require('./MotionCuesApp_Offline.js');
    } else if (mode === 'http') {
      require('./MotionCuesApp.js');
    }
  } catch (err) {
    console.error('Error al cargar el modulo:', err);
    dialog.showErrorBox('Error al iniciar el modo ' + mode, err.stack || err.message || String(err));
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});