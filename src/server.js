
require("dotenv").config();

const app = require("./app");
const { pool } = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Verify database connection before starting server
        await pool.query("SELECT 1");

        console.log("PostgreSQL database connected!");

        app.listen(PORT, () => {
            console.log(
                `VoiceDesk API running at http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();

// Graceful shutdown
const shutdown = async () => {
    console.log("Shutting down server...");
    await pool.end();
    process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
