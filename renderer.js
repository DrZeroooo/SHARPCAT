
let computers = [
    {
        id: 1,
        name: "SHARPCAT Standard",
        type: "Standard",
        processor: "Intel Core i5-12400F",
        videoCard: "RTX 3060",
        ram: "16 GB",
        monitor: "144 Hz",
        description: "Комп'ютер для комфортної гри."
    },
    {
        id: 2,
        name: "SHARPCAT Pro",
        type: "Pro",
        processor: "AMD Ryzen 5 5600",
        videoCard: "RTX 4060",
        ram: "32 GB",
        monitor: "165 Hz",
        description: "Потужний комп'ютер для кіберспорту."
    },
    {
        id: 3,
        name: "SHARPCAT VIP",
        type: "VIP",
        processor: "Intel Core i7-13700F",
        videoCard: "RTX 4070",
        ram: "32 GB",
        monitor: "240 Hz",
        description: "Максимальна продуктивність для ігор."
    }
];

let selectedComputer = null;
let editMode = false;

// Перевірка зв'язку з Electron
document.getElementById("pingButton").addEventListener("click", async () => {
    const result = document.getElementById("pingResult");

    try {
        const response = await window.api.ping();

        if (response.ok) {
            result.textContent = response.data;
        } else {
            result.textContent = "Помилка зв'язку";
        }
    } catch (error) {
        result.textContent = "Помилка зв'язку з Electron";
        console.error(error);
    }
});

const listScreen = document.getElementById("listScreen");
const detailsScreen = document.getElementById("detailsScreen");
const formScreen = document.getElementById("formScreen");

const computersList = document.getElementById("computersList");
const searchInput = document.getElementById("searchInput");
const computerDetails = document.getElementById("computerDetails");
const computerForm = document.getElementById("computerForm");

function showScreen(screen) {
    listScreen.classList.add("hidden");
    detailsScreen.classList.add("hidden");
    formScreen.classList.add("hidden");

    screen.classList.remove("hidden");
}

function displayComputers() {
    computersList.innerHTML = "";

    const filtered = searchComputers(computers, searchInput.value);

    filtered.forEach(computer => {
        const card = document.createElement("div");
        card.className = "computer-card";

        card.innerHTML = `
            <h3>${computer.name}</h3>
            <p>Категорія: ${computer.type}</p>
            <p>Процесор: ${computer.processor}</p>
            <p>Відеокарта: ${computer.videoCard}</p>
        `;

        card.addEventListener("click", () => {
            selectedComputer = computer;
            displayDetails();
        });

        computersList.appendChild(card);
    });
}

function displayDetails() {
    computerDetails.innerHTML = `
        <h2>${selectedComputer.name}</h2>
        <p>Категорія: ${selectedComputer.type}</p>
        <p>Процесор: ${selectedComputer.processor}</p>
        <p>Відеокарта: ${selectedComputer.videoCard}</p>
        <p>Оперативна пам'ять: ${selectedComputer.ram}</p>
        <p>Монітор: ${selectedComputer.monitor}</p>
        <p>Опис: ${selectedComputer.description}</p>
    `;

    showScreen(detailsScreen);
}

function openForm(computer = null) {
    editMode = computer !== null;

    computerForm.reset();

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

document.getElementById("deleteButton").addEventListener("click", () => {
    if (confirm("Видалити цей комп'ютер?")) {
        computers = deleteComputer(computers, selectedComputer.id);

        selectedComputer = null;

        showScreen(listScreen);
        displayComputers();
    }
});

computerForm.addEventListener("submit", event => {
    event.preventDefault();

    const computer = {
        id: editMode ? selectedComputer.id : Date.now(),
        name: document.getElementById("nameInput").value,
        type: document.getElementById("typeInput").value,
        processor: document.getElementById("processorInput").value,
        videoCard: document.getElementById("videoCardInput").value,
        ram: document.getElementById("ramInput").value,
        monitor: document.getElementById("monitorInput").value,
        description: document.getElementById("descriptionInput").value
    };

    const nameInput = document.getElementById("nameInput");
    const check = validateComputer(computer);

    if (!check.isValid) {
        nameInput.setCustomValidity(check.message);
        nameInput.reportValidity();
        return;
    }

    nameInput.setCustomValidity("");

    if (editMode) {
        const index = computers.findIndex(
            item => item.id === selectedComputer.id
        );

        computers[index] = computer;
    } else {
        computers = addComputer(computers, computer);
    }

    selectedComputer = computer;
    displayComputers();
    displayDetails();
});

searchInput.addEventListener("input", displayComputers);

// Обробка клавіш Enter та Esc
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

displayComputers();
