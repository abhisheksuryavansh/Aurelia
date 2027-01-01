const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("aureliaDesktop", {
  platform: process.platform,
});
