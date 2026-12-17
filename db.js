
const { MongoClient, ObjectId } = require("mongodb");

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = "sharpcat";

let client;
let db;

// Початкові комп'ютери клубу
const initialComputers = [
    { id: 1, name: "SHARPCAT Basic 01", type: "Standard", processor: "Ryzen 5 5600", videoCard: "RTX 3060", ram: "16 GB", monitor: "144 Hz", description: "Базовий ігровий комп'ютер" },
    { id: 2, name: "SHARPCAT Basic 02", type: "Standard", processor: "Ryzen 5 5600", videoCard: "RTX 3060", ram: "16 GB", monitor: "144 Hz", description: "Базовий ігровий комп'ютер" },
    { id: 3, name: "SHARPCAT Pro 01", type: "Pro", processor: "Ryzen 7 5700X", videoCard: "RTX 4060", ram: "32 GB", monitor: "165 Hz", description: "Потужний ігровий комп'ютер" },
    { id: 4, name: "SHARPCAT Pro 02", type: "Pro", processor: "Ryzen 7 5700X", videoCard: "RTX 4060", ram: "32 GB", monitor: "165 Hz", description: "Потужний ігровий комп'ютер" },
    { id: 5, name: "SHARPCAT VIP 01", type: "VIP", processor: "Ryzen 7 7800X3D", videoCard: "RTX 4070", ram: "32 GB", monitor: "240 Hz", description: "VIP ігрове місце" },
    { id: 6, name: "SHARPCAT VIP 02", type: "VIP", processor: "Ryzen 7 7800X3D", videoCard: "RTX 4070", ram: "32 GB", monitor: "240 Hz", description: "VIP ігрове місце" },
    { id: 7, name: "SHARPCAT Ultra 01", type: "VIP", processor: "Ryzen 9 7900X", videoCard: "RTX 4080", ram: "64 GB", monitor: "240 Hz", description: "Максимальна продуктивність" },
    { id: 8, name: "SHARPCAT Ultra 02", type: "VIP", processor: "Ryzen 9 7900X", videoCard: "RTX 4080", ram: "64 GB", monitor: "240 Hz", description: "Максимальна продуктивність" },
    { id: 9, name: "SHARPCAT Arena 01", type: "Pro", processor: "Intel Core i7", videoCard: "RTX 4060 Ti", ram: "32 GB", monitor: "180 Hz", description: "Комп'ютер для змагань" },
    { id: 10, name: "SHARPCAT Arena 02", type: "Pro", processor: "Intel Core i7", videoCard: "RTX 4060 Ti", ram: "32 GB", monitor: "180 Hz", description: "Комп'ютер для змагань" }
];

// Початкові товари магазину
const initialProducts = [
    { id: 1, name: "Вода", price: 20, stock: 30 },
    { id: 2, name: "Кола", price: 35, stock: 25 },
    { id: 3, name: "Енергетик", price: 50, stock: 20 },
    { id: 4, name: "Шоколад", price: 30, stock: 20 },
    { id: 5, name: "Чипси", price: 40, stock: 15 },
    { id: 6, name: "Печиво", price: 25, stock: 20 }
];

// Початкове обладнання для оренди
const initialRentals = [
    { id: 1, name: "Ігрова мишка", price: 30, stock: 5 },
    { id: 2, name: "Ігрова клавіатура", price: 40, stock: 5 },
    { id: 3, name: "Ігрові навушники", price: 50, stock: 5 },
    { id: 4, name: "Геймпад", price: 60, stock: 3 }
];

// Підготовка даних комп'ютера
function cleanItem(item) {
    const { _id, ...result } = item;
    return result;
}

// Перетворення MongoDB ObjectId на звичайний рядок
function cleanSession(session) {
    if (!session) return null;

    return {
        ...session,
        id: session._id.toString(),
        _id: undefined
    };
}

// Перевірка даних комп'ютера
function validateComputer(computer) {
    if (!computer || !computer.name || !computer.processor || !computer.videoCard) {
        throw new Error("Заповніть обов'язкові поля комп'ютера");
    }
}

// Підключення до MongoDB
async function connect() {
    client = new MongoClient(URI);
    await client.connect();
    db = client.db(DB_NAME);

    await seed();
    await seedShop();
    await seedRentals();
}

// Додавання початкових комп'ютерів
async function seed() {
    const collection = db.collection("items");

    for (const computer of initialComputers) {
        await collection.updateOne(
            { id: computer.id },
            { $setOnInsert: computer },
            { upsert: true }
        );
    }
}

// Додавання початкових товарів
async function seedShop() {
    const collection = db.collection("products");

    for (const product of initialProducts) {
        await collection.updateOne(
            { id: product.id },
            { $setOnInsert: product },
            { upsert: true }
        );
    }
}

// Додавання початкового обладнання
async function seedRentals() {
    const collection = db.collection("rentalItems");

    for (const item of initialRentals) {
        await collection.updateOne(
            { id: item.id },
            { $setOnInsert: item },
            { upsert: true }
        );
    }
}

// Отримання всіх комп'ютерів
async function list() {
    const items = await db.collection("items").find({}).toArray();
    return items.map(cleanItem);
}

// Додавання комп'ютера
async function create(computer) {
    validateComputer(computer);

    const items = await list();
    const id = items.length ? Math.max(...items.map(item => item.id)) + 1 : 1;

    const newComputer = { ...computer, id };
    await db.collection("items").insertOne(newComputer);

    await historyCreate("Додано комп'ютер", newComputer);

    return newComputer;
}

// Редагування комп'ютера
async function update(id, computer) {
    validateComputer(computer);

    const result = await db.collection("items").findOneAndUpdate(
        { id: Number(id) },
        { $set: computer },
        { returnDocument: "after" }
    );

    const updated = result ? cleanItem(result) : null;

    if (!updated) throw new Error("Комп'ютер не знайдено");

    await historyCreate("Змінено комп'ютер", updated);

    return updated;
}

// Видалення комп'ютера
async function remove(id) {
    const computer = await db.collection("items").findOne({ id: Number(id) });

    if (!computer) throw new Error("Комп'ютер не знайдено");

    await db.collection("items").deleteOne({ id: Number(id) });

    await historyCreate("Видалено комп'ютер", computer);

    return true;
}

// Отримання історії операцій
async function historyList() {
    return await db.collection("history")
        .find({})
        .sort({ date: -1 })
        .toArray();
}

// Запис операції в історію
async function historyCreate(action, computer) {
    await db.collection("history").insertOne({
        action,
        computerId: computer.id,
        computerName: computer.name,
        date: new Date()
    });
}

// Створення бронювання
async function createBooking(data) {
    if (!data || !data.computerId || !data.date || !data.time || !data.duration) {
        throw new Error("Заповніть усі поля бронювання");
    }

    const computer = await db.collection("items").findOne({
        id: Number(data.computerId)
    });

    if (!computer) throw new Error("Комп'ютер не знайдено");

    const bookingDate = new Date(`${data.date}T${data.time}`);

    if (isNaN(bookingDate.getTime()) || bookingDate <= new Date()) {
        throw new Error("Дата бронювання має бути в майбутньому");
    }

    const duration = Number(data.duration);

    if (!Number.isInteger(duration) || duration < 1 || duration > 8) {
        throw new Error("Некоректна тривалість бронювання");
    }

    const booking = {
        computerId: Number(data.computerId),
        computerName: computer.name,
        date: data.date,
        time: data.time,
        duration,
        createdAt: new Date()
    };

    const result = await db.collection("bookings").insertOne(booking);

    return { ...booking, id: result.insertedId.toString() };
}

// Отримання товарів магазину
async function shopList() {
    return await db.collection("products")
        .find({})
        .sort({ id: 1 })
        .toArray();
}

// Оформлення покупки
async function shopBuy(productId, quantity) {
    productId = Number(productId);
    quantity = Number(quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Некоректна кількість товару");
    }

    const product = await db.collection("products").findOne({ id: productId });

    if (!product) throw new Error("Товар не знайдено");
    if (product.stock < quantity) throw new Error("Недостатньо товару на складі");

    const updateResult = await db.collection("products").updateOne(
        { id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
    );

    if (updateResult.modifiedCount === 0) {
        throw new Error("Не вдалося оновити залишок товару");
    }

    const order = {
        productId,
        productName: product.name,
        quantity,
        price: product.price,
        total: product.price * quantity,
        date: new Date()
    };

    await db.collection("shopOrders").insertOne(order);

    return order;
}

// Отримання обладнання для оренди
async function rentalList() {
    return await db.collection("rentalItems")
        .find({})
        .sort({ id: 1 })
        .toArray();
}

// Оформлення оренди обладнання
async function rentalCreate(itemId, quantity, days) {
    itemId = Number(itemId);
    quantity = Number(quantity);
    days = Number(days);

    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Некоректна кількість обладнання");
    }

    if (!Number.isInteger(days) || days < 1 || days > 30) {
        throw new Error("Термін оренди має бути від 1 до 30 днів");
    }

    const item = await db.collection("rentalItems").findOne({ id: itemId });

    if (!item) throw new Error("Обладнання не знайдено");
    if (item.stock < quantity) throw new Error("Недостатньо обладнання");

    const updateResult = await db.collection("rentalItems").updateOne(
        { id: itemId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
    );

    if (updateResult.modifiedCount === 0) {
        throw new Error("Не вдалося оформити оренду");
    }

    const rental = {
        itemId,
        itemName: item.name,
        quantity,
        days,
        pricePerDay: item.price,
        total: item.price * quantity * days,
        date: new Date(),
        status: "Активна"
    };

    const result = await db.collection("rentals").insertOne(rental);

    return { ...rental, id: result.insertedId.toString() };
}

// Отримання списку ігрових сесій
async function sessionList() {
    const sessions = await db.collection("sessions")
        .find({})
        .sort({ startAt: -1 })
        .toArray();

    return sessions.map(cleanSession);
}

// Початок ігрової сесії
async function sessionStart(computerId) {
    computerId = Number(computerId);

    if (!Number.isInteger(computerId)) {
        throw new Error("Оберіть комп'ютер");
    }

    const computer = await db.collection("items").findOne({
        id: computerId
    });

    if (!computer) throw new Error("Комп'ютер не знайдено");

    const activeSession = await db.collection("sessions").findOne({
        computerId,
        status: "Активна"
    });

    if (activeSession) {
        throw new Error("На цьому комп'ютері вже є активна сесія");
    }

    const session = {
        computerId,
        computerName: computer.name,
        startAt: new Date(),
        endAt: null,
        durationMinutes: 0,
        pricePerHour: 50,
        total: 0,
        status: "Активна"
    };

    const result = await db.collection("sessions").insertOne(session);

    await historyCreate("Розпочато ігрову сесію", {
        id: computer.id,
        name: computer.name
    });

    return cleanSession({
        ...session,
        _id: result.insertedId
    });
}

// Завершення ігрової сесії
async function sessionEnd(sessionId) {
    const id = String(sessionId || "").trim();

    if (!ObjectId.isValid(id)) {
        throw new Error("Некоректний номер сесії");
    }

    const collection = db.collection("sessions");
    const objectId = new ObjectId(id);

    const session = await collection.findOne({
        _id: objectId,
        status: "Активна"
    });

    if (!session) {
        throw new Error("Активну сесію не знайдено");
    }

    const endAt = new Date();

    const durationMinutes = Math.max(
        1,
        Math.ceil((endAt - session.startAt) / 60000)
    );

    const total = Math.ceil(
        durationMinutes / 60 * session.pricePerHour
    );

    await collection.updateOne(
        { _id: objectId, status: "Активна" },
        {
            $set: {
                endAt,
                durationMinutes,
                total,
                status: "Завершена"
            }
        }
    );

    await historyCreate("Завершено ігрову сесію", {
        id: session.computerId,
        name: session.computerName
    });

    const updatedSession = await collection.findOne({
        _id: objectId
    });

    return cleanSession(updatedSession);
}

// Отримання загальної статистики клубу
async function statisticsGet() {
    const computers = await db.collection("items").countDocuments();
    const bookings = await db.collection("bookings").countDocuments();

    const orders = await db.collection("shopOrders").find({}).toArray();
    const rentals = await db.collection("rentals").find({}).toArray();
    const sessions = await db.collection("sessions").find({}).toArray();

    const shopIncome = orders.reduce(
        (sum, item) => sum + (item.total || 0), 0
    );

    const rentalIncome = rentals.reduce(
        (sum, item) => sum + (item.total || 0), 0
    );

    const completedSessions = sessions.filter(
        item => item.status === "Завершена"
    );

    const sessionIncome = completedSessions.reduce(
        (sum, item) => sum + (item.total || 0), 0
    );

    return {
        computers,
        bookings,
        purchases: orders.length,
        rentals: rentals.length,
        sessions: sessions.length,
        activeSessions: sessions.filter(
            item => item.status === "Активна"
        ).length,
        completedSessions: completedSessions.length,
        shopIncome,
        rentalIncome,
        sessionIncome,
        totalIncome: shopIncome + rentalIncome + sessionIncome
    };
}

module.exports = {
    connect,
    list,
    create,
    update,
    delete: remove,
    historyList,
    historyCreate,
    createBooking,
    shopList,
    shopBuy,
    rentalList,
    rentalCreate,
    sessionList,
    sessionStart,
    sessionEnd,
    statisticsGet
};
