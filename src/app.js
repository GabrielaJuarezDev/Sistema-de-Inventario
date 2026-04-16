const express = require("express");
const path = require("path");
const methodOverride = require("method-override");
const session = require("express-session");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const productTypeRoutes = require("./routes/productTypeRoutes");
const userRoutes = require("./routes/userRoutes");
const { attachViewContext, requireAuth } = require("./middleware/authMiddleware");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "inventory-session-secret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(attachViewContext);

app.use("/", authRoutes);
app.use("/", requireAuth);
app.use("/", productRoutes);
app.use("/", productTypeRoutes);
app.use("/", userRoutes);

app.use((req, res) => {
  res.status(404).render("partials/notFound", {
    title: "Página no encontrada",
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send("Ocurrió un error interno en el servidor.");
});

module.exports = app;
