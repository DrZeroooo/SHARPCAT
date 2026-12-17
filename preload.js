
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
    // Перевірка зв'язку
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

    // Бронювання
    bookingCreate: (data) => ipcRenderer.invoke("bookings:create", data),

    // Магазин
    shopList: () => ipcRenderer.invoke("shop:list"),
    shopBuy: (productId, quantity) =>
        ipcRenderer.invoke("shop:buy", productId, quantity),

    // Оренда обладнання
    rentalList: () => ipcRenderer.invoke("rental:list"),
    rentalCreate: (itemId, quantity, days) =>
        ipcRenderer.invoke("rental:create", itemId, quantity, days),

    // Ігрові сесії
    sessionList: () => ipcRenderer.invoke("sessions:list"),
    sessionStart: (computerId) =>
        ipcRenderer.invoke("sessions:start", computerId),
    sessionEnd: (sessionId) =>
        ipcRenderer.invoke("sessions:end", sessionId),

    // Статистика
    statisticsGet: () => ipcRenderer.invoke("statistics:get")
});
