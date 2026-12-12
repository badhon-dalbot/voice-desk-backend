
const db = require("../config/db");


const testDatabase = async (req, res) => {
    try {
        const result = await db.query(
            "SELECT NOW() AS current_time"
        );

        res.status(200).json({
            success: true,
            message: "PostgreSQL connected successfully!",
            database: "voicedesk_db",
            time: result.rows[0].current_time,
        });

    } catch (error) {
        console.error("Database test failed:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed",
        });
    }
};


const getRoles = async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM roles ORDER BY role_id"
        );

        res.status(200).json({
            success: true,
            data: result.rows,
        });

    } catch (error) {
        console.error("Fetching roles failed:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch roles",
        });
    }
};

module.exports = {
    testDatabase,
    getRoles,
};
