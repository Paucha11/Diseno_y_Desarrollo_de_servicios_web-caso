const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { created, ok, fail } = require("../utils/responses");

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return fail(res, 400, "Faltan campos: name, email y password son obligatorios.");
    }
    if (password.length < 8) {
      return fail(res, 400, "La contraseña debe tener mínimo 8 caracteres.");
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return fail(res, 409, "Ese correo ya está registrado.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    return created(
      res,
      { user: { id: user.id, name: user.name, email: user.email } },
      "Usuario registrado correctamente."
    );
  } catch (err) {
    return fail(res, 500, "Error interno al registrar el usuario.");
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return fail(res, 400, "Faltan campos: email y password son obligatorios.");
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return fail(res, 401, "Credenciales inválidas.");
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return fail(res, 401, "Credenciales inválidas.");
    }

    const token = signToken({ id: user.id, email: user.email });

    return ok(
      res,
      { token, user: { id: user.id, name: user.name, email: user.email } },
      "Inicio de sesión exitoso."
    );
  } catch (err) {
    return fail(res, 500, "Error interno al iniciar sesión.");
  }
}

module.exports = { register, login };
