// Desktop wrapper for Echoes of the Dorm. You normally do not need to edit this.
const { app, BrowserWindow, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// app:// lets the game load .glb models and audio, which a plain file:// page cannot
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

app.whenReady().then(() => {
  protocol.handle('app', request => {
    const name = decodeURIComponent(new URL(request.url).pathname).slice(1) || 'index.html';
    const file = path.join(__dirname, name);
    if (path.relative(__dirname, file).startsWith('..')) return new Response('', { status: 403 });
    if (name === 'index.html') {
      // use the bundled Three.js instead of the CDN, so the .exe works offline
      const html = fs.readFileSync(file, 'utf8')
        .replaceAll('https://cdn.jsdelivr.net/npm/three@0.160.0/', 'app://game/node_modules/three/');
      return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
    return net.fetch(pathToFileURL(file).toString());
  });

  const win = new BrowserWindow({ width: 1280, height: 760, autoHideMenuBar: true, title: 'Echoes of the Dorm' });
  win.removeMenu();
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') win.setFullScreen(!win.isFullScreen());
  });
  win.loadURL('app://game/index.html');
});
app.on('window-all-closed', () => app.quit());
