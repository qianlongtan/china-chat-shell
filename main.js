const { app, BrowserWindow, WebContentsView, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const SIDEBAR_W = 220;
const TOPBAR_H = 48;

// 读取模型配置（config.json 与 main.js 同目录，可随时手改后重启）
function loadModels() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8');
    const json = JSON.parse(raw);
    return Array.isArray(json.models) ? json.models : [];
  } catch (err) {
    console.error('[chat-shell] 读取 config.json 失败:', err.message);
    return [];
  }
}

const MODELS = loadModels();

let win = null;
const views = new Map(); // id -> WebContentsView
let currentId = null;

function contentSize() {
  const [width, height] = win.getContentSize();
  return { w: Math.max(0, width - SIDEBAR_W), h: Math.max(0, height - TOPBAR_H) };
}

function applyBounds(view) {
  const { w, h } = contentSize();
  view.setBounds({ x: SIDEBAR_W, y: TOPBAR_H, width: w, height: h });
}

function updateAllBounds() {
  const { w, h } = contentSize();
  views.forEach((v) => {
    v.setBounds({ x: SIDEBAR_W, y: TOPBAR_H, width: w, height: h });
  });
}

function createView(model) {
  const view = new WebContentsView({
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  // 网页里点开的链接交给系统默认浏览器
  view.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  view.webContents.loadURL(model.url);
  return view;
}

function showModel(id) {
  const model = MODELS.find((m) => m.id === id);
  if (!model || currentId === id || !win) return;

  let view = views.get(id);
  if (!view) {
    view = createView(model);
    views.set(id, view);
  }

  const old = currentId ? views.get(currentId) : null;
  if (old) win.contentView.removeChildView(old);

  win.contentView.addChildView(view);
  applyBounds(view);
  currentId = id;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 960,
    minHeight: 620,
    backgroundColor: '#0b0d12',
    title: 'Chat Shell',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile('index.html');
  win.on('resize', updateAllBounds);
  return win;
}

ipcMain.handle('shell:get-models', () => MODELS);
ipcMain.on('shell:switch-model', (e, id) => showModel(id));
ipcMain.on('shell:reload-model', () => {
  const v = views.get(currentId);
  if (v) v.webContents.reload();
});

app.whenReady().then(() => {
  createWindow();
  win.webContents.once('did-finish-load', () => {
    if (MODELS.length) showModel(MODELS[0].id);
  });
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
