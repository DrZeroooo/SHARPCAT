
let computers = [];
let selectedComputer = null;
let editMode = false;

const listScreen = document.getElementById("listScreen");
const detailsScreen = document.getElementById("detailsScreen");
const formScreen = document.getElementById("formScreen");
const bookingScreen = document.getElementById("bookingScreen");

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
    listScreen.classList.add("hidden");
    detailsScreen.classList.add("hidden");
    formScreen.classList.add("hidden");
    bookingScreen.classList.add("hidden");

    screen.classList.remove("hidden");
}

// Завантаження комп'ютерів
async function loadComputers() {
    computersList.innerHTML = "<p>Завантаження...</p>";

    try {
        const response = await window.api.itemsList();

        if (!response.ok) {
            throw new Error(response.error);
        }

        computers = response.data;
        displayComputers();
    } catch (error) {
        computersList.innerHTML = "";
        showError("Помилка завантаження: " + error.message);
        console.error(error);
    }
}

// Відображення списку комп'ютерів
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

// Відображення інформації про комп'ютер
function displayDetails() {
    if (!selectedComputer) return;

    computerDetails.innerHTML = "";

    const fields = [
        ["Назва", selectedComputer.name],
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

    fields.slice(1).forEach(([label, value]) => {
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

// Заповнення списку комп'ютерів для бронювання
function displayBookingComputers() {
    bookingComputer.innerHTML = '<option value="">Оберіть комп\'ютер</option>';

    computers.forEach(computer => {
        const option = document.createElement("option");
        option.value = computer.id;
        option.textContent = computer.name;
        bookingComputer.appendChild(option);
    });
}

// Відкриття форми бронювання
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

// Перевірка даних бронювання
function checkBooking(booking) {
    if (!booking.computerId) {
        return "Виберіть комп'ютер.";
    }

    const check = validateBooking(booking);

    if (!check.isValid) {
        return check.message;
    }

    return "";
}

// Перевірка зв'язку з програмою
document.getElementById("pingButton").addEventListener("click", async () => {
    const result = document.getElementById("pingResult");

    try {
        const response = await window.api.ping();

        result.textContent = response.ok
            ? response.data
            : "Помилка зв'язку";
    } catch (error) {
        result.textContent = "Помилка зв'язку з Electron";
        console.error(error);
    }
});

// Кнопка додавання комп'ютера
document.getElementById("addButton").addEventListener("click", () => {
    selectedComputer = null;
    openForm();
});

// Кнопка відкриття бронювання
document.getElementById("bookingButton").addEventListener("click", async () => {
    await loadComputers();
    openBookingForm();
});

// Повернення до списку
document.getElementById("backButton").addEventListener("click", () => {
    showScreen(listScreen);
});

// Скасування форми комп'ютера
document.getElementById("cancelButton").addEventListener("click", () => {
    showScreen(selectedComputer ? detailsScreen : listScreen);
});

// Скасування бронювання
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

            if (!response.ok) {
                throw new Error(response.error);
            }

            await window.api.historyCreate("Видалення", selectedComputer);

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
            response = await window.api.itemsUpdate(
                selectedComputer.id,
                computer
            );
        } else {
            response = await window.api.itemsCreate(computer);
        }

        if (!response.ok) {
            throw new Error(response.error);
        }

        const savedComputer = response.data;

        await window.api.historyCreate(
            editMode ? "Редагування" : "Додавання",
            savedComputer
        );

        selectedComputer = savedComputer;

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

        if (!response.ok) {
            throw new Error(response.error);
        }

        bookingMessage.textContent =
            "Бронювання успішно створено! Комп'ютер: " +
            response.data.computerName +
            ". Дата: " + response.data.date +
            ", час: " + response.data.time +
            ", тривалість: " + response.data.duration + " год.";

        bookingForm.reset();

    } catch (error) {
        bookingMessage.textContent = "Помилка бронювання: " + error.message;
        console.error(error);
    }
});

// Пошук комп'ютерів
searchInput.addEventListener("input", displayComputers);

// Клавіші Enter, Escape та Ctrl + N
document.addEventListener("keydown", event => {
    // Відкриття форми додавання комп'ютера
    if (event.ctrlKey && event.key.toLowerCase() === "n") {
        event.preventDefault();

        if (bookingScreen.classList.contains("hidden")) {
            selectedComputer = null;
            openForm();
        }

        return;
    }

    // Закриття поточного екрана
    if (event.key === "Escape") {
        if (!bookingScreen.classList.contains("hidden")) {
            showScreen(listScreen);
            return;
        }

        if (!formScreen.classList.contains("hidden")) {
            showScreen(selectedComputer ? detailsScreen : listScreen);
        }
    }

    // Підтвердження форми клавішею Enter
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
