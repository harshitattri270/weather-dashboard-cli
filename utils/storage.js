const fs = require("fs");
const path = require("path");

const DATA_FOLDER = path.join(__dirname, "..", "data");

function createDataFolder() {
    if (!fs.existsSync(DATA_FOLDER)) {
        fs.mkdirSync(DATA_FOLDER);
    }
}

function getFilePath(fileName) {
    createDataFolder();
    return path.join(DATA_FOLDER, fileName);
}

function loadData(fileName) {
    const filePath = getFilePath(fileName);

    if (!fs.existsSync(filePath)) {
        return [];
    }

    const data = fs.readFileSync(filePath, "utf-8");

    if (data.trim() === "") {
        return [];
    }

    return JSON.parse(data);
}

function saveData(fileName, data) {
    const filePath = getFilePath(fileName);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

module.exports = {
    loadData,
    saveData
};