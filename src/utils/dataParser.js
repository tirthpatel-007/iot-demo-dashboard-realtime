
function parseMCRunning(dataObj) {
    try {
        // Extract the number from string like "[0]" or "[1]"
        const rawValue = dataObj.data;
        const parsedArray = JSON.parse(rawValue);
        const numValue = parsedArray[0];

        // Map value: 0 -> "start", 1 -> "stop"
        if (numValue === 0) {
            return "start";
        } else if (numValue === 1) {
            return "stop";
        } else {
            return "unknown";
        }
    } catch (error) {
        console.error("❌ Failed to parse MCRunning data:", error, dataObj);
        return "unknown";
    }
}

// Field mapping from your server.js
const FIELD_MAPPING = {
    ActualStock: "actual_stock",
    ProductionLength_Meter: "production_length",
    Feed_L: "feed_l",
    Feed_R: "feed_r",
    InputOD: "input_od",
    InputThickness: "input_thickness",
    OutputOD: "output_od",
    OutputThickness: "output_thickness",
    MCRunning: "machine_running",
};

const REQUIRED_FIELDS = [
    "machine_running",
    "actual_stock",
    "production_length",
    "feed_l",
    "feed_r",
    "input_od",
    "input_thickness",
    "output_od",
    "output_thickness",
];


module.exports = {
    parseMCRunning,
    FIELD_MAPPING,
    REQUIRED_FIELDS
};
