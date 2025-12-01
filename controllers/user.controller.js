const { User } = require("../models");

exports.findAll = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    console.error("Error in findAll users:", err);
    res.status(500).json({ error: err.message });
  }
};
