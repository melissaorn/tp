const express = require("express");
const router = express.Router();
const bouquetController = require("../controllers/bouquet.controller");

// GET /bouquets - liste tous les bouquets
router.get("/", bouquetController.findAll);

// POST /bouquets/:id/like - like/unlike
router.post("/:id/like", bouquetController.like);

// Backoffice brouillon bouquet
router.post("/backoffice/bouquet/start", bouquetController.startDraft);
router.post("/backoffice/bouquet/add-flower", bouquetController.addFlowerToDraft);
router.post("/backoffice/bouquet/finish", bouquetController.finishDraft);

module.exports = router;
