
require("dotenv").config();

const { app, BrowserWindow, ipcMain, Menu } = require("electron");
const db = require("./db");

// Створення головного вікна програми
function createWindow() {
    const win = new BrowserWindow({
        width: 1100,
        height: 750,
        minWidth: 1024,
        minHeight: 700,
        title: "SHARPCAT — Комп'ютерний клуб",
        webPreferences: {
            preload: __dirname + "/preload.js",
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    win.loadFile("index.html");
}

// Створення меню програми
function createMenu() {
    const template = [
        {
            label: "Файл",
            submenu: [
                {
                    label: "Перезавантажити",
                    accelerator: "Ctrl+R",
                    click: () => {
                        const win = BrowserWindow.getFocusedWindow();
                        if (win) win.reload();
                    }
                },
                { type: "separator" },
                {
                    label: "Вихід",
                    accelerator: "Alt+F4",
                    click: () => app.quit()
                }
            ]
        },
        {
            label: "Довідка",
            submenu: [
                {
                    label: "Гарячі клавіші",
                    click: () => {
                        const win = BrowserWindow.getFocusedWindow();

                        if (win) {
                            win.webContents.executeJavaScript(`
                                alert(
                                    "ГАРЯЧІ КЛАВІШІ SHARPCAT\\n\\n" +
                                    "Ctrl + N — додати комп'ютер\\n" +
                                    "Enter — підтвердити форму\\n" +
                                    "Escape — повернутися назад\\n" +
                                    "Ctrl + R — перезавантажити програму\\n" +
                                    "Alt + F4 — закрити програму"
                                );
                            `);
                        }
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// Обробка запитів від інтерфейсу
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

// Перевірка зв'язку
handleRequest("ping", () => "pong");

// Робота з комп'ютерами
handleRequest("items:list", () => db.list());
handleRequest("items:create", (data) => db.create(data));
handleRequest("items:update", (id, data) => db.update(id, data));
handleRequest("items:delete", (id) => db.delete(id));

// Робота з історією
handleRequest("history:list", () => db.historyList());
handleRequest("history:create", (action, computer) =>
    db.historyCreate(action, computer)
);

// Створення бронювання комп'ютера
handleRequest("bookings:create", (data) => db.createBooking(data));

// Робота магазину
handleRequest("shop:list", () => db.shopList());
handleRequest("shop:buy", (productId, quantity) =>
    db.shopBuy(productId, quantity)
);

// Робота оренди обладнання
handleRequest("rental:list", () => db.rentalList());
handleRequest("rental:create", (itemId, quantity, days) =>
    db.rentalCreate(itemId, quantity, days)
);

// Робота з ігровими сесіями
handleRequest("sessions:list", () => db.sessionList());

handleRequest("sessions:start", (computerId) =>
    db.sessionStart(computerId)
);

handleRequest("sessions:end", (sessionId) =>
    db.sessionEnd(sessionId)
);

// Отримання статистики клубу
handleRequest("statistics:get", () => db.statisticsGet());

// Підключення до бази даних та запуск програми
app.whenReady().then(async () => {
    try {
        await db.connect();
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection error:", error);
    }

    createMenu();
    createWindow();
});
