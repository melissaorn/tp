// backend/server.js
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// --- Compteur de requêtes par minute ---
let requestCount = 0;
setInterval(() => {
  console.log(`📊 Requêtes reçues cette minute : ${requestCount}`);
  requestCount = 0;
}, 60000);

// Middleware pour compter chaque requête
app.use((req, res, next) => {
  requestCount++;
  next();
});

// --- Bouquets ---
let bouquets = [
  { id: 1, nom: "Bouquet de Tunis", descr: "Un dosage parfait de jasmins et de tulipes.", image: "/img/sol.jpg", prix: 1500, liked: false, likes: 0 },
  { id: 2, nom: "Bouquet d’Alger", descr: "Un mélange merveilleux de jasmins et de senteurs méditerranéennes.", image: "/img/colore.jpg", prix: 2000, liked: false, likes: 0 },
  { id: 3, nom: "Bouquet d’Oran", descr: "Des roses et des lys pour des couleurs éclatantes.", image: "/img/rouges.jpg", prix: 1800, liked: false, likes: 0 },
];

// --- Routes API ---
app.get("/api/bouquets", (req, res) => {
  res.json(bouquets);
});

app.post("/api/like", (req, res) => {
  const id = parseInt(req.query.id);
  const bouquet = bouquets.find(b => b.id === id);

  if (!bouquet) return res.status(404).json({ success: false, message: "Bouquet non trouvé" });

  bouquet.liked = !bouquet.liked;
  bouquet.likes += bouquet.liked ? 1 : -1;

  console.log(`💖 Bouquet ${id} (${bouquet.nom}) -> liked = ${bouquet.liked}, total likes = ${bouquet.likes}`);
  res.json({ success: true, liked: bouquet.liked, likes: bouquet.likes });
});

// --- Lancement du serveur ---
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Backend démarré sur http://localhost:${PORT}`));
