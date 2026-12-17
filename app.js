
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

// Перевірка правильності даних бронювання
function validateBooking(booking) {
    if (!booking || typeof booking !== "object" || Array.isArray(booking)) {
        return {
            isValid: false,
            message: "Некоректні дані бронювання."
        };
    }

    const computerId = Number(booking.computerId);
    const duration = Number(booking.duration);

    if (!Number.isSafeInteger(computerId) || computerId <= 0) {
        return {
            isValid: false,
            message: "Виберіть комп'ютер."
        };
    }

    if (typeof booking.date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(booking.date)) {
        return {
            isValid: false,
            message: "Виберіть правильну дату."
        };
    }

    if (typeof booking.time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(booking.time)) {
        return {
            isValid: false,
            message: "Виберіть правильний час."
        };
    }

    if (!Number.isInteger(duration) || duration < 1 || duration > 8) {
        return {
            isValid: false,
            message: "Тривалість має бути від 1 до 8 годин."
        };
    }

    const bookingDate = new Date(
        `${booking.date}T${booking.time}:00`
    );

    if (
        Number.isNaN(bookingDate.getTime()) ||
        bookingDate.getFullYear() !== Number(booking.date.slice(0, 4)) ||
        bookingDate.getMonth() + 1 !== Number(booking.date.slice(5, 7)) ||
        bookingDate.getDate() !== Number(booking.date.slice(8, 10))
    ) {
        return {
            isValid: false,
            message: "Виберіть правильну дату."
        };
    }

    if (bookingDate.getTime() <= Date.now()) {
        return {
            isValid: false,
            message: "Не можна бронювати на минулий час."
        };
    }

    return {
        isValid: true,
        message: ""
    };
}
