const express = require("express");
const cors = require("cors");
const session = require("express-session");

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(
  session({
    secret: "super-secret-session-key",
    resave: false,
    saveUninitialized: false,
    cookie: {    maxAge: 1000 * 60 * 60, // 1h
 },
  })
);

app.use("/img", express.static("img"));

// Import de la connexion Sequelize
const db = require("./models");
const { sequelize } = db;

// Import des routes
const bouquetRoutes = require("./routes/bouquet.routes");
const fleurRoutes = require("./routes/fleur.routes");
const userRoutes = require("./routes/user.routes");
const authRoutes = require("./routes/auth.routes");
const backofficeRoutes = require("./routes/backoffice.routes");

// Utilisation des routes (routeurs)
app.use("/bouquets", bouquetRoutes);
app.use("/fleurs", fleurRoutes);
app.use("/users", userRoutes);
app.use("/auth", authRoutes);
app.use("/backoffice", backofficeRoutes);

// Démarrage serveur et synchronisation Sequelize
const PORT = 3001;

sequelize
  .sync({ force: false })
  .then(() => {
    console.log("📦 Base synchronisée.");
    app.listen(PORT, () => {
      console.log(`🚀 Backend lancé sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Erreur lors de la synchronisation :", err);
  });
