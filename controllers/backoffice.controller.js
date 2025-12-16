const { Bouquet, Fleur } = require("../models");

// ===============================
// STOCKAGE DES BROUILLONS (EN MÉMOIRE)
// clé = userId
// ===============================
const drafts = {};

// ===============================
// VÉRIFIER AUTH JWT
// ===============================
const checkAuth = (req, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Non connecté" });
    return false;
  }
  return true;
};

// ===============================
// DÉMARRER UN BROUILLON
// ===============================
exports.startDraft = (req, res) => {
  if (!checkAuth(req, res)) return;

  const { nom, descr, image, nbFleurs } = req.body;

  drafts[req.user.id] = {
    nom,
    descr,
    image,
    nbFleurs: nbFleurs ? parseInt(nbFleurs) : 0,
    fleurs: [],
  };

  res.json({
    message: "Brouillon créé",
    draft: drafts[req.user.id],
  });
};

// ===============================
// AJOUTER UNE FLEUR AU BROUILLON
// ===============================
exports.addFlower = (req, res) => {
  if (!checkAuth(req, res)) return;

  const draft = drafts[req.user.id];
  if (!draft) {
    return res.status(400).json({ error: "Aucun brouillon en cours" });
  }

  draft.fleurs.push({
    nom: req.body.nom,
    couleur: req.body.couleur || null,
    prix: req.body.prix || 0,
  });

  res.json({
    message: "Fleur ajoutée",
    draft,
  });
};

// ===============================
// FINALISER LE BOUQUET
// ===============================
exports.finishBouquet = async (req, res) => {
  if (!checkAuth(req, res)) return;

  try {
    const draft = drafts[req.user.id];
    if (!draft) {
      return res.status(400).json({ error: "Aucun brouillon" });
    }

    // Création du bouquet avec PROPRIÉTAIRE
    const bouquet = await Bouquet.create({
      nom: draft.nom,
      descr: draft.descr,
      image: draft.image,
      nbFleurs: draft.nbFleurs || draft.fleurs.length,
      likes: 0,
      userId: req.user.id,
    });

    for (const f of draft.fleurs) {
      await Fleur.create({
        nom: f.nom,
        couleur: f.couleur,
        prix: f.prix,
        bouquetId: bouquet.id,
      });
    }

    // Nettoyage du brouillon
    delete drafts[req.user.id];

    const savedBouquet = await Bouquet.findByPk(bouquet.id, {
      include: [{ model: Fleur, as: "fleurs" }],
    });

    res.json({
      message: "Bouquet créé",
      bouquet: savedBouquet,
    });
  } catch (err) {
    console.error("Erreur finishBouquet:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// ===============================
// RÉCUPÉRER LE BROUILLON
// ===============================
exports.getDraft = (req, res) => {
  if (!checkAuth(req, res)) return;

  res.json({
    draft: drafts[req.user.id] || null,
  });
};
