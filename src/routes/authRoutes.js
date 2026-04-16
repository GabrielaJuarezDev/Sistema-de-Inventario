const express = require("express");
const authController = require("../controllers/authController");
const { requireGuest } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/login", requireGuest, authController.loginView);
router.post("/login", requireGuest, authController.login);
router.post("/logout", authController.logout);

module.exports = router;

