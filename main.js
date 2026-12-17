
require("dotenv").config();

const { app, BrowserWindow, ipcMain } = require("electron");
const db = require("./db");

function createWindow() {
    const win = new BrowserWindow({
        width: 1100,
        height: 750,
        minWidth: 1024,
        minHeight: 700,
        webPreferences: {
            preload: __dirname + "/preload.js",
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.loadFile("index.html");
}

function handleRequest(channel, action) {
    ipcMain.handle(channel, async (event, ...args) => {
        try {
            const data = await action(...args);
            return { ok: true, data };
        } catch (error) {
            console.error("Помилка " + channel + ":", error);
            return { ok: false, error: error.message };
        }
    });
}

handleRequest("ping", () => "pong");

handleRequest("items:list", () => db.list());
handleRequest("items:create", (data) => db.create(data));
handleRequest("items:update", (id, data) => db.update(id, data));
handleRequest("items:delete", (id) => db.delete(id));

handleRequest("history:list", () => db.historyList());
handleRequest("history:create", (action, computer) =>
    db.historyCreate(action, computer)
);

app.whenReady().then(async () => {
    try {
        await db.connect();
        console.log("MongoDB connected successfully");

        createWindow();
    } catch (error) {
        console.error("MongoDB connection error:", error);
        app.quit();
    }
});
