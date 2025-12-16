const express = require("express");
const router = express.Router();
const bouquetController = require("../controllers/bouquet.controller");

// GET /bouquets
router.get("/", bouquetController.findAll);
router.get("/:id/likers", bouquetController.getLikers);

// POST /bouquets/:id/like
router.post("/:id/like", bouquetController.like);

// Backoffice brouillon bouquet

router.post("/backoffice/bouquet/finish", bouquetController.finishDraft);
router.get("/mine", bouquetController.findMine);
router.get("/:id", bouquetController.findById);
router.put("/:id", bouquetController.updateBouquet);
router.delete("/:id", bouquetController.deleteBouquet);

module.exports = router;
