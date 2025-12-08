const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
console.log(authController)

router.get("/me", authController.me);
router.get("/isAuthenticated", authController.isAuthenticated);
router.post("/whoIsAuthenticated", authController.whoIsAuthenticated);
// POST /auth/register
router.post("/register", authController.register);

// POST /auth/login
router.post("/login", authController.login);

// POST /auth/logout
router.post("/logout", authController.logout);
// GET /auth/me

module.exports = router;
