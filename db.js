
const { MongoClient } = require("mongodb");

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = "sharpcat";

let client;
let db;

const initialComputers = [
    {
        id: 1,
        name: "SHARPCAT Phantom",
        type: "Standard",
        processor: "Intel Core i5-12400F",
        videoCard: "RTX 3060",
        ram: "16 GB",
        monitor: "144 Hz",
        description: "Комп'ютер для комфортної гри."
    },
    {
        id: 2,
        name: "SHARPCAT Predator",
        type: "Pro",
        processor: "AMD Ryzen 5 5600",
        videoCard: "RTX 4060",
        ram: "32 GB",
        monitor: "165 Hz",
        description: "Потужний комп'ютер для кіберспорту."
    },
    {
        id: 3,
        name: "SHARPCAT Titan",
        type: "VIP",
        processor: "Intel Core i7-13700F",
        videoCard: "RTX 4070",
        ram: "32 GB",
        monitor: "240 Hz",
        description: "Максимальна продуктивність для ігор."
    },
    {
        id: 4,
        name: "SHARPCAT Shadow",
        type: "Standard",
        processor: "Intel Core i5-13400F",
        videoCard: "RTX 3060",
        ram: "16 GB",
        monitor: "144 Hz",
        description: "Комп'ютер для повсякденних ігор."
    },
    {
        id: 5,
        name: "SHARPCAT Vortex",
        type: "Pro",
        processor: "AMD Ryzen 5 7600",
        videoCard: "RTX 4060 Ti",
        ram: "32 GB",
        monitor: "165 Hz",
        description: "Комп'ютер для швидких онлайн-ігор."
    },
    {
        id: 6,
        name: "SHARPCAT Dominator",
        type: "VIP",
        processor: "Intel Core i7-14700F",
        videoCard: "RTX 4070 SUPER",
        ram: "32 GB",
        monitor: "240 Hz",
        description: "Потужна система для сучасних ігор."
    },
    {
        id: 7,
        name: "SHARPCAT Blizzard",
        type: "Standard",
        processor: "AMD Ryzen 5 5500",
        videoCard: "RTX 3050",
        ram: "16 GB",
        monitor: "144 Hz",
        description: "Доступний комп'ютер для ігор."
    },
    {
        id: 8,
        name: "SHARPCAT Nemesis",
        type: "Pro",
        processor: "Intel Core i5-14400F",
        videoCard: "RTX 4060",
        ram: "32 GB",
        monitor: "180 Hz",
        description: "Збалансований комп'ютер для геймерів."
    },
    {
        id: 9,
        name: "SHARPCAT Reaper",
        type: "VIP",
        processor: "AMD Ryzen 7 7800X3D",
        videoCard: "RTX 4080",
        ram: "32 GB",
        monitor: "240 Hz",
        description: "Висока продуктивність для кіберспорту."
    },
    {
        id: 10,
        name: "SHARPCAT CyberWolf",
        type: "Standard",
        processor: "Intel Core i5-12400F",
        videoCard: "RTX 3060 Ti",
        ram: "16 GB",
        monitor: "165 Hz",
        description: "Надійний комп'ютер для різних ігор."
    }
];

// Очищення даних комп'ютера
function cleanItem(item) {
    return {
        id: Number(item.id),
        name: item.name,
        type: item.type,
        processor: item.processor,
        videoCard: item.videoCard,
        ram: item.ram,
        monitor: item.monitor,
        description: item.description
    };
}

// Перевірка даних комп'ютера
function validateComputer(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Некоректні дані комп'ютера");
    }

    const fields = [
        "name", "type", "processor", "videoCard",
        "ram", "monitor", "description"
    ];

    for (const field of fields) {
        if (typeof data[field] !== "string" || !data[field].trim()) {
            throw new Error("Некоректне поле: " + field);
        }
    }

    if (data.name.trim().length > 50) {
        throw new Error("Назва не може бути довшою за 50 символів");
    }

    if (!["Standard", "Pro", "VIP"].includes(data.type)) {
        throw new Error("Некоректна категорія комп'ютера");
    }

    return {
        name: data.name.trim(),
        type: data.type,
        processor: data.processor.trim(),
        videoCard: data.videoCard.trim(),
        ram: data.ram.trim(),
        monitor: data.monitor.trim(),
        description: data.description.trim()
    };
}

// Підключення до MongoDB
async function connect() {
    if (db) return db;

    client = new MongoClient(URI);
    await client.connect();

    db = client.db(DB_NAME);

    await seed();

    return db;
}

// Початкове наповнення бази комп'ютерами
async function seed() {
    const items = db.collection("items");

    await items.bulkWrite(
        initialComputers.map(computer => {
            const { name, ...otherFields } = computer;

            return {
                updateOne: {
                    filter: { id: computer.id },
                    update: {
                        $set: { name },
                        $setOnInsert: otherFields
                    },
                    upsert: true
                }
            };
        })
    );
}

// Отримання списку комп'ютерів
async function list() {
    const items = await db.collection("items")
        .find({})
        .sort({ id: 1 })
        .toArray();

    return items.map(cleanItem);
}

// Додавання комп'ютера
async function create(data) {
    const computer = validateComputer(data);
    const items = db.collection("items");

    const lastItem = await items.find({})
        .sort({ id: -1 })
        .limit(1)
        .toArray();

    const id = lastItem.length > 0 ? lastItem[0].id + 1 : 1;

    const newComputer = { id, ...computer };

    await items.insertOne(newComputer);

    return cleanItem(newComputer);
}

// Редагування комп'ютера
async function update(id, data) {
    const computerId = Number(id);

    if (!Number.isSafeInteger(computerId) || computerId <= 0) {
        throw new Error("Некоректний ID комп'ютера");
    }

    const computer = validateComputer(data);

    const result = await db.collection("items").updateOne(
        { id: computerId },
        { $set: computer }
    );

    if (result.matchedCount === 0) {
        throw new Error("Комп'ютер не знайдено");
    }

    return cleanItem({ id: computerId, ...computer });
}

// Видалення комп'ютера
async function remove(id) {
    const computerId = Number(id);

    if (!Number.isSafeInteger(computerId) || computerId <= 0) {
        throw new Error("Некоректний ID комп'ютера");
    }

    const result = await db.collection("items").deleteOne({
        id: computerId
    });

    if (result.deletedCount === 0) {
        throw new Error("Комп'ютер не знайдено");
    }

    return { deleted: true };
}

// Отримання історії дій
async function historyList() {
    return await db.collection("history")
        .find({})
        .sort({ date: -1 })
        .toArray();
}

// Додавання запису в історію
async function historyCreate(action, computer) {
    await db.collection("history").insertOne({
        action,
        computerId: computer.id,
        computerName: computer.name,
        date: new Date()
    });
}

// Створення бронювання комп'ютера
async function createBooking(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Некоректні дані бронювання.");
    }

    const computerId = Number(data.computerId);
    const duration = Number(data.duration);

    if (!Number.isSafeInteger(computerId) || computerId <= 0) {
        throw new Error("Виберіть комп'ютер.");
    }

    if (typeof data.date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
        throw new Error("Некоректна дата.");
    }

    if (typeof data.time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time)) {
        throw new Error("Некоректний час.");
    }

    if (!Number.isInteger(duration) || duration < 1 || duration > 8) {
        throw new Error("Тривалість має бути від 1 до 8 годин.");
    }

    const [year, month, day] = data.date.split("-").map(Number);
    const [hours, minutes] = data.time.split(":").map(Number);

    const bookingDate = new Date(year, month - 1, day, hours, minutes);

    if (
        bookingDate.getFullYear() !== year ||
        bookingDate.getMonth() !== month - 1 ||
        bookingDate.getDate() !== day
    ) {
        throw new Error("Некоректна дата.");
    }

    if (bookingDate.getTime() <= Date.now()) {
        throw new Error("Не можна бронювати на минулий час.");
    }

    const computer = await db.collection("items").findOne({
        id: computerId
    });

    if (!computer) {
        throw new Error("Обраний комп'ютер не знайдено.");
    }

    const booking = {
        computerId: computerId,
        computerName: computer.name,
        date: data.date,
        time: data.time,
        duration: duration,
        createdAt: new Date()
    };

    await db.collection("bookings").insertOne(booking);

    return booking;
}

// Експорт функцій для інших файлів
module.exports = {
    connect,
    list,
    create,
    update,
    delete: remove,
    historyList,
    historyCreate,
    createBooking
};
