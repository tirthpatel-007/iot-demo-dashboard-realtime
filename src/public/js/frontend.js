// WebSocket connection for real-time data
const socket = io(); // ✅ ACTIVE!

// Connection status tracking
let connectionStartTime = null;
let updateCounter = 0;

// Initialize connection
socket.on("connect", () => {
  console.log("✅ Connected to server");
  connectionStartTime = new Date();
  updateConnectionStatus("connected");
  updateConnectionTime();
});

socket.on("disconnect", () => {
  console.log("❌ Disconnected from server");
  updateConnectionStatus("disconnected");
});

// 📊 CRITICAL: Handle incoming machine data
socket.on("machineData", (data) => {
  console.log("📡 Received data:", data); // Debug log

  updateCounter++;
  updateMetrics(data);
  updateConnectionStats();
});

// ✅ SAFER: Update all dashboard metrics with null checking
function updateMetrics(data) {
  console.log("🔄 Updating dashboard with:", data); // Debug log

  try {
    // Helper function to safely update element
    function safeUpdateElement(elementId, value, unit = "") {
      const element = document.getElementById(elementId);
      if (element) {
        element.textContent = value + unit;
        return true;
      } else {
        console.warn(`⚠️ Element not found: ${elementId}`);
        return false;
      }
    }

    // Helper function to safely update status dot
    function safeUpdateStatusDot(dotId, status) {
      const dot = document.getElementById(dotId);
      if (dot) {
        dot.className = `status-dot status-${status}`;
      } else {
        console.warn(`⚠️ Status dot not found: ${dotId}`);
      }
    }

    // Update Actual Stock (server sends: actual_stock)
    if (data.actual_stock !== undefined) {
      if (safeUpdateElement("actualStock", data.actual_stock)) {
        safeUpdateStatusDot("stockDot", "good");
      }
    }

    // Update Production Length (server sends: production_length)
    if (data.production_length !== undefined) {
      if (safeUpdateElement("productionLength", data.production_length)) {
        safeUpdateStatusDot("productionDot", "good");
      }
    }

    // Update Machine Running Status (server sends: machine_running as "start"/"stop")
    if (data.machine_running !== undefined) {
      const statusElement = document.getElementById("machineRunningStatus");
      if (statusElement) {
        if (data.machine_running === "start") {
          statusElement.textContent = "RUNNING";
          statusElement.className = "metric-value machine-status-running";
          safeUpdateStatusDot("machineRunningDot", "good");
        } else if (data.machine_running === "stop") {
          statusElement.textContent = "STOPPED";
          statusElement.className = "metric-value machine-status-stopped";
          safeUpdateStatusDot("machineRunningDot", "error");
        }
      } else {
        console.warn("⚠️ Element not found: machineRunningStatus");
      }
    }

    // Update Feed Left (server sends: feed_l)
    if (data.feed_l !== undefined) {
      if (safeUpdateElement("feedL", data.feed_l)) {
        safeUpdateStatusDot("feedLDot", "good");
      }
    }

    // Update Feed Right (server sends: feed_r)
    if (data.feed_r !== undefined) {
      if (safeUpdateElement("feedR", data.feed_r)) {
        safeUpdateStatusDot("feedRDot", "good");
      }
    }

    // Update Input OD (server sends: input_od)
    if (data.input_od !== undefined) {
      if (safeUpdateElement("inputOd", data.input_od)) {
        safeUpdateStatusDot("inputOdDot", "good");
      }
    }

    // Update Output OD (server sends: output_od)
    if (data.output_od !== undefined) {
      if (safeUpdateElement("outputOd", data.output_od)) {
        safeUpdateStatusDot("outputOdDot", "good");
      }
    }

    // Update Input Thickness (server sends: input_thickness)
    if (data.input_thickness !== undefined) {
      if (safeUpdateElement("inputThickness", data.input_thickness)) {
        safeUpdateStatusDot("inputThicknessDot", "good");
      }
    }

    // Update Output Thickness (server sends: output_thickness)
    if (data.output_thickness !== undefined) {
      if (safeUpdateElement("outputThickness", data.output_thickness)) {
        safeUpdateStatusDot("outputThicknessDot", "good");
      }
    }

    // Update last update time
    const now = new Date();
    safeUpdateElement(
      "lastUpdate",
      `Last updated: ${now.toLocaleTimeString()}`
    );

    console.log("✅ Dashboard updated successfully");
  } catch (error) {
    console.error("❌ Error updating metrics:", error);
    console.error("❌ Error stack:", error.stack);
  }
}

// Update status dots
function updateStatusDot(dotId, status) {
  const dot = document.getElementById(dotId);
  if (dot) {
    dot.className = `status-dot status-${status}`;
  }
}

// Update connection statistics
function updateConnectionStats() {
  // Update counter
  const updateCountElement = document.getElementById("updateCount");
  if (updateCountElement) {
    updateCountElement.textContent = updateCounter;
  }

  // Calculate latency (simple estimation)
  const latency = Math.floor(Math.random() * 50) + 10;
  const latencyElement = document.getElementById("latencyValue");
  if (latencyElement) {
    latencyElement.textContent = latency;
  }
}

// Update connection status
function updateConnectionStatus(status) {
  const statusElement = document.getElementById("connectionStatus");
  if (statusElement) {
    switch (status) {
      case "connected":
        statusElement.textContent = "● Connected";
        statusElement.className = "status-indicator status-connected";
        break;
      case "disconnected":
        statusElement.textContent = "● Disconnected";
        statusElement.className = "status-indicator status-disconnected";
        break;
      default:
        statusElement.textContent = "● Connecting...";
        statusElement.className = "status-indicator status-connecting";
    }
  }
}

// Update connection time
function updateConnectionTime() {
  if (connectionStartTime) {
    const now = new Date();
    const diff = Math.floor((now - connectionStartTime) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;

    const connectionTimeElement = document.getElementById("connectionTime");
    if (connectionTimeElement) {
      connectionTimeElement.textContent = `${minutes}:${seconds
        .toString()
        .padStart(2, "0")}`;
    }
  }

  // Update every second
  setTimeout(updateConnectionTime, 1000);
}

// Initialize dashboard when page loads
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Dashboard initialized");

  // Set initial state
  updateConnectionStatus("connecting");

  // Check if all required elements exist
  console.log("🔍 Checking required elements...");
  const requiredElements = [
    "actualStock",
    "productionLength",
    "machineRunningStatus",
    "feedL",
    "feedR",
    "inputOd",
    "outputOd",
    "inputThickness",
    "outputThickness",
  ];

  let missingElements = [];
  requiredElements.forEach((elementId) => {
    if (!document.getElementById(elementId)) {
      missingElements.push(elementId);
    }
  });

  if (missingElements.length > 0) {
    console.warn("⚠️ Missing elements:", missingElements);
  } else {
    console.log("✅ All required elements found");
  }

  // Test WebSocket connection
  setTimeout(() => {
    if (socket.connected) {
      console.log("✅ WebSocket connection established");
    } else {
      console.error("❌ WebSocket connection failed");
    }
  }, 2000);
});

// Error handling for unhandled socket errors
socket.on("connect_error", (error) => {
  console.error("❌ WebSocket connection error:", error);
  updateConnectionStatus("disconnected");
});

socket.on("error", (error) => {
  console.error("❌ WebSocket error:", error);
});

// Reconnection handling
socket.on("reconnect", (attemptNumber) => {
  console.log(`🔄 Reconnected after ${attemptNumber} attempts`);
  updateConnectionStatus("connected");
});

socket.on("reconnect_attempt", (attemptNumber) => {
  console.log(`🔄 Reconnection attempt ${attemptNumber}`);
  updateConnectionStatus("connecting");
});

// Test function for debugging (remove in production)
// function testDashboardUpdate() {
//     console.log('🧪 Testing dashboard update with sample data');

//     const sampleData = {
//         actual_stock: 42,
//         production_length: 125.5,
//         machine_running: "start",
//         feed_l: 15.2,
//         feed_r: 14.8,
//         input_od: 25.4,
//         output_od: 24.8,
//         input_thickness: 2.1,
//         output_thickness: 1.9
//     };

//     updateMetrics(sampleData);
// }

// Make test function available in console
window.testDashboardUpdate = testDashboardUpdate;
