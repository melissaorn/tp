const express = require("express");
const router = express.Router();

const bouquetRoutes = require("./bouquet.routes");
const fleurRoutes = require("./fleur.routes");
const userRoutes = require("./user.routes");
const authRoutes = require("./auth.routes");

router.use("/bouquets", bouquetRoutes);
router.use("/fleurs", fleurRoutes);
router.use("/users", userRoutes);
router.use("/auth", authRoutes);

module.exports = router;
