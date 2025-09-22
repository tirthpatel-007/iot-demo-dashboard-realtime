// Professional Industrial Chart System
class IndustrialChartSystem {
  constructor() {
    console.log("🏭 Initializing Industrial Chart System...");

    this.currentChart = null;
    this.currentField = null;
    this.chartTypes = {
      line: "Line Chart",
      area: "Area Chart",
      column: "Column Chart",
      gauge: "Industrial Gauge",
    };

    // Initialize after DOM is ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        this.initializeSystem();
      });
    } else {
      this.initializeSystem();
    }
  }

  downloadCSV() {
    try {
        console.log('📊 Starting CSV export...');
        
        if (!this.currentChartData || this.currentChartData.length === 0) {
            alert('No data available to export');
            return;
        }

        // Get current time for filename
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
        
        // Create enhanced CSV data with multiple time formats
        const csvData = [
            // CSV Header with multiple time columns
            [
                'Sr No',
                'Date (DD/MM/YYYY)', 
                'Time (HH:MM:SS)',
                'DateTime (ISO)',
                'DateTime (Local)',
                'Timestamp (Unix)',
                'Field Name',
                'Value',
                'Unit'
            ]
        ];
        
        // Get field info for better CSV
        const fieldInfo = this.getFieldInfo(this.currentField);
        
        // Process each data point
        this.currentChartData.forEach((point, index) => {
            const date = new Date(point.timestamp);
            
            // Multiple time formats for better usability
            const dateOnly = date.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric' 
            });
            
            const timeOnly = date.toLocaleTimeString('en-IN', { 
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            
            const localDateTime = date.toLocaleString('en-IN', { 
                timeZone: 'Asia/Kolkata',
                day: '2-digit',
                month: '2-digit', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            
            const isoDateTime = date.toISOString();
            const unixTimestamp = Math.floor(date.getTime() / 1000);
            
            csvData.push([
                index + 1,                    // Sr No
                dateOnly,                     // Date (DD/MM/YYYY)
                timeOnly,                     // Time (HH:MM:SS)
                isoDateTime,                  // DateTime (ISO)
                localDateTime,                // DateTime (Local)
                unixTimestamp,                // Timestamp (Unix)
                fieldInfo.displayName,        // Field Name
                point.value,                  // Value
                fieldInfo.unit               // Unit
            ]);
        });
        
        // Convert to CSV string
        const csvContent = csvData
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');
        
        // Add BOM for Excel compatibility
        const BOM = '\uFEFF';
        const csvWithBOM = BOM + csvContent;
        
        // Create and download file
        const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${fieldInfo.displayName}_${timestamp}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            console.log(`✅ CSV exported: ${fieldInfo.displayName}_${timestamp}.csv`);
            
            // Show success message
            this.showNotification(`CSV exported successfully! ${this.currentChartData.length} records exported.`, 'success');
        }
        
    } catch (error) {
        console.error('❌ CSV export error:', error);
        this.showNotification('CSV export failed: ' + error.message, 'error');
    }
}

getFieldInfo(field) {
    const fieldMap = {
        actualStock: { displayName: 'Actual Stock', unit: 'pieces' },
        productionLength: { displayName: 'Production Length', unit: 'meters' },
        machineRunning: { displayName: 'Machine Status', unit: 'status' },
        feedL: { displayName: 'Feed Left', unit: 'mm' },
        feedR: { displayName: 'Feed Right', unit: 'mm' },
        inputOd: { displayName: 'Input OD', unit: 'mm' },
        outputOd: { displayName: 'Output OD', unit: 'mm' },
        inputThickness: { displayName: 'Input Thickness', unit: 'mm' },
        outputThickness: { displayName: 'Output Thickness', unit: 'mm' }
    };
    
    return fieldMap[field] || { displayName: field, unit: 'units' };
}

  initializeSystem() {
    console.log("🔧 Setting up chart system...");

    // Find all chart-enabled cards
    const chartCards = document.querySelectorAll(".chart-enabled");
    console.log(`📊 Found ${chartCards.length} chart-enabled cards`);

    // Initialize click handlers
    chartCards.forEach((card, index) => {
      const field = card.dataset.field;
      const title = card.dataset.title;

      console.log(`📋 Card ${index}: field="${field}", title="${title}"`);

      card.addEventListener("click", (e) => {
        console.log(`🖱️ Card clicked: ${field}`);
        this.showChart(field, title);
      });

      // Add hover effects
      card.addEventListener("mouseenter", () => {
        card.style.transform = "translateY(-5px)";
        card.style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "translateY(0)";
        card.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)";
      });
    });

    console.log("✅ Chart system initialized successfully");
  }

  showChart(field, title) {
    console.log(`📊 === SHOW CHART START ===`);
    console.log(`📊 Field: ${field}`);
    console.log(`📊 Title: ${title}`);

    this.currentField = field;

    // Update modal title
    const titleElement = document.getElementById("chartTitle");
    if (titleElement) {
      titleElement.textContent = title;
      console.log(`📋 Modal title set: ${title}`);
    } else {
      console.error(`❌ chartTitle element not found`);
    }

    // Show modal
    const modal = document.getElementById("chartModal");
    if (modal) {
      modal.style.display = "block";
      console.log(`👁️ Chart modal displayed`);
    } else {
      console.error(`❌ chartModal element not found`);
      return;
    }

    // Reset active filter button
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.classList.remove("active");
    });

    const firstButton = document.querySelector(".filter-btn");
    if (firstButton) {
      firstButton.classList.add("active");
      console.log(`🔘 First filter button activated`);
    }

    // Load default data (1 hour)
    console.log(`📊 Loading default 1h data...`);
    this.loadChartData("1h");

    console.log(`📊 === SHOW CHART END ===`);
  }

  async loadChartData(timeRange, customStart = null, customEnd = null) {
    try {
      console.log(`📊 === LOADING CHART DATA ===`);
      console.log(`📊 Field: ${this.currentField}`);
      console.log(`⏰ Range: ${timeRange}`);

      let startTime, endTime;

      if (customStart && customEnd) {
        // Convert local datetime input to UTC for API query
        const startLocal = new Date(customStart);
        const endLocal = new Date(customEnd);

        startTime = startLocal.toISOString();
        endTime = endLocal.toISOString();
      } else {
        // Calculate time ranges in local timezone, then convert to UTC
        const now = new Date();
        const start = new Date();

        switch (timeRange) {
          case "1h":
            start.setHours(start.getHours() - 1);
            break;
          case "6h":
            start.setHours(start.getHours() - 6);
            break;
          case "24h":
            start.setDate(start.getDate() - 1);
            break;
          case "7d":
            start.setDate(start.getDate() - 7);
            break;
          case "30d":
            start.setDate(start.getDate() - 30);
            break;
        }

        startTime = start.toISOString(); // UTC for database query
        endTime = now.toISOString(); // UTC for database query
      }

      console.log(`📅 UTC Query range: ${startTime} to ${endTime}`);

      // Convert to IST for logging
      const startIST = new Date(startTime).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      });
      const endIST = new Date(endTime).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      });
      console.log(`📅 IST Display range: ${startIST} to ${endIST}`);

      // Build API URL
      const apiUrl = `/api/historical/${
        this.currentField
      }?start=${encodeURIComponent(startTime)}&end=${encodeURIComponent(
        endTime
      )}&limit=1000`;
      console.log(`🔗 API URL: ${apiUrl}`);

      // Fetch data
      const response = await fetch(apiUrl);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log(`📊 Received ${data.length} data points`);

      if (!Array.isArray(data)) {
        throw new Error(`Expected array, got ${typeof data}`);
      }

      if (data.length === 0) {
        console.log("⚠️ No data in time range, trying without time filter...");

        const noTimeResponse = await fetch(
          `/api/historical/${this.currentField}`
        );
        const noTimeData = await noTimeResponse.json();

        if (Array.isArray(noTimeData) && noTimeData.length > 0) {
          console.log(
            `✅ Found ${noTimeData.length} records without time filter`
          );
          const recentData = noTimeData.slice(-100);
          this.processAndRenderChart(recentData);
          return;
        } else {
          document.getElementById("professionalChart").innerHTML =
            '<div style="text-align: center; padding: 50px; color: #666;">No data available for this field</div>';
          return;
        }
      }

      this.processAndRenderChart(data);
    } catch (error) {
      console.error("❌ Chart loading error:", error);
      document.getElementById(
        "professionalChart"
      ).innerHTML = `<div style="text-align: center; padding: 50px; color: #ff6b6b;">
                <h4>Chart Loading Failed</h4>
                <p><strong>Error:</strong> ${error.message}</p>
                <button onclick="window.industrialCharts.loadChartData('1h')" style="margin-top: 10px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Retry</button>
            </div>`;
    }
  }

  // ✅ FIXED: Process chart data with correct timezone handling
  processAndRenderChart(data) {
    try {
      console.log(`🔄 Processing ${data.length} data points for chart...`);

      const chartData = data
        .map((point, index) => {
          // Parse UTC timestamp from database
          const utcTimestamp = new Date(point.timestamp);

          // Validate timestamp
          if (isNaN(utcTimestamp.getTime())) {
            console.warn(`⚠️ Invalid timestamp for point ${index}:`, point);
            return null;
          }

          const value = parseFloat(point.value) || 0;

          // Debug first few points
          if (index < 3) {
            const istTime = utcTimestamp.toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            });
            console.log(`   Point ${index}:`, {
              utc: utcTimestamp.toISOString(),
              ist: istTime,
              value: value,
            });
          }

          return {
            timestamp: utcTimestamp, // Keep as UTC Date object
            value: value,
          };
        })
        .filter((point) => point !== null);

      // Sort by timestamp
      chartData.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

      console.log(`📈 Chart data processed:`, {
        totalPoints: chartData.length,
        firstPoint: chartData[0]
          ? {
              utc: chartData[0].timestamp.toISOString(),
              ist: chartData[0].timestamp.toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              }),
              value: chartData[0].value,
            }
          : null,
        lastPoint: chartData[chartData.length - 1]
          ? {
              utc: chartData[chartData.length - 1].timestamp.toISOString(),
              ist: chartData[chartData.length - 1].timestamp.toLocaleString(
                "en-IN",
                { timeZone: "Asia/Kolkata" }
              ),
              value: chartData[chartData.length - 1].value,
            }
          : null,
      });

      if (chartData.length === 0) {
        document.getElementById("professionalChart").innerHTML =
          '<div style="text-align: center; padding: 50px; color: #666;">No valid data points found</div>';
        return;
      }

      this.renderProfessionalChart(chartData);
      console.log(
        `✅ Chart rendered successfully with ${chartData.length} points`
      );
    } catch (error) {
      console.error("❌ Error processing chart data:", error);
      document.getElementById("professionalChart").innerHTML =
        '<div style="text-align: center; padding: 50px; color: #ff6b6b;">Error processing chart data</div>';
    }
  }

  renderProfessionalChart(data) {
    console.log(`🎨 === RENDER CHART START ===`);

    const chartContainer = document.getElementById("professionalChart");
    if (!chartContainer) {
      console.error(`❌ professionalChart container not found`);
      return;
    }

    chartContainer.innerHTML = "";

    if (this.currentChart) {
      this.currentChart.destroy();
    }

    if (typeof ApexCharts === "undefined") {
      console.error(`❌ ApexCharts library not loaded`);
      chartContainer.innerHTML =
        '<div style="text-align: center; padding: 50px; color: #ff6b6b;">ApexCharts library not loaded</div>';
      return;
    }

    // Prepare chart data
    const chartSeries = data.map((point) => ({
      x: point.timestamp.getTime(), // Milliseconds since epoch
      y: point.value,
    }));

    // ✅ FIXED: ApexCharts options with IST timezone display
    const options = {
      series: [
        {
          name: this.currentField.replace(/([A-Z])/g, " $1").trim(),
          data: chartSeries,
        },
      ],
      chart: {
        type: "line",
        height: 400,
        background: "transparent",
        toolbar: {
          show: true,
          tools: {
            download: true,
            selection: true,
            zoom: true,
            zoomin: true,
            zoomout: true,
            pan: true,
            reset: true,
          },
        },
      },
      colors: ["#00E396"],
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "smooth",
        width: 3,
      },
      markers: {
        size: 4,
        hover: { size: 7 },
      },
      xaxis: {
        type: "datetime",
        labels: {
          // ✅ CRITICAL: Format timestamps in IST
          formatter: function (value, timestamp) {
            const date = new Date(value);
            return date.toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
          },
          style: {
            colors: "#333",
            fontSize: "12px",
          },
        },
      },
      yaxis: {
        labels: {
          formatter: (value) => {
            if (this.currentField === "machineRunning") {
              return value ? "Running" : "Stopped";
            }
            return value.toFixed(2);
          },
        },
      },
      tooltip: {
        theme: "dark",
        x: {
          // ✅ CRITICAL: Show IST time in tooltips
          formatter: function (value) {
            const date = new Date(value);
            return date.toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
          },
        },
        y: {
          formatter: (value) => {
            if (this.currentField === "machineRunning") {
              return value ? "Running" : "Stopped";
            }
            return value.toFixed(2);
          },
        },
      },
    };

    try {
      this.currentChart = new ApexCharts(chartContainer, options);
      this.currentChart.render().then(() => {
        console.log(`✅ Chart rendered with IST timezone display`);
      });
    } catch (error) {
      console.error(`❌ Chart rendering error:`, error);
    }
  }

  async updateStatisticsFromDatabase(startTime, endTime) {
    try {
      // Calculate statistics from the loaded data
      const response = await fetch(
        `/api/historical/${this.currentField}?start=${startTime}&end=${endTime}&limit=10000`
      );
      const data = await response.json();

      if (data.length === 0) {
        document.getElementById("avgValue").textContent = "--";
        document.getElementById("maxValue").textContent = "--";
        document.getElementById("minValue").textContent = "--";
        document.getElementById("dataPoints").textContent = "0";
        return;
      }

      const values = data.map((point) => point.value);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      const max = Math.max(...values);
      const min = Math.min(...values);

      document.getElementById("avgValue").textContent = avg.toFixed(2);
      document.getElementById("maxValue").textContent = max.toFixed(2);
      document.getElementById("minValue").textContent = min.toFixed(2);
      document.getElementById("dataPoints").textContent = data.length;
    } catch (error) {
      console.error("❌ Error loading statistics:", error);
    }
  }

  changeChartType() {
    const chartType = document.getElementById("chartType").value;
    // Re-render chart with new type
    this.loadChartData("1h"); // Reload current data
  }

  closeChart() {
    console.log(`❌ Closing chart modal`);
    const modal = document.getElementById("chartModal");
    if (modal) {
      modal.style.display = "none";
    }

    if (this.currentChart) {
      this.currentChart.destroy();
      this.currentChart = null;
    }
  }
}

// Global functions for buttons
function setTimeRange(range) {
  console.log(`⏰ setTimeRange called: ${range}`);

  // Update active button
  document
    .querySelectorAll(".filter-btn")
    .forEach((btn) => btn.classList.remove("active"));
  if (event && event.target) {
    event.target.classList.add("active");
  }

  // Load data
  if (window.industrialCharts) {
    window.industrialCharts.loadChartData(range);
  } else {
    console.error("❌ window.industrialCharts not found");
  }
}

function applyCustomRange() {
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;

  if (startTime && endTime) {
    document
      .querySelectorAll(".filter-btn")
      .forEach((btn) => btn.classList.remove("active"));

    if (window.industrialCharts) {
      window.industrialCharts.loadChartData("custom", startTime, endTime);
    }
  }
}

function changeChartType() {
  if (window.industrialCharts) {
    window.industrialCharts.changeChartType();
  }
}

function closeChart() {
  if (window.industrialCharts) {
    window.industrialCharts.closeChart();
  }
}

// Initialize the professional chart system
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 DOM loaded, initializing charts...");
  window.industrialCharts = new IndustrialChartSystem();
});
