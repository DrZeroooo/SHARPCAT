
let computers = [];
let selectedComputer = null;
let editMode = false;

const listScreen = document.getElementById("listScreen");
const detailsScreen = document.getElementById("detailsScreen");
const formScreen = document.getElementById("formScreen");

const computersList = document.getElementById("computersList");
const searchInput = document.getElementById("searchInput");
const computerDetails = document.getElementById("computerDetails");
const computerForm = document.getElementById("computerForm");

const errorMessage = document.createElement("p");
errorMessage.style.color = "#ff5555";
errorMessage.style.textAlign = "center";
computerForm.prepend(errorMessage);

function showError(message) {
    errorMessage.textContent = message;
}

function showScreen(screen) {
    listScreen.classList.add("hidden");
    detailsScreen.classList.add("hidden");
    formScreen.classList.add("hidden");

    screen.classList.remove("hidden");
}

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

document.getElementById("addButton").addEventListener("click", () => {
    selectedComputer = null;
    openForm();
});

document.getElementById("backButton").addEventListener("click", () => {
    showScreen(listScreen);
});

document.getElementById("cancelButton").addEventListener("click", () => {
    showScreen(selectedComputer ? detailsScreen : listScreen);
});

document.getElementById("editButton").addEventListener("click", () => {
    openForm(selectedComputer);
});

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

searchInput.addEventListener("input", displayComputers);

document.addEventListener("keydown", event => {
    if (formScreen.classList.contains("hidden")) return;

    if (event.key === "Escape") {
        showScreen(selectedComputer ? detailsScreen : listScreen);
    }

    if (event.key === "Enter") {
        if (event.target.tagName === "BUTTON") return;
        if (event.target.tagName === "TEXTAREA" && event.shiftKey) return;

        event.preventDefault();
        computerForm.requestSubmit();
    }
});

loadComputers();
