const express = require("express");
const { auth } = require("../middlewares/auth.middleware");
const User = require("../models/User");
const { ok, fail } = require("../utils/responses");

const router = express.Router();

router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "createdAt", "updatedAt"],
    });

    if (!user) return fail(res, 404, "Usuario no encontrado.");

    return ok(res, { user }, "Perfil obtenido correctamente.");
  } catch (err) {
    return fail(res, 500, "Error interno al consultar el perfil.");
  }
});

module.exports = router;
