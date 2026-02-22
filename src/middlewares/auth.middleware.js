const jwt = require("jsonwebtoken");
const { fail } = require("../utils/responses");

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return fail(res, 401, "Token requerido. Usa Authorization: Bearer <token>.");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return fail(res, 403, "Token inválido o expirado.");
  }
}

module.exports = { auth };
