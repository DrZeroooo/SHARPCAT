
document.addEventListener("DOMContentLoaded", function () {

    const tariffSelect = document.getElementById("tariffSelect");
    const hoursInput = document.getElementById("hoursInput");
    const resultElement = document.getElementById("priceResult");

    // Перевірка наявності елементів
    if (!tariffSelect || !hoursInput || !resultElement) {
        return;
    }

    // Тарифи SHARPCAT
    const tariffs = {
        Standard: 80,
        Pro: 120,
        Elite: 180
    };

    // Функція розрахунку вартості
    function calculatePrice() {

        const selectedTariff = tariffSelect.value;
        const hours = Number(hoursInput.value);

        // Перевірка тарифу
        if (!tariffs[selectedTariff]) {
            resultElement.textContent = "Please select a tariff.";
            return;
        }

        // Перевірка кількості годин
        if (!Number.isFinite(hours) || hours <= 0) {
            resultElement.textContent = "Please enter a valid number of hours.";
            return;
        }

        // Розрахунок вартості
        const pricePerHour = tariffs[selectedTariff];
        const totalPrice = pricePerHour * hours;

        // Відображення результату
        resultElement.innerHTML = `
            <h3>Booking Cost</h3>
            <p>Selected tariff: ${selectedTariff}</p>
            <p>Price per hour: ${pricePerHour}₴</p>
            <p>Number of hours: ${hours}</p>
            <h2>Total: ${totalPrice}₴</h2>
        `;
    }

    // Зміна тарифу
    tariffSelect.addEventListener("change", calculatePrice);

    // Зміна кількості годин
    hoursInput.addEventListener("input", calculatePrice);

    // Початковий розрахунок
    calculatePrice();

});
