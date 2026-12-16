
document.addEventListener("DOMContentLoaded", function () {

    const computersList = document.getElementById("computersList");
    const typeFilter = document.getElementById("typeFilter");
    const zoneFilter = document.getElementById("zoneFilter");

    if (!computersList) return;

    const computers = [
        {
            name: "SHARPCAT Basic",
            processor: "Intel Core i5-12400F",
            videoCard: "RTX 3060",
            ram: "16 GB",
            price: 50,
            type: "Basic",
            zone: "Standard",
            image: "assets/images/computers/basic.jpg"
        },
        {
            name: "SHARPCAT Pro",
            processor: "Intel Core i5-13400F",
            videoCard: "RTX 4060",
            ram: "32 GB",
            price: 70,
            type: "Pro",
            zone: "Standard",
            image: "assets/images/computers/pro.jpg"
        },
        {
            name: "SHARPCAT Ultra",
            processor: "AMD Ryzen 7 5800X",
            videoCard: "RTX 4070",
            ram: "32 GB",
            price: 100,
            type: "Ultra",
            zone: "VIP",
            image: "assets/images/computers/ultra.jpg"
        },
        {
            name: "SHARPCAT Elite",
            processor: "Intel Core i7-13700F",
            videoCard: "RTX 4080",
            ram: "32 GB",
            price: 130,
            type: "Elite",
            zone: "VIP",
            image: "assets/images/computers/elite.jpg"
        }
    ];

    function displayComputers(list) {
        computersList.innerHTML = "";

        if (list.length === 0) {
            computersList.innerHTML = "<p>No computers found.</p>";
            return;
        }

        list.forEach(function (computer) {
            const card = document.createElement("div");
            card.className = "computer-card";

            card.innerHTML = `
                <img src="${computer.image}" 
                     alt="${computer.name}" 
                     class="computer-image">

                <h3>${computer.name}</h3>
                <p>Processor: ${computer.processor}</p>
                <p>Graphics Card: ${computer.videoCard}</p>
                <p>RAM: ${computer.ram}</p>
                <p>Price per hour: ${computer.price} UAH</p>
                <p>Type: ${computer.type}</p>
                <p>Zone: ${computer.zone}</p>
            `;

            computersList.appendChild(card);
        });
    }

    function filterComputers() {
        const selectedType = typeFilter ? typeFilter.value : "all";
        const selectedZone = zoneFilter ? zoneFilter.value : "all";

        const filteredComputers = computers.filter(function (computer) {
            return (selectedType === "all" || computer.type === selectedType) &&
                   (selectedZone === "all" || computer.zone === selectedZone);
        });

        displayComputers(filteredComputers);
    }

    if (typeFilter) typeFilter.addEventListener("change", filterComputers);
    if (zoneFilter) zoneFilter.addEventListener("change", filterComputers);

    displayComputers(computers);

});
