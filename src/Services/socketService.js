
const http = require("http");
const socketIo = require("socket.io");
const { 
    incrementClients, 
    decrementClients, 
    getConnectedClients,
    getCurrentMachineData 
} = require("./stateSevrvices");

let io;

// Initialize Socket.IO
function initializeSocketIO(server) {
    io = socketIo(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"],
        },
    });

    //  Socket connection handler
    io.on("connection", (socket) => {
        incrementClients();
        console.log(`🔌 Client connected. Total: ${getConnectedClients()}`);
        
        // Send current data to new client
        const currentData = getCurrentMachineData();
        if (Object.keys(currentData).length > 0) {
            socket.emit("machineData", {
                ...currentData,
                timestamp: new Date().toISOString(),
                lastUpdated: Date.now(),
            });
        }

        socket.on("disconnect", () => {
            decrementClients();
            console.log(`🔌 Client disconnected. Total: ${getConnectedClients()}`);
        });
    });

    return io;
}

//  Broadcast function
function broadcastDataUpdate(data) {
    if (getConnectedClients() > 0) {
        const payload = {
            ...data,
            timestamp: new Date().toISOString(),
            lastUpdated: Date.now(),
        };
        io.emit("machineData", payload);
        console.log(`📡 Broadcasting to ${getConnectedClients()} clients`);
    }
}

function getConnectedClientsCount() {
    return getConnectedClients();
}

// EXPORT
module.exports = {
    initializeSocketIO,
    broadcastDataUpdate,
    getConnectedClientsCount
};
