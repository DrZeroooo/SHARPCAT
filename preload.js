
const { contextBridge, ipcRenderer } = require("electron");

// Безпечний доступ інтерфейсу до функцій програми
contextBridge.exposeInMainWorld("api", {
    ping: () => ipcRenderer.invoke("ping"),

    // Робота з комп'ютерами
    itemsList: () => ipcRenderer.invoke("items:list"),
    itemsCreate: (data) => ipcRenderer.invoke("items:create", data),
    itemsUpdate: (id, data) => ipcRenderer.invoke("items:update", id, data),
    itemsDelete: (id) => ipcRenderer.invoke("items:delete", id),

    // Робота з історією
    historyList: () => ipcRenderer.invoke("history:list"),
    historyCreate: (action, computer) =>
        ipcRenderer.invoke("history:create", action, computer),

    // Створення бронювання комп'ютера
    bookingCreate: (data) => ipcRenderer.invoke("bookings:create", data)
});
