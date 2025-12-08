const { Bouquet, Fleur } = require("../models");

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

exports.addFlower = (req, res) => {
  if (!req.session.brouillon) {
    return res.status(400).json({ error: "Aucun brouillon en cours" });
  }

  req.session.brouillon.fleurs.push(req.body);

  res.json({ message: "Fleur ajoutée", draft: req.session.brouillon });
};

exports.finishBouquet = async (req, res) => {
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
        couleur: f.couleur || null,
        prix: f.prix || 0,
        bouquetId: bouquet.id,
      });
    }

    req.session.brouillon = null;

    const saved = await Bouquet.findByPk(bouquet.id, {
      include: [{ model: Fleur, as: "fleurs" }],
    });

    res.json({ message: "Bouquet créé", bouquet: saved });
  } catch (err) {
    console.error("finishBouquet error:", err);
    res.status(500).json({ error: err.message });
  }

};
// Récupérer le brouillon actuel
exports.getDraft = (req, res) => {
  const draft = req.session.brouillon || null;
  res.json({ draft });
};



