const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");

function loginView(req, res) {
  res.render("auth/login", {
    title: "Iniciar sesión",
    error: "",
    username: "",
  });
}

async function login(req, res) {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    const protectedAdminUser = process.env.AUTH_USER || "admin";

    const user = await userModel.getByUsername(username);
    const passwordOk = user
      ? await bcrypt.compare(password, user.password_hash)
      : false;

    if (!user || !passwordOk) {
      return res.status(401).render("auth/login", {
        title: "Iniciar sesión",
        error: "Usuario o contraseña incorrectos.",
        username,
      });
    }

    // Keep the protected administrator account always active.
    if (
      user.username === protectedAdminUser &&
      !Number(user.is_active)
    ) {
      await userModel.setStatus(user.id, true);
      user.is_active = 1;
    }

    if (!Number(user.is_active)) {
      return res.status(403).render("auth/login", {
        title: "Iniciar sesión",
        error: "Este usuario está inactivo. Solicita activación al administrador.",
        username,
      });
    }

    await userModel.setLoginState(user.id, true);

    req.session.user = {
      id: user.id,
      username: user.username,
      name: user.full_name,
    };

    return res.redirect("/");
  } catch (error) {
    return res.status(503).render("auth/login", {
      title: "Iniciar sesión",
      error: "No fue posible iniciar sesión. Revisa la conexión a la base de datos.",
      username: String(req.body.username || "").trim(),
    });
  }
}

async function logout(req, res) {
  const userId = req.session?.user?.id;
  const username = req.session?.user?.username;
  const protectedAdminUser = process.env.AUTH_USER || "admin";

  if (userId && username !== protectedAdminUser) {
    await userModel.setLoginState(userId, false);
  }
  req.session.destroy(() => {
    res.redirect("/login");
  });
}

module.exports = {
  loginView,
  login,
  logout,
};

