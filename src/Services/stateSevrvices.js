
let currentMachineData = {};
let hasInitialInsert = false;
let connectedClients = 0;

// Functions to manage state
function getCurrentMachineData() {
    return currentMachineData;
}

function setCurrentMachineData(data) {
    currentMachineData = { ...data };
}

function updateMachineField(field, value) {
    currentMachineData[field] = value;
}

function getConnectedClients() {
    return connectedClients;
}

function incrementClients() {
    connectedClients++;
    return connectedClients;
}

function decrementClients() {
    connectedClients--;
    return connectedClients;
}

function getHasInitialInsert() {
    return hasInitialInsert;
}

function setHasInitialInsert(value) {
    hasInitialInsert = value;
}

// EXPORT all functions
module.exports = {
    getCurrentMachineData,
    setCurrentMachineData,
    updateMachineField,
    getConnectedClients,
    incrementClients,
    decrementClients,
    getHasInitialInsert,
    setHasInitialInsert
};
