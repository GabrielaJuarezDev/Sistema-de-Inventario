const { validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const productModel = require("../models/productModel");

function getFriendlyUserError(error) {
  if (!error) return "No se pudo procesar el usuario.";
  if (error.code === "ER_DUP_ENTRY") {
    return "El usuario ya existe, elige otro nombre de usuario.";
  }
  return "No se pudo procesar el usuario.";
}

async function renderIndex(req, res, formData = {}, errors = []) {
  const protectedAdminUser = process.env.AUTH_USER || "admin";
  const search = req.query.search ? String(req.query.search).trim() : "";
  const success = req.query.success ? String(req.query.success) : "";
  const errorMessage = req.query.error ? String(req.query.error) : "";
  const [users, productsTotal, categoriesTotal] = await Promise.all([
    userModel.getAll(search),
    productModel.countProducts(),
    productModel.countProductTypes(),
  ]);

  res.render("users/index", {
    title: "Usuarios",
    users,
    search,
    success,
    errorMessage,
    formData,
    errors,
    currentUserId: req.session?.user?.id,
    protectedAdminUser,
    kpis: {
      products: productsTotal,
      categories: categoriesTotal,
      users: users.length,
    },
  });
}

async function index(req, res) {
  await renderIndex(req, res);
}

async function store(req, res) {
  const errors = validationResult(req);
  const formData = {
    username: req.body.username,
    full_name: req.body.full_name,
  };

  if (!errors.isEmpty()) {
    return renderIndex(req, res, formData, errors.array());
  }

  try {
    const passwordHash = await bcrypt.hash(String(req.body.password), 10);
    await userModel.create({
      username: String(req.body.username).trim(),
      fullName: String(req.body.full_name).trim(),
      passwordHash,
    });
    return res.redirect("/users?success=Usuario%20registrado%20correctamente.");
  } catch (error) {
    return renderIndex(req, res, formData, [{ msg: getFriendlyUserError(error) }]);
  }
}

async function edit(req, res) {
  const id = Number(req.params.id);
  const user = await userModel.getById(id);
  if (!user) return res.status(404).send("Usuario no encontrado.");

  return res.render("users/edit", {
    title: "Editar usuario",
    user,
    errors: [],
  });
}

async function update(req, res) {
  const id = Number(req.params.id);
  const errors = validationResult(req);
  const user = {
    id,
    username: req.body.username,
    full_name: req.body.full_name,
  };

  if (!errors.isEmpty()) {
    return res.status(400).render("users/edit", {
      title: "Editar usuario",
      user,
      errors: errors.array(),
    });
  }

  try {
    const password = String(req.body.password || "").trim();
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    await userModel.update(id, {
      username: String(req.body.username).trim(),
      fullName: String(req.body.full_name).trim(),
      passwordHash,
    });

    return res.redirect("/users?success=Usuario%20actualizado%20correctamente.");
  } catch (error) {
    return res.status(400).render("users/edit", {
      title: "Editar usuario",
      user,
      errors: [{ msg: getFriendlyUserError(error) }],
    });
  }
}

async function destroy(req, res) {
  const id = Number(req.params.id);
  const currentUserId = req.session?.user?.id;
  const protectedAdminUser = process.env.AUTH_USER || "admin";

  if (id === currentUserId) {
    return res.redirect(
      "/users?error=No%20puedes%20eliminar%20tu%20propio%20usuario%20activo."
    );
  }

  try {
    const user = await userModel.getById(id);
    if (user && user.username === protectedAdminUser) {
      return res.redirect(
        "/users?error=No%20puedes%20eliminar%20al%20usuario%20administrador%20principal."
      );
    }
    if (user && Number(user.is_active)) {
      return res.redirect(
        "/users?error=No%20puedes%20eliminar%20un%20usuario%20activo.%20Primero%20desact%C3%ADvalo."
      );
    }
    await userModel.remove(id);
    return res.redirect("/users?success=Usuario%20eliminado%20correctamente.");
  } catch (error) {
    return res.redirect(
      `/users?error=${encodeURIComponent(getFriendlyUserError(error))}`
    );
  }
}

async function toggleStatus(req, res) {
  const id = Number(req.params.id);
  const currentUserId = req.session?.user?.id;
  const protectedAdminUser = process.env.AUTH_USER || "admin";
  const isActive = String(req.body.is_active || "") === "1";

  const user = await userModel.getById(id);
  if (user && user.username === protectedAdminUser && !isActive) {
    return res.redirect(
      "/users?error=El%20usuario%20administrador%20principal%20siempre%20debe%20estar%20activo."
    );
  }

  if (id === currentUserId && !isActive) {
    return res.redirect(
      "/users?error=No%20puedes%20desactivarte%20mientras%20tu%20sesi%C3%B3n%20est%C3%A1%20activa."
    );
  }

  try {
    await userModel.setStatus(id, isActive);
    return res.redirect(
      `/users?success=${encodeURIComponent(
        `Usuario ${isActive ? "activado" : "desactivado"} correctamente.`
      )}`
    );
  } catch (error) {
    return res.redirect(
      `/users?error=${encodeURIComponent(getFriendlyUserError(error))}`
    );
  }
}

module.exports = {
  index,
  store,
  edit,
  update,
  destroy,
  toggleStatus,
};

