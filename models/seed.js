import { sequelize, User, Bouquet, Fleur } from "./index.js";

export async function seedDatabase() {
  try {
    console.log("🔄 Reset DB...");
    await sequelize.sync({ force: true });

    console.log("🌱 Insertion des données...");

    // --- Bouquets ---
    const b1 = await Bouquet.create({
      nom: "Bouquet de Tunis",
      descr: "Jasmins et tulipes",
      image: "/img/colore.jpg",
      likes: 0, // <<<<<<<<<< OBLIGATOIRE
    });

    const b2 = await Bouquet.create({
      nom: "Bouquet Rouge",
      descr: "Roses rouges",
      image: "/img/rouges.jpg",
      likes: 0, // <<<<<<<<<< OBLIGATOIRE
    });

    // --- Fleurs ---
    await Fleur.bulkCreate([
      { nom: "Jasmin", bouquetId: b1.id },
      { nom: "Tulipe", bouquetId: b1.id },
      { nom: "Rose Rouge", bouquetId: b2.id },
    ]);

    // --- Utilisateur ---
    await User.create({ username: "melissa" });

    console.log("👍 Seed terminé !");
  } catch (err) {
    console.error("❌ ERREUR SEED :", err);
  }
}
