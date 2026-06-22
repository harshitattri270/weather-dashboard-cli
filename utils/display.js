function getWeatherIcon(condition) {
    condition = condition.toLowerCase();

    if (condition.includes("cloud")) return "Cloudy";
    if (condition.includes("rain")) return "Rainy";
    if (condition.includes("clear")) return "Clear";
    if (condition.includes("snow")) return "Snowy";
    if (condition.includes("storm")) return "Stormy";

    return "Normal Weather";
}

function getTempSymbol(unit) {
    if (unit === "metric") return "°C";
    if (unit === "imperial") return "°F";
    return "K";
}

function getWindUnit(unit) {
    if (unit === "imperial") return "mph";
    return "m/s";
}

function showAdvice(temp, humidity, unit) {
    if (unit === "metric") {
        if (temp > 35) {
            console.log("Advice: Stay hydrated!");
        } else if (temp < 10) {
            console.log("Advice: Wear a jacket!");
        }
    }

    if (humidity > 80) {
        console.log("Warning: High humidity today!");
    }
}

function displayWeather(data, unit) {
    const symbol = getTempSymbol(unit);
    const windUnit = getWindUnit(unit);

    const city = data.name;
    const country = data.sys.country;
    const temp = data.main.temp;
    const feelsLike = data.main.feels_like;
    const humidity = data.main.humidity;
    const wind = data.wind.speed;
    const weatherMain = data.weather[0].main;
    const description = data.weather[0].description;

    console.log("\n========== WEATHER REPORT ==========");
    console.log(`City: ${city}, ${country}`);
    console.log(`Weather Type: ${getWeatherIcon(weatherMain)}`);
    console.log(`Temperature: ${temp}${symbol}`);
    console.log(`Feels Like: ${feelsLike}${symbol}`);
    console.log(`Humidity: ${humidity}%`);
    console.log(`Wind Speed: ${wind} ${windUnit}`);
    console.log(`Condition: ${description}`);

    showAdvice(temp, humidity, unit);

    console.log("====================================\n");
}

function displayError(error) {
    console.log("\nERROR:", error.message, "\n");
}

module.exports = {
    displayWeather,
    displayError,
    getTempSymbol,
    getWindUnit
};