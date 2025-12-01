const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");

// GET /users
router.get("/", userController.findAll);
// GET /users/:id
router.get("/:id", userController.findById);

module.exports = router;
