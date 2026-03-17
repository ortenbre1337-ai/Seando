const { app, BrowserWindow, globalShortcut } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    title: 'Aether TCG'
  });

  // Register DevTools shortcut
  app.whenReady().then(() => {
    globalShortcut.register('CommandOrControl+Shift+I', () => {
      win.webContents.openDevTools();
    });
  });

  const isDev = process.env.NODE_ENV === 'development';
  
  if (isDev) {
    win.loadURL('http://localhost:3000');
    win.webContents.openDevTools();
  } else {
    // Use path.resolve to get absolute path
    const indexPath = path.resolve(__dirname, 'dist', 'index.html');
    const indexUrl = pathToFileURL(indexPath).toString();
    
    console.log('Attempting to load:', indexUrl);
    
    win.loadURL(indexUrl).catch(err => {
      console.error('Failed to load URL:', err);
    });
  }

  win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error(`Failed to load: ${errorCode} - ${errorDescription} at ${validatedURL}`);
  });

  // Open DevTools automatically if it fails to load
  win.webContents.on('dom-ready', () => {
    // win.webContents.openDevTools(); // Uncomment this if you want it always open
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  globalShortcut.unregisterAll();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
