const { app, BrowserWindow, ipcMain, globalShortcut, clipboard, shell } = require('electron');
const path = require('path');
const Store = require('electron-store');
require('dotenv').config();

const store = new Store();
let mainWindow;

// Create the main floating window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 600,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  mainWindow.loadFile('index.html');

  // Open DevTools in development mode
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  // Remember window position
  const windowBounds = store.get('windowBounds');
  if (windowBounds) {
    mainWindow.setBounds(windowBounds);
  }

  // Save window position on close
  mainWindow.on('close', () => {
    store.set('windowBounds', mainWindow.getBounds());
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  // Register global shortcut to toggle window visibility
  globalShortcut.register('CommandOrControl+Shift+A', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
      }
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

// IPC Handlers

// Toggle window visibility
ipcMain.on('toggle-window', () => {
  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    mainWindow.show();
  }
});

// Minimize window
ipcMain.on('minimize-window', () => {
  mainWindow.minimize();
});

// Close window
ipcMain.on('close-window', () => {
  mainWindow.close();
});

// Get clipboard content
ipcMain.handle('get-clipboard', () => {
  return clipboard.readText();
});

// Open URL in default browser
ipcMain.handle('open-url', (event, url) => {
  try {
    // Ensure URL has protocol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    shell.openExternal(url);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get chat history from store
ipcMain.handle('get-chat-history', () => {
  return store.get('chatHistory', []);
});

// Save chat history to store
ipcMain.handle('save-chat-history', (event, history) => {
  store.set('chatHistory', history);
  return { success: true };
});

// Clear chat history
ipcMain.handle('clear-chat-history', () => {
  store.set('chatHistory', []);
  return { success: true };
});

// Get settings
ipcMain.handle('get-settings', () => {
  const storedSettings = store.get('settings', {
    apiKey: '',
    apiProvider: 'openai',
    model: 'gpt-3.5-turbo',
    assistantStyle: 'helpful',
    theme: 'dark'
  });
  
  // Prioritize environment variables for deployment
  return {
    ...storedSettings,
    apiKey: process.env.OPENAI_API_KEY || storedSettings.apiKey,
    model: process.env.MODEL || storedSettings.model,
    apiProvider: process.env.API_PROVIDER || storedSettings.apiProvider
  };
});

// Save settings
ipcMain.handle('save-settings', (event, settings) => {
  store.set('settings', settings);
  return { success: true };
});
