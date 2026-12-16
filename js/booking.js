
document.addEventListener("DOMContentLoaded", function () {
    const bookingForm = document.getElementById("bookingForm");

    // Перевірка наявності форми
    if (!bookingForm) {
        return;
    }

    const dateInput = document.getElementById("bookingDate");
    const timeInput = document.getElementById("bookingTime");
    const computerInput = document.getElementById("computer");

    // Заборона вибору минулої дати
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.min = `${year}-${month}-${day}`;

    // Обробка відправлення форми
    bookingForm.addEventListener("submit", function (event) {
        event.preventDefault();

        // Перевірка заповнення обов'язкових полів
        if (!dateInput.value || !timeInput.value || !computerInput.value) {
            alert("Please fill in all required fields!");
            return;
        }

        // Перевірка дати
        if (dateInput.value < dateInput.min) {
            alert("You cannot select a past date!");
            return;
        }

        // Отримання даних бронювання
        const bookingDate = dateInput.value;
        const bookingTime = timeInput.value;
        const computer = computerInput.value;

        // Повідомлення про успішне бронювання
        alert(
            "Booking confirmed!\n\n" +
            "Date: " + bookingDate + "\n" +
            "Time: " + bookingTime + "\n" +
            "Computer: " + computer
        );

        // Очищення форми
        bookingForm.reset();
    });
});
