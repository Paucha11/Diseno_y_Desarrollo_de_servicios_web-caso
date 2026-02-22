require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./config/bd");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/User.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, message: "API funcionando" }));

app.use("/api/auth", authRoutes);
app.use("/api", userRoutes);

app.use((req, res) => {
  res.status(404).json({ ok: false, message: "Ruta no encontrada." });
});

const PORT = Number(process.env.PORT || 3000);

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(PORT, () => console.log(`API corriendo en http://localhost:${PORT}`));
  } catch (err) {
    console.error("Error al iniciar:", err.message);
    process.exit(1);
  }
})();
