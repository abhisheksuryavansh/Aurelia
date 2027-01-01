const { app, BrowserWindow, shell } = require("electron");
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "..");
const BACKEND_DIR = path.join(ROOT_DIR, "backend");
const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");
const BACKEND_URL = process.env.AURELIA_BACKEND_URL || "http://127.0.0.1:4000";
const FRONTEND_URL = process.env.AURELIA_FRONTEND_URL || "http://127.0.0.1:3000";

const children = [];
let mainWindow = null;

function checkUrl(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForUrl(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await checkUrl(url)) return true;
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

function spawnService(command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
    stdio: "pipe",
    windowsHide: true,
  });
  child.stdout?.on("data", (d) => process.stdout.write(d));
  child.stderr?.on("data", (d) => process.stderr.write(d));
  children.push(child);
  return child;
}

async function ensureServices() {
  const backendUp = await checkUrl(`${BACKEND_URL}/health`);
  if (!backendUp && fs.existsSync(path.join(BACKEND_DIR, "server.js"))) {
    const envFile = path.join(BACKEND_DIR, ".env");
    const args = fs.existsSync(envFile)
      ? ["--env-file=.env", "server.js"]
      : ["server.js"];
    spawnService(process.execPath, args, BACKEND_DIR);
    await waitForUrl(`${BACKEND_URL}/health`, 15000);
  }

  const frontendUp = await checkUrl(FRONTEND_URL);
  if (!frontendUp) {
    const nextBin = path.join(FRONTEND_DIR, "node_modules", "next", "dist", "bin", "next");
    const hasBuild = fs.existsSync(path.join(FRONTEND_DIR, ".next", "BUILD_ID"));
    const mode = hasBuild ? "start" : "dev";
    if (fs.existsSync(nextBin)) {
      spawnService(process.execPath, [nextBin, mode, "-p", "3000"], FRONTEND_DIR);
    } else {
      const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
      spawnService(npmCmd, ["run", mode], FRONTEND_DIR);
    }
    await waitForUrl(FRONTEND_URL, 30000);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 420,
    minHeight: 640,
    title: "Aurelia — The Habit Tracker",
    backgroundColor: "#0b1612",
    autoHideMenuBar: true,
    icon: path.join(FRONTEND_DIR, "public", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.loadURL(FRONTEND_URL);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function stopChildren() {
  for (const child of children) {
    if (!child.killed) {
      try {
        child.kill();
      } catch {}
    }
  }
}

app.whenReady().then(async () => {
  await ensureServices();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("will-quit", stopChildren);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
