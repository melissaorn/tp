import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

let bouquets = [
  {
    id: 1,
    nom: "Bouquet de Tunis", 
    descr: "Un dosage parfait de jasmins et de tulipes.",
    image: "/img/sol.jpg",
    prix: 1500,
    liked: false,
  },
  {
    id: 2,
    nom: "Bouquet d’Alger",
    descr: "Un mélange merveilleux de jasmins et de senteurs méditerranéennes.",
    image: "/img/colore.jpg",
    prix: 2000,
    liked: false,
  },
  {
    id: 3,
    nom: "Bouquet d’Oran",
    descr: "Des roses et des lys pour des couleurs éclatantes.",
    image: "/img/rouges.jpg",
    prix: 1800,
    liked: false,
  },
];

// --- Route principale pour récupérer les bouquets ---
app.get("/api/bouquets", (req, res) => {
  res.json(bouquets);
});

// --- Nouvelle route pour gérer les likes ---
app.get("/like", (req, res) => {
  const id = parseInt(req.query.id);
  const bouquet = bouquets.find((b) => b.id === id);

  if (bouquet) {
    bouquet.liked = !bouquet.liked; // On inverse le like
    console.log(` Bouquet ${id} (${bouquet.nom}) -> liked = ${bouquet.liked}`);
    res.json({ success: true, liked: bouquet.liked });
  } else {
    res.status(404).json({ success: false, message: "Bouquet non trouvé" });
  }
});

// --- Démarrage du serveur ---
app.listen(5000, () => console.log("✅ Backend démarré sur http://localhost:5000"));



//--- qst 4 Le backend reçoit l’identifiant du bouquet à liker grâce au paramètre id passé dans 
// l’URL, par exemple /like?id=2, et le récupère avec req.query.id dans Express pour savoir quel
//  bouquet mettre à jour.

//----qst 5 Le problème rencontré est l’erreur CORS, car le frontend (port 3000) et le backend 
// (port 5000) sont sur des origines différentes.La solution consiste à activer le CORS
//  côté backend avec app.use(cors()) ou à configurer un proxy dans le fichier package.json 
// du frontend.