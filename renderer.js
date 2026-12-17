
let computers = [];
let selectedComputer = null;
let editMode = false;
let shopProducts = [];
let rentalItems = [];
let gameSessions = [];

const listScreen = document.getElementById("listScreen");
const detailsScreen = document.getElementById("detailsScreen");
const formScreen = document.getElementById("formScreen");
const bookingScreen = document.getElementById("bookingScreen");

const shopScreen = document.getElementById("shopScreen");
const rentalScreen = document.getElementById("rentalScreen");
const sessionsScreen = document.getElementById("sessionsScreen");
const historyScreen = document.getElementById("historyScreen");
const statisticsScreen = document.getElementById("statisticsScreen");

const computersList = document.getElementById("computersList");
const searchInput = document.getElementById("searchInput");
const computerDetails = document.getElementById("computerDetails");
const computerForm = document.getElementById("computerForm");

const bookingForm = document.getElementById("bookingForm");
const bookingComputer = document.getElementById("bookingComputer");
const bookingDate = document.getElementById("bookingDate");
const bookingTime = document.getElementById("bookingTime");
const bookingDuration = document.getElementById("bookingDuration");
const bookingMessage = document.getElementById("bookingMessage");

const shopList = document.getElementById("shopList");
const shopProduct = document.getElementById("shopProduct");
const shopQuantity = document.getElementById("shopQuantity");
const shopTotal = document.getElementById("shopTotal");
const shopMessage = document.getElementById("shopMessage");
const shopBuyButton = document.getElementById("shopBuyButton");

// Елементи оренди обладнання
const rentalList = document.getElementById("rentalList");
const rentalItem = document.getElementById("rentalItem");
const rentalQuantity = document.getElementById("rentalQuantity");
const rentalDays = document.getElementById("rentalDays");
const rentalTotal = document.getElementById("rentalTotal");
const rentalMessage = document.getElementById("rentalMessage");
const rentalCreateButton = document.getElementById("rentalCreateButton");

const errorMessage = document.createElement("p");
errorMessage.style.color = "#ff5555";
errorMessage.style.textAlign = "center";
computerForm.prepend(errorMessage);

// Відображення помилок
function showError(message) {
    errorMessage.textContent = message;
}

// Перемикання між екранами
function showScreen(screen) {
    const screens = [
        listScreen,
        detailsScreen,
        formScreen,
        bookingScreen,
        shopScreen,
        rentalScreen,
        sessionsScreen,
        historyScreen,
        statisticsScreen
    ];

    screens.forEach(item => item.classList.add("hidden"));
    screen.classList.remove("hidden");
}

// Завантаження комп'ютерів
async function loadComputers() {
    computersList.innerHTML = "<p>Завантаження...</p>";

    try {
        const response = await window.api.itemsList();

        if (!response.ok) throw new Error(response.error);

        computers = response.data;
        displayComputers();
    } catch (error) {
        computersList.innerHTML = "";
        showError("Помилка завантаження: " + error.message);
        console.error(error);
    }
}

// Відображення комп'ютерів
function displayComputers() {
    computersList.innerHTML = "";

    const filtered = searchComputers(computers, searchInput.value);

    if (filtered.length === 0) {
        computersList.innerHTML = "<p>Комп'ютерів не знайдено.</p>";
        return;
    }

    filtered.forEach(computer => {
        const card = document.createElement("div");
        card.className = "computer-card";

        const title = document.createElement("h3");
        title.textContent = computer.name;

        const type = document.createElement("p");
        type.textContent = "Категорія: " + computer.type;

        const processor = document.createElement("p");
        processor.textContent = "Процесор: " + computer.processor;

        const videoCard = document.createElement("p");
        videoCard.textContent = "Відеокарта: " + computer.videoCard;

        card.append(title, type, processor, videoCard);

        card.addEventListener("click", () => {
            selectedComputer = computer;
            displayDetails();
        });

        computersList.appendChild(card);
    });
}

// Детальна інформація про комп'ютер
function displayDetails() {
    if (!selectedComputer) return;

    computerDetails.innerHTML = "";

    const fields = [
        ["Категорія", selectedComputer.type],
        ["Процесор", selectedComputer.processor],
        ["Відеокарта", selectedComputer.videoCard],
        ["Оперативна пам'ять", selectedComputer.ram],
        ["Монітор", selectedComputer.monitor],
        ["Опис", selectedComputer.description]
    ];

    const title = document.createElement("h2");
    title.textContent = selectedComputer.name;
    computerDetails.appendChild(title);

    fields.forEach(([label, value]) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = label + ": " + value;
        computerDetails.appendChild(paragraph);
    });

    showScreen(detailsScreen);
}

// Відкриття форми комп'ютера
function openForm(computer = null) {
    editMode = computer !== null;
    computerForm.reset();
    showError("");

    document.getElementById("formTitle").textContent =
        editMode ? "Редагувати комп'ютер" : "Додати комп'ютер";

    if (editMode) {
        document.getElementById("nameInput").value = computer.name;
        document.getElementById("typeInput").value = computer.type;
        document.getElementById("processorInput").value = computer.processor;
        document.getElementById("videoCardInput").value = computer.videoCard;
        document.getElementById("ramInput").value = computer.ram;
        document.getElementById("monitorInput").value = computer.monitor;
        document.getElementById("descriptionInput").value = computer.description;
    }

    showScreen(formScreen);
}

// Заповнення комп'ютерів для бронювання
function displayBookingComputers() {
    bookingComputer.innerHTML = '<option value="">Оберіть комп\'ютер</option>';

    computers.forEach(computer => {
        const option = document.createElement("option");
        option.value = computer.id;
        option.textContent = computer.name;
        bookingComputer.appendChild(option);
    });
}

// Відкриття бронювання
function openBookingForm() {
    bookingForm.reset();
    bookingMessage.textContent = "";

    displayBookingComputers();

    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    bookingDate.min = localDate;
    bookingDate.value = localDate;

    showScreen(bookingScreen);
}

// Перевірка бронювання
function checkBooking(booking) {
    if (!booking.computerId) return "Виберіть комп'ютер.";

    const check = validateBooking(booking);

    if (!check.isValid) return check.message;

    return "";
}

// Завантаження товарів магазину
async function loadShop() {
    shopList.innerHTML = "<p>Завантаження товарів...</p>";
    shopMessage.textContent = "";

    try {
        const response = await window.api.shopList();

        if (!response.ok) throw new Error(response.error);

        shopProducts = response.data;
        displayShopProducts();
    } catch (error) {
        shopList.textContent = "Помилка завантаження магазину: " + error.message;
        console.error(error);
    }
}

// Відображення товарів магазину
function displayShopProducts() {
    shopList.innerHTML = "";
    shopProduct.innerHTML = '<option value="">Оберіть товар</option>';

    shopProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "computer-card";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "Ціна: " + product.price + " грн";

        const stock = document.createElement("p");
        stock.textContent = "Залишок: " + product.stock + " шт.";

        const selectButton = document.createElement("button");
        selectButton.textContent = "Обрати товар";
        selectButton.disabled = product.stock <= 0;

        selectButton.addEventListener("click", () => {
            shopProduct.value = product.id;
            updateShopTotal();
        });

        card.append(title, price, stock, selectButton);
        shopList.appendChild(card);

        const option = document.createElement("option");
        option.value = product.id;
        option.textContent = product.name + " — " + product.price + " грн";

        if (product.stock <= 0) {
            option.disabled = true;
            option.textContent += " (Немає в наявності)";
        }

        shopProduct.appendChild(option);
    });

    updateShopTotal();
}

// Розрахунок вартості покупки
function updateShopTotal() {
    const product = shopProducts.find(
        item => item.id === Number(shopProduct.value)
    );

    const quantity = Number(shopQuantity.value);

    if (!product || !Number.isInteger(quantity) || quantity < 1) {
        shopTotal.textContent = "Сума: 0 грн";
        return;
    }

    shopTotal.textContent =
        "Сума: " + (product.price * quantity) + " грн";
}

// Оформлення покупки
async function buyShopProduct() {
    shopMessage.textContent = "";

    const productId = Number(shopProduct.value);
    const quantity = Number(shopQuantity.value);

    if (!productId) {
        shopMessage.textContent = "Спочатку оберіть товар.";
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        shopMessage.textContent = "Введіть правильну кількість.";
        return;
    }

    const product = shopProducts.find(item => item.id === productId);

    if (!product) {
        shopMessage.textContent = "Товар не знайдено.";
        return;
    }

    if (quantity > product.stock) {
        shopMessage.textContent = "Недостатньо товару на складі.";
        return;
    }

    try {
        shopBuyButton.disabled = true;

        const response = await window.api.shopBuy(productId, quantity);

        if (!response.ok) throw new Error(response.error);

        shopMessage.textContent =
            "Покупку успішно оформлено! " +
            response.data.productName +
            " — " + response.data.total + " грн.";

        shopQuantity.value = 1;

        await loadShop();
    } catch (error) {
        shopMessage.textContent = "Помилка покупки: " + error.message;
        console.error(error);
    } finally {
        shopBuyButton.disabled = false;
    }
}

// Завантаження обладнання для оренди
async function loadRental() {
    rentalList.innerHTML = "<p>Завантаження обладнання...</p>";
    rentalMessage.textContent = "";

    try {
        const response = await window.api.rentalList();

        if (!response.ok) throw new Error(response.error);

        rentalItems = response.data;
        displayRentalItems();
    } catch (error) {
        rentalList.textContent =
            "Помилка завантаження обладнання: " + error.message;
        console.error(error);
    }
}

// Відображення обладнання для оренди
function displayRentalItems() {
    rentalList.innerHTML = "";
    rentalItem.innerHTML = '<option value="">Оберіть обладнання</option>';

    rentalItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "computer-card";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "Ціна за день: " + item.price + " грн";

        const stock = document.createElement("p");
        stock.textContent = "Доступно: " + item.stock + " шт.";

        const selectButton = document.createElement("button");
        selectButton.textContent = "Обрати";
        selectButton.disabled = item.stock <= 0;

        selectButton.addEventListener("click", () => {
            rentalItem.value = item.id;
            updateRentalTotal();
        });

        card.append(title, price, stock, selectButton);
        rentalList.appendChild(card);

        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.name + " — " + item.price + " грн/день";

        if (item.stock <= 0) {
            option.disabled = true;
            option.textContent += " (Немає в наявності)";
        }

        rentalItem.appendChild(option);
    });

    updateRentalTotal();
}

// Розрахунок вартості оренди
function updateRentalTotal() {
    const item = rentalItems.find(
        equipment => equipment.id === Number(rentalItem.value)
    );

    const quantity = Number(rentalQuantity.value);
    const days = Number(rentalDays.value);

    if (
        !item ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !Number.isInteger(days) ||
        days < 1 ||
        days > 30
    ) {
        rentalTotal.textContent = "Сума: 0 грн";
        return;
    }

    rentalTotal.textContent =
        "Сума: " + (item.price * quantity * days) + " грн";
}

// Оформлення оренди обладнання
async function createRental() {
    rentalMessage.textContent = "";

    const itemId = Number(rentalItem.value);
    const quantity = Number(rentalQuantity.value);
    const days = Number(rentalDays.value);

    if (!itemId) {
        rentalMessage.textContent = "Спочатку оберіть обладнання.";
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        rentalMessage.textContent = "Введіть правильну кількість.";
        return;
    }

    if (!Number.isInteger(days) || days < 1 || days > 30) {
        rentalMessage.textContent = "Термін оренди має бути від 1 до 30 днів.";
        return;
    }

    const item = rentalItems.find(equipment => equipment.id === itemId);

    if (!item) {
        rentalMessage.textContent = "Обладнання не знайдено.";
        return;
    }

    if (quantity > item.stock) {
        rentalMessage.textContent = "Недостатньо обладнання на складі.";
        return;
    }

    try {
        rentalCreateButton.disabled = true;

        const response = await window.api.rentalCreate(
            itemId,
            quantity,
            days
        );

        if (!response.ok) throw new Error(response.error);

        rentalMessage.textContent =
            "Оренду успішно оформлено! " +
            response.data.itemName +
            ". Кількість: " + response.data.quantity +
            ". Термін: " + response.data.days +
            " дн. Сума: " + response.data.total + " грн.";

        rentalQuantity.value = 1;
        rentalDays.value = 1;

        await loadRental();
    } catch (error) {
        rentalMessage.textContent =
            "Помилка оформлення оренди: " + error.message;
        console.error(error);
    } finally {
        rentalCreateButton.disabled = false;
    }
}

// Завантаження історії
async function loadHistory() {
    const historyList = document.getElementById("historyList");
    historyList.innerHTML = "<p>Завантаження історії...</p>";

    try {
        const response = await window.api.historyList();

        if (!response.ok) throw new Error(response.error);

        historyList.innerHTML = "";

        if (response.data.length === 0) {
            historyList.innerHTML = "<p>Історія операцій поки порожня.</p>";
            return;
        }

        response.data.forEach(record => {
            const card = document.createElement("div");
            card.className = "computer-card";

            const title = document.createElement("h3");
            title.textContent = record.action;

            const name = document.createElement("p");
            name.textContent = "Комп'ютер: " + record.computerName;

            const date = document.createElement("p");
            date.textContent =
                "Дата: " + new Date(record.date).toLocaleString("uk-UA");

            card.append(title, name, date);
            historyList.appendChild(card);
        });
    } catch (error) {
        historyList.textContent =
            "Помилка завантаження історії: " + error.message;
        console.error(error);
    }
}

// Отримання ідентифікатора сесії
function getSessionId(session) {
    if (session.id) return session.id;

    if (typeof session._id === "string") return session._id;

    if (session._id && typeof session._id.toString === "function") {
        return session._id.toString();
    }

    return "";
}

// Завантаження ігрових сесій
async function loadSessions() {
    const sessionsList = document.getElementById("sessionsList");
    sessionsList.innerHTML = "<p>Завантаження сесій...</p>";

    try {
        const response = await window.api.sessionList();

        if (!response.ok) throw new Error(response.error);

        gameSessions = response.data;
        displaySessions();
    } catch (error) {
        sessionsList.textContent =
            "Помилка завантаження сесій: " + error.message;
        console.error(error);
    }
}

// Відображення ігрових сесій
function displaySessions() {
    const sessionsList = document.getElementById("sessionsList");
    sessionsList.innerHTML = "";

    if (computers.length === 0) {
        sessionsList.innerHTML = "<p>Немає доступних комп'ютерів.</p>";
        return;
    }

    computers.forEach(computer => {
        const activeSession = gameSessions.find(session =>
            Number(session.computerId) === Number(computer.id) &&
            session.status === "Активна"
        );

        const card = document.createElement("div");
        card.className = "computer-card";

        const title = document.createElement("h3");
        title.textContent = computer.name;

        const category = document.createElement("p");
        category.textContent = "Категорія: " + computer.type;

        const status = document.createElement("p");

        if (activeSession) {
            status.textContent = "Статус: Сесія активна";
            status.style.color = "#27ae60";
        } else {
            status.textContent = "Статус: Вільний";
        }

        card.append(title, category, status);

        if (activeSession) {
            const startDate = document.createElement("p");
            startDate.textContent =
                "Початок: " +
                new Date(activeSession.startAt).toLocaleString("uk-UA");

            const endButton = document.createElement("button");
            endButton.textContent = "Завершити сесію";

            endButton.addEventListener("click", () => {
                endGameSession(activeSession);
            });

            card.append(startDate, endButton);
        } else {
            const startButton = document.createElement("button");
            startButton.textContent = "Розпочати сесію";

            startButton.addEventListener("click", () => {
                startGameSession(computer);
            });

            card.appendChild(startButton);
        }

        sessionsList.appendChild(card);
    });

    const completedSessions = gameSessions.filter(
        session => session.status === "Завершена"
    );

    if (completedSessions.length > 0) {
        const heading = document.createElement("h3");
        heading.textContent = "Останні завершені сесії";
        sessionsList.appendChild(heading);

        completedSessions.slice(0, 10).forEach(session => {
            const card = document.createElement("div");
            card.className = "computer-card";

            const name = document.createElement("h3");
            name.textContent = session.computerName;

            const duration = document.createElement("p");
            duration.textContent =
                "Тривалість: " + session.durationMinutes + " хв.";

            const total = document.createElement("p");
            total.textContent = "Вартість: " + session.total + " грн";

            const date = document.createElement("p");
            date.textContent =
                "Завершено: " +
                new Date(session.endAt).toLocaleString("uk-UA");

            card.append(name, duration, total, date);
            sessionsList.appendChild(card);
        });
    }
}

// Запуск ігрової сесії
async function startGameSession(computer) {
    try {
        const response = await window.api.sessionStart(computer.id);

        if (!response.ok) throw new Error(response.error);

        alert("Ігрову сесію розпочато: " + computer.name);

        await loadSessions();
    } catch (error) {
        alert("Помилка запуску сесії: " + error.message);
        console.error(error);
    }
}

// Завершення ігрової сесії
async function endGameSession(session) {
    const sessionId = getSessionId(session);

    if (!sessionId) {
        alert("Не вдалося отримати номер ігрової сесії.");
        return;
    }

    if (!confirm("Завершити ігрову сесію на комп'ютері " +
        session.computerName + "?")) {
        return;
    }

    try {
        const response = await window.api.sessionEnd(sessionId);

        if (!response.ok) throw new Error(response.error);

        alert(
            "Сесію завершено!\n" +
            "Тривалість: " + response.data.durationMinutes + " хв.\n" +
            "До сплати: " + response.data.total + " грн."
        );

        await loadSessions();
    } catch (error) {
        alert("Помилка завершення сесії: " + error.message);
        console.error(error);
    }
}

// Завантаження статистики клубу
async function loadStatistics() {
    const statisticsContent = document.getElementById("statisticsContent");
    statisticsContent.innerHTML = "<p>Завантаження статистики...</p>";

    try {
        const response = await window.api.statisticsGet();

        if (!response.ok) throw new Error(response.error);

        displayStatistics(response.data);
    } catch (error) {
        statisticsContent.textContent =
            "Помилка завантаження статистики: " + error.message;
        console.error(error);
    }
}

// Відображення статистики клубу
function displayStatistics(data) {
    const statisticsContent = document.getElementById("statisticsContent");
    statisticsContent.innerHTML = "";

    const statistics = [
        ["Кількість комп'ютерів", data.computers],
        ["Кількість бронювань", data.bookings],
        ["Покупки в магазині", data.purchases],
        ["Оренди обладнання", data.rentals],
        ["Усього ігрових сесій", data.sessions],
        ["Активні сесії", data.activeSessions],
        ["Завершені сесії", data.completedSessions],
        ["Дохід магазину", data.shopIncome + " грн"],
        ["Дохід від оренди", data.rentalIncome + " грн"],
        ["Дохід від ігрових сесій", data.sessionIncome + " грн"],
        ["Загальний дохід", data.totalIncome + " грн"]
    ];

    statistics.forEach(([label, value]) => {
        const card = document.createElement("div");
        card.className = "computer-card";

        const title = document.createElement("h3");
        title.textContent = label;

        const result = document.createElement("p");
        result.textContent = value ?? 0;

        card.append(title, result);
        statisticsContent.appendChild(card);
    });
}

// Перевірка зв'язку
document.getElementById("pingButton").addEventListener("click", async () => {
    const result = document.getElementById("pingResult");

    try {
        const response = await window.api.ping();
        result.textContent = response.ok ? response.data : "Помилка зв'язку";
    } catch (error) {
        result.textContent = "Помилка зв'язку з Electron";
        console.error(error);
    }
});

// Додавання комп'ютера
document.getElementById("addButton").addEventListener("click", () => {
    selectedComputer = null;
    openForm();
});

// Відкриття бронювання
document.getElementById("bookingButton").addEventListener("click", async () => {
    await loadComputers();
    openBookingForm();
});

// Повернення до списку
document.getElementById("backButton").addEventListener("click", () => {
    showScreen(listScreen);
});

// Скасування форм
document.getElementById("cancelButton").addEventListener("click", () => {
    showScreen(selectedComputer ? detailsScreen : listScreen);
});

document.getElementById("cancelBookingButton").addEventListener("click", () => {
    showScreen(listScreen);
});

// Редагування комп'ютера
document.getElementById("editButton").addEventListener("click", () => {
    openForm(selectedComputer);
});

// Видалення комп'ютера
document.getElementById("deleteButton").addEventListener("click", async () => {
    if (!selectedComputer) return;

    if (confirm("Видалити цей комп'ютер?")) {
        try {
            const response = await window.api.itemsDelete(selectedComputer.id);

            if (!response.ok) throw new Error(response.error);

            selectedComputer = null;
            showScreen(listScreen);
            await loadComputers();
        } catch (error) {
            alert("Помилка видалення: " + error.message);
        }
    }
});

// Збереження комп'ютера
computerForm.addEventListener("submit", async event => {
    event.preventDefault();
    showError("");

    const computer = {
        name: document.getElementById("nameInput").value.trim(),
        type: document.getElementById("typeInput").value,
        processor: document.getElementById("processorInput").value.trim(),
        videoCard: document.getElementById("videoCardInput").value.trim(),
        ram: document.getElementById("ramInput").value.trim(),
        monitor: document.getElementById("monitorInput").value.trim(),
        description: document.getElementById("descriptionInput").value.trim()
    };

    const check = validateComputer(computer);

    if (!check.isValid) {
        showError(check.message);
        return;
    }

    try {
        let response;

        if (editMode) {
            response = await window.api.itemsUpdate(selectedComputer.id, computer);
        } else {
            response = await window.api.itemsCreate(computer);
        }

        if (!response.ok) throw new Error(response.error);

        selectedComputer = response.data;

        await loadComputers();
        displayDetails();
    } catch (error) {
        showError("Помилка збереження: " + error.message);
        console.error(error);
    }
});

// Створення бронювання
bookingForm.addEventListener("submit", async event => {
    event.preventDefault();
    bookingMessage.textContent = "";

    const booking = {
        computerId: Number(bookingComputer.value),
        date: bookingDate.value,
        time: bookingTime.value,
        duration: Number(bookingDuration.value)
    };

    const error = checkBooking(booking);

    if (error) {
        bookingMessage.textContent = error;
        return;
    }

    try {
        const response = await window.api.bookingCreate(booking);

        if (!response.ok) throw new Error(response.error);

        bookingMessage.textContent =
            "Бронювання успішно створено! Комп'ютер: " +
            response.data.computerName +
            ". Дата: " + response.data.date +
            ", час: " + response.data.time +
            ", тривалість: " + response.data.duration + " год.";

        bookingForm.reset();
    } catch (error) {
        bookingMessage.textContent =
            "Помилка бронювання: " + error.message;
        console.error(error);
    }
});

// Пошук комп'ютерів
searchInput.addEventListener("input", displayComputers);

// Кнопка магазину
document.getElementById("shopButton").addEventListener("click", async () => {
    showScreen(shopScreen);
    await loadShop();
});

// Оформлення покупки
shopBuyButton.addEventListener("click", buyShopProduct);
shopProduct.addEventListener("change", updateShopTotal);
shopQuantity.addEventListener("input", updateShopTotal);

// Кнопка оренди
document.getElementById("rentalButton").addEventListener("click", async () => {
    showScreen(rentalScreen);
    await loadRental();
});

// Події форми оренди
rentalCreateButton.addEventListener("click", createRental);
rentalItem.addEventListener("change", updateRentalTotal);
rentalQuantity.addEventListener("input", updateRentalTotal);
rentalDays.addEventListener("input", updateRentalTotal);

// Перехід між розділами
document.getElementById("computersButton").addEventListener("click", () => {
    showScreen(listScreen);
});

document.getElementById("sessionsButton").addEventListener("click", async () => {
    showScreen(sessionsScreen);
    await loadComputers();
    await loadSessions();
});

document.getElementById("historyButton").addEventListener("click", async () => {
    showScreen(historyScreen);
    await loadHistory();
});

document.getElementById("statisticsButton").addEventListener("click", async () => {
    showScreen(statisticsScreen);
    await loadStatistics();
});

// Клавіші Enter, Escape та Ctrl + N
document.addEventListener("keydown", event => {
    if (event.ctrlKey && event.key.toLowerCase() === "n") {
        event.preventDefault();

        if (bookingScreen.classList.contains("hidden")) {
            selectedComputer = null;
            openForm();
        }

        return;
    }

    if (event.key === "Escape") {
        if (!bookingScreen.classList.contains("hidden")) {
            showScreen(listScreen);
            return;
        }

        if (!formScreen.classList.contains("hidden")) {
            showScreen(selectedComputer ? detailsScreen : listScreen);
        }
    }

    if (!formScreen.classList.contains("hidden")) {
        if (event.key === "Enter") {
            if (event.target.tagName === "BUTTON") return;
            if (event.target.tagName === "TEXTAREA" && event.shiftKey) return;

            event.preventDefault();
            computerForm.requestSubmit();
        }
    }
});

// Початкове завантаження
loadComputers();
