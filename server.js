const express = require("express");
const cors = require("cors");
const session = require("express-session");
const { sequelize, User, Bouquet, Fleur } = require("./models/index");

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
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

app.use("/img", express.static("img"));


// ===========================
// BOUQUETS
// ===========================
app.get("/bouquets", async (req, res) => {
  try {
    const bouquets = await Bouquet.findAll({
      include: [{ model: Fleur, as: "fleurs" }],
      order: [["id", "ASC"]],
    });
    res.json(bouquets);
  } catch (err) {
    console.error("GET /bouquets", err);
    res.status(500).json({ error: err.message });
  }
});


// LIKE
app.post("/bouquets/:id/like", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    const userId = req.session.user.id;
    const bouquetId = parseInt(req.params.id);

    const bouquet = await Bouquet.findByPk(bouquetId);
    if (!bouquet) return res.status(404).json({ error: "Bouquet non trouvé" });

    const alreadyLiked = await bouquet.hasUser(userId);
    if (alreadyLiked) {
      return res.status(400).json({ error: "Déjà liké" });
    }

    await bouquet.addUser(userId);

    bouquet.likes = (bouquet.likes || 0) + 1;
    await bouquet.save();

    const updated = await Bouquet.findByPk(bouquetId, {
      include: [{ model: Fleur, as: "fleurs" }],
    });

    res.json(updated);
  } catch (err) {
    console.error("POST /bouquets/:id/like", err);
    res.status(500).json({ error: err.message });
  }
});


// ===========================
// FLEURS
// ===========================
app.get("/fleurs", async (req, res) => {
  try {
    const fleurs = await Fleur.findAll({
      include: [{ model: Bouquet, as: "bouquet" }],
      order: [["id", "ASC"]],
    });
    res.json(fleurs);
  } catch (err) {
    console.error("GET /fleurs", err);
    res.status(500).json({ error: err.message });
  }
});


// ===========================
// USERS
// ===========================
app.get("/users", async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    console.error("GET /users", err);
    res.status(500).json({ error: err.message });
  }
});


// ===========================
// AUTH
// ===========================
app.post("/auth/register", async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;

    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: "Champs manquants" });
    }

    const user = await User.create({
      username,
      email,
      password,
      fullName,
    });

    res.json({ message: "Utilisateur créé", user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});


app.post("/auth/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ where: { username, password } });

  if (!user) {
    return res.status(401).json({ error: "Identifiants invalides" });
  }

  req.session.user = {
    id: user.id,
    username: user.username,
  };

  res.json({
    message: "Connecté",
    user: req.session.user,
  });
});

app.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Déconnecté" });
  });
});


// ===========================
// BACKOFFICE : BROUILLON
// ===========================

// 1️⃣ Start
app.post("/backoffice/bouquet/start", (req, res) => {
  const { nom, descr, image, nbFleurs } = req.body;

  req.session.brouillon = {
    nom,
    descr,
    image,
    nbFleurs: nbFleurs ? parseInt(nbFleurs) : 0,
    fleurs: [],
  };

  res.json({ message: "Brouillon créé", draft: req.session.brouillon });
});

// 2️⃣ Add flower
app.post("/backoffice/bouquet/add-flower", (req, res) => {
  if (!req.session.brouillon) {
    return res.status(400).json({ error: "Aucun brouillon en cours" });
  }

  req.session.brouillon.fleurs.push(req.body);

  res.json({ message: "Fleur ajoutée", draft: req.session.brouillon });
});

// 3️⃣ Finish
app.post("/backoffice/bouquet/finish", async (req, res) => {
  try {
    const draft = req.session.brouillon;
    if (!draft) return res.status(400).json({ error: "Aucun brouillon" });

    const bouquet = await Bouquet.create({
      nom: draft.nom,
      descr: draft.descr,
      image: draft.image,
      nbFleurs: draft.nbFleurs || draft.fleurs.length,
      likes: 0,
    });

    for (const f of draft.fleurs) {
      await Fleur.create({
        nom: f.nom,
        couleur: f.couleur,
        prix: f.prix,
        bouquetId: bouquet.id,
      });
    }

    req.session.brouillon = null;

    const saved = await Bouquet.findByPk(bouquet.id, {
      include: [{ model: Fleur, as: "fleurs" }],
    });

    res.json({ message: "Bouquet créé", bouquet: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ===========================
// START SERVER
// ===========================
const PORT = 3001;
(async () => {
  try {
    await sequelize.sync({ force: false });
    console.log("📦 Base synchronisée.");
    app.listen(PORT, () => {
      console.log(`🚀 Backend lancé sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Startup error:", err);
    process.exit(1);
  }
})();
