
const express = require("express");
const cors = require("cors");

const testRoutes = require("./routes/test.route");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/test", testRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to VoiceDesk BD API",
        status: "Running",
    });
});

// Not found
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

module.exports = app;
