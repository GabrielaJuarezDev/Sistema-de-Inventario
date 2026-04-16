require("dotenv").config();
const app = require("./app");
const { initDatabase } = require("./config/db");

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await initDatabase();
    console.log("Base de datos lista.");
  } catch (error) {
    console.error(
      "No se pudo inicializar MySQL:",
      error.code || "",
      error.message || error
    );
    console.error(
      "Revisa tu archivo .env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)."
    );
  }

  app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
  });
}

startServer();
