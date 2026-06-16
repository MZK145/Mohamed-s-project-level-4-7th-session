  const express = require("express");
const AppError = require("./utils/appError"); // Custom error class
const app = express();
const PORT = 3000;

// Mock Space Telemetry Asynchronous Promisified Engines
const verifyFuel = (id) =>
  new Promise((res) => setTimeout(() => res(id === "Falcon-X"), 500));
const checkWeather = () =>
  new Promise((res) => setTimeout(() => res(true), 500));

// ==========================================
// 1. THE LOG: Basic Logging Middleware
// ==========================================
app.use((req, res, next) => {
  console.log(`[LOG] ${req.method} request to ${req.url}`);
  next();
});

// ==========================================
// 2. THE ROUTE: Using next(err) + AppError
// ==========================================
app.get("/api/launch/:rocketId", async (req, res, next) => {
  const { rocketId } = req.params;

  try {
    const isFuelReady = await verifyFuel(rocketId);
    if (!isFuelReady) {
      return next(new AppError(`Rocket '${rocketId}' not found.`, 404));
    }

    const isWeatherReady = await checkWeather();

    res.status(200).json({
      status: "success",
      telemetry: { rocket: rocketId, status: "GO FOR LAUNCH" },
    });
  } catch (err) {
    next(err); // Forward unexpected errors
  }
});

// ==========================================
// 3. 404 Catch-All Route
// ==========================================
app.all("*", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// ==========================================
// 4. Global Error Middleware
// =================================