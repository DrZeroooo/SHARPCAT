
// ===== Логіка застосунку SHARPCAT =====

// Пошук комп'ютерів за назвою
function searchComputers(computers, searchText) {
    const search = searchText.trim().toLowerCase();

    return computers.filter(computer =>
        computer.name.toLowerCase().includes(search)
    );
}

// Додавання нового комп'ютера
function addComputer(computers, newComputer) {
    return [...computers, newComputer];
}

// Видалення комп'ютера за ID
function deleteComputer(computers, id) {
    return computers.filter(computer => computer.id !== id);
}

// Підрахунок кількості комп'ютерів
function countComputers(computers) {
    return computers.length;
}

// Перевірка правильності назви комп'ютера
function validateComputer(computer) {
    const name = computer && typeof computer.name === "string"
        ? computer.name.trim()
        : "";

    if (name.length === 0) {
        return {
            isValid: false,
            message: "Назва не може бути порожньою."
        };
    }

    if (name.length > 50) {
        return {
            isValid: false,
            message: "Назва не може бути довшою за 50 символів."
        };
    }

    return {
        isValid: true,
        message: ""
    };
}
