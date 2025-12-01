const express = require("express");
const router = express.Router();
const fleurController = require("../controllers/fleur.controller");

// GET /fleurs
router.get("/", fleurController.findAll);

module.exports = router;
