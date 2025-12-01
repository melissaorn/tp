const express = require("express");
const router = express.Router();
const backofficeCtrl = require("../controllers/backoffice.controller");

// Démarrer un brouillon de bouquet
router.post("/bouquet/start", backofficeCtrl.startDraft);

// Ajouter une fleur au brouillon
router.post("/bouquet/add-flower", backofficeCtrl.addFlower);

// Finaliser le bouquet
router.post("/bouquet/finish", backofficeCtrl.finishBouquet);

module.exports = router;
