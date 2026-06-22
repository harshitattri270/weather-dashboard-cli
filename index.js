const readlineSync = require("readline-sync");
const { getWeather } = require("./utils/api");
const { displayWeather, displayError, getTempSymbol, getWindUnit } = require("./utils/display");
const { loadData, saveData } = require("./utils/storage");

let unit = "metric";

function getUnitName() {
    if (unit === "metric") return "Celsius";
    if (unit === "imperial") return "Fahrenheit";
    return "Kelvin";
}

function saveToHistory(data) {
    let history = loadData("history.json");

    const record = {
        city: data.name,
        country: data.sys.country,
        temperature: data.main.temp,
        condition: data.weather[0].description,
        date: new Date().toLocaleString()
    };

    history.unshift(record);

    if (history.length > 20) {
        history = history.slice(0, 20);
    }

    saveData("history.json", history);
}

async function searchWeather() {
    const city = readlineSync.question("Enter city name: ").trim();

    if (city === "") {
        console.log("City name cannot be empty.\n");
        return;
    }

    try {
        console.log("\nFetching weather data...");
        const data = await getWeather(city, unit);
        displayWeather(data, unit);
        saveToHistory(data);

    } catch (error) {
        displayError(error);
    }
}

async function compareCities() {
    const input = readlineSync.question("Enter city names separated by comma: ").trim();

    if (input === "") {
        console.log("Please enter at least one city.\n");
        return;
    }

    const cities = input.split(",").map(city => city.trim()).filter(city => city !== "");

    console.log("\nFetching comparison data...\n");

    console.log("City\t\tTemp\tHumidity\tWind\tCondition");
    console.log("------------------------------------------------------------");

    for (let city of cities) {
        try {
            const data = await getWeather(city, unit);

            const cityName = `${data.name}, ${data.sys.country}`;
            const temp = `${data.main.temp}${getTempSymbol(unit)}`;
            const humidity = `${data.main.humidity}%`;
            const wind = `${data.wind.speed} ${getWindUnit(unit)}`;
            const condition = data.weather[0].description;

            console.log(`${cityName}\t${temp}\t${humidity}\t\t${wind}\t${condition}`);

            saveToHistory(data);

        } catch (error) {
            console.log(`${city}\t\t${error.message}`);
        }
    }

    console.log();
}

function showHistory() {
    const history = loadData("history.json");

    if (history.length === 0) {
        console.log("\nNo search history found.\n");
        return;
    }

    console.log("\n========== SEARCH HISTORY ==========");

    history.forEach((item, index) => {
        console.log(`${index + 1}. ${item.city}, ${item.country}`);
        console.log(`   Temp: ${item.temperature}`);
        console.log(`   Condition: ${item.condition}`);
        console.log(`   Date: ${item.date}`);
    });

    console.log("====================================\n");
}

function clearHistory() {
    saveData("history.json", []);
    console.log("\nHistory cleared successfully.\n");
}

function showFavorites() {
    const favorites = loadData("favorites.json");

    if (favorites.length === 0) {
        console.log("\nNo favorite cities added yet.\n");
        return;
    }

    console.log("\nFavorite Cities:");

    favorites.forEach((city, index) => {
        console.log(`${index + 1}. ${city}`);
    });

    console.log();
}

function addFavorite() {
    const city = readlineSync.question("Enter city to add in favorites: ").trim();

    if (city === "") {
        console.log("City name cannot be empty.\n");
        return;
    }

    const favorites = loadData("favorites.json");

    if (favorites.includes(city)) {
        console.log("City already exists in favorites.\n");
        return;
    }

    favorites.push(city);
    saveData("favorites.json", favorites);

    console.log(`${city} added to favorites.\n`);
}

async function searchFavoriteCity() {
    const favorites = loadData("favorites.json");

    if (favorites.length === 0) {
        console.log("\nNo favorite cities available.\n");
        return;
    }

    showFavorites();

    const choice = Number(readlineSync.question("Choose favorite city number: "));

    if (isNaN(choice) || choice < 1 || choice > favorites.length) {
        console.log("Invalid favorite city number.\n");
        return;
    }

    const city = favorites[choice - 1];

    try {
        console.log("\nFetching weather data...");
        const data = await getWeather(city, unit);
        displayWeather(data, unit);
        saveToHistory(data);

    } catch (error) {
        displayError(error);
    }
}

function removeFavorite() {
    const favorites = loadData("favorites.json");

    if (favorites.length === 0) {
        console.log("\nNo favorite cities available.\n");
        return;
    }

    showFavorites();

    const choice = Number(readlineSync.question("Enter number to remove: "));

    if (isNaN(choice) || choice < 1 || choice > favorites.length) {
        console.log("Invalid choice.\n");
        return;
    }

    const removedCity = favorites.splice(choice - 1, 1);
    saveData("favorites.json", favorites);

    console.log(`${removedCity[0]} removed from favorites.\n`);
}

async function favoritesMenu() {
    while (true) {
        console.log("===== FAVORITES MENU =====");
        console.log("1. Show Favorites");
        console.log("2. Add Favorite");
        console.log("3. Search Favorite City");
        console.log("4. Remove Favorite");
        console.log("5. Back");

        const choice = readlineSync.question("Choose: ");

        if (choice === "1") {
            showFavorites();
        } else if (choice === "2") {
            addFavorite();
        } else if (choice === "3") {
            await searchFavoriteCity();
        } else if (choice === "4") {
            removeFavorite();
        } else if (choice === "5") {
            break;
        } else {
            console.log("Invalid choice.\n");
        }
    }
}

function changeUnit() {
    console.log("\nChoose Temperature Unit:");
    console.log("1. Celsius");
    console.log("2. Fahrenheit");

    const choice = readlineSync.question("Choose: ");

    if (choice === "1") {
        unit = "metric";
        console.log("Unit changed to Celsius.\n");
    } else if (choice === "2") {
        unit = "imperial";
        console.log("Unit changed to Fahrenheit.\n");
    } else {
        console.log("Invalid unit choice.\n");
    }
}

async function main() {
    while (true) {
        console.log("===== ADVANCED WEATHER DASHBOARD =====");
        console.log(`Current Unit: ${getUnitName()}`);
        console.log("1. Search Weather");
        console.log("2. Compare Cities");
        console.log("3. Search History");
        console.log("4. Favorites");
        console.log("5. Change Unit");
        console.log("6. Clear History");
        console.log("7. Exit");

        const choice = readlineSync.question("Choose: ");

        if (choice === "1") {
            await searchWeather();
        } else if (choice === "2") {
            await compareCities();
        } else if (choice === "3") {
            showHistory();
        } else if (choice === "4") {
            await favoritesMenu();
        } else if (choice === "5") {
            changeUnit();
        } else if (choice === "6") {
            clearHistory();
        } else if (choice === "7") {
            console.log("Thank you for using Weather Dashboard!");
            break;
        } else {
            console.log("Invalid choice. Please enter 1 to 7.\n");
        }
    }
}

main();