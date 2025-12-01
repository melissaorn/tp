
const { Bouquet, Fleur } = require("../models");

exports.findAll = async (req, res) => {
  try {
    const bouquets = await Bouquet.findAll({
      include: [{ model: Fleur, as: "fleurs" }],
      order: [["id", "ASC"]],
    });
    res.json(bouquets);
  } catch (err) {
    console.error("Error in findAll bouquets:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.like = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    const userId = req.session.user.id;
    const bouquetId = parseInt(req.params.id);

    const bouquet = await Bouquet.findByPk(bouquetId);
    if (!bouquet) return res.status(404).json({ error: "Bouquet non trouvé" });

    // Si tu as une relation bouquet.hasUser, sinon à adapter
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
    console.error("Error in like bouquet:", err);
    res.status(500).json({ error: err.message });
  }
};

// Backoffice brouillon
exports.startDraft = (req, res) => {
  const { nom, descr, image, nbFleurs } = req.body;

  req.session.brouillon = {
    nom,
    descr,
    image,
    nbFleurs: nbFleurs ? parseInt(nbFleurs) : 0,
    fleurs: [],
  };

  res.json({ message: "Brouillon créé", draft: req.session.brouillon });
};

exports.addFlowerToDraft = (req, res) => {
  if (!req.session.brouillon) {
    return res.status(400).json({ error: "Aucun brouillon en cours" });
  }

  req.session.brouillon.fleurs.push(req.body);

  res.json({ message: "Fleur ajoutée", draft: req.session.brouillon });
};

exports.finishDraft = async (req, res) => {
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
    console.error("Error in finishDraft:", err);
    res.status(500).json({ error: err.message });
  }
};
