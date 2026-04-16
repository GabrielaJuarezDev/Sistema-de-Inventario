const { validationResult } = require("express-validator");
const productModel = require("../models/productModel");
const userModel = require("../models/userModel");

function getFriendlyTypeError(error) {
  if (!error) return "Ocurrió un problema al procesar la categoría.";
  if (error.code === "ER_DUP_ENTRY" || error.code === "DUPLICATE_TYPE") {
    return "Ya existe una categoría con ese nombre.";
  }
  if (
    error.code === "ER_ROW_IS_REFERENCED_2" ||
    error.code === "ER_ROW_IS_REFERENCED" ||
    error.code === "TYPE_IN_USE"
  ) {
    return "No se puede eliminar la categoría porque tiene productos asignados.";
  }
  return "Ocurrió un problema al procesar la categoría.";
}

async function renderIndex(req, res, formData = {}, errors = []) {
  const search = req.query.search ? String(req.query.search).trim() : "";
  const success = req.query.success ? String(req.query.success) : "";
  const errorMessage = req.query.error ? String(req.query.error) : "";

  const [productTypes, productsTotal, usersTotal] = await Promise.all([
    productModel.getAllProductTypesBySearch(search),
    productModel.countProducts(),
    userModel.countUsers(),
  ]);
  res.render("types/index", {
    title: "Gestión de Categorías",
    productTypes,
    search,
    success,
    errorMessage,
    formData,
    errors,
    kpis: {
      products: productsTotal,
      categories: productTypes.length,
      users: usersTotal,
    },
  });
}

async function index(req, res) {
  await renderIndex(req, res);
}

async function store(req, res) {
  const errors = validationResult(req);
  const formData = { name: req.body.name };

  if (!errors.isEmpty()) {
    return renderIndex(req, res, formData, errors.array());
  }

  try {
    await productModel.createProductType({ name: String(formData.name).trim() });
    res.redirect("/types?success=Categor%C3%ADa%20registrada%20correctamente.");
  } catch (error) {
    return renderIndex(req, res, formData, [{ msg: getFriendlyTypeError(error) }]);
  }
}

async function edit(req, res) {
  const id = Number(req.params.id);
  const type = await productModel.getProductTypeById(id);
  if (!type) return res.status(404).send("Categoría no encontrada.");

  res.render("types/edit", {
    title: "Editar categoría",
    type,
    errors: [],
  });
}

async function update(req, res) {
  const id = Number(req.params.id);
  const errors = validationResult(req);
  const type = { id, name: req.body.name };

  if (!errors.isEmpty()) {
    return res.status(400).render("types/edit", {
      title: "Editar categoría",
      type,
      errors: errors.array(),
    });
  }

  try {
    await productModel.updateProductType(id, { name: String(type.name).trim() });
    res.redirect("/types?success=Categor%C3%ADa%20actualizada%20correctamente.");
  } catch (error) {
    return res.status(400).render("types/edit", {
      title: "Editar categoría",
      type,
      errors: [{ msg: getFriendlyTypeError(error) }],
    });
  }
}

async function destroy(req, res) {
  const id = Number(req.params.id);
  try {
    await productModel.deleteProductType(id);
    res.redirect("/types?success=Categor%C3%ADa%20eliminada%20correctamente.");
  } catch (error) {
    res.redirect(`/types?error=${encodeURIComponent(getFriendlyTypeError(error))}`);
  }
}

module.exports = {
  index,
  store,
  edit,
  update,
  destroy,
};

