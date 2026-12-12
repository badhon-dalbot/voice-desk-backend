
const express = require("express");

const router = express.Router();

const {
    testDatabase,
    getRoles,
} = require("../controllers/test.controller");

router.get("/db", testDatabase);

router.get("/roles", getRoles);

module.exports = router;
