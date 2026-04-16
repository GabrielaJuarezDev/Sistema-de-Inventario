const { validationResult } = require("express-validator");
const productModel = require("../models/productModel");
const userModel = require("../models/userModel");

function getFriendlyDbError(error) {
  if (!error) return "No fue posible conectar con la base de datos.";
  if (error.code === "ECONNREFUSED") {
    return "No se pudo conectar a MySQL. Verifica que el servicio esté encendido.";
  }
  if (error.code === "ER_BAD_DB_ERROR") {
    return "La base de datos no existe. Ejecuta el script database/schema.sql.";
  }
  if (error.code === "ER_ACCESS_DENIED_ERROR") {
    return "Usuario o contraseña de MySQL incorrectos en el archivo .env.";
  }
  return "Ocurrió un problema con la base de datos. Revisa tu configuración en .env.";
}

async function renderIndex(req, res, formData = {}, errors = []) {
  const search = req.query.search ? String(req.query.search).trim() : "";
  const success = req.query.success ? String(req.query.success) : "";
  try {
    const [products, productTypes, usersTotal] = await Promise.all([
      productModel.getAllProducts(search),
      productModel.getAllProductTypes(),
      userModel.countUsers(),
    ]);

    res.render("products/index", {
      title: "Gestión de Productos",
      products,
      productTypes,
      search,
      success,
      formData,
      errors,
      dbError: "",
      kpis: {
        products: products.length,
        categories: productTypes.length,
        users: usersTotal,
      },
    });
  } catch (error) {
    res.status(503).render("products/index", {
      title: "Gestión de Productos",
      products: [],
      productTypes: [],
      search,
      success: "",
      formData,
      errors,
      dbError: getFriendlyDbError(error),
      kpis: {
        products: 0,
        categories: 0,
        users: 0,
      },
    });
  }
}

async function index(req, res, next) {
  try {
    await renderIndex(req, res);
  } catch (error) {
    await renderIndex(
      req,
      res,
      {
        name: req.body.name,
        quantity: req.body.quantity,
        product_type_id: req.body.product_type_id,
        new_product_type_name: req.body.new_product_type_name,
      },
      [{ msg: getFriendlyDbError(error) }]
    );
  }
}

async function resolveProductTypeId(formData) {
  const newTypeName = String(formData.new_product_type_name || "").trim();
  if (!newTypeName) {
    return Number(formData.product_type_id);
  }

  try {
    return await productModel.createProductType({ name: newTypeName });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY" || error.code === "DUPLICATE_TYPE") {
      const types = await productModel.getAllProductTypes();
      const existing = types.find(
        (type) => String(type.name).toLowerCase() === newTypeName.toLowerCase()
      );
      if (existing) return Number(existing.id);
    }
    throw error;
  }
}

async function store(req, res, next) {
  try {
    const errors = validationResult(req);
    const formData = {
      name: req.body.name,
      quantity: req.body.quantity,
      product_type_id: req.body.product_type_id,
      new_product_type_name: req.body.new_product_type_name,
    };

    if (!errors.isEmpty()) {
      return renderIndex(req, res, formData, errors.array());
    }

    const productTypeId = await resolveProductTypeId(formData);

    await productModel.createProduct({
      name: formData.name.trim(),
      quantity: Number(formData.quantity),
      productTypeId,
    });

    res.redirect("/?success=Producto%20registrado%20correctamente.");
  } catch (error) {
    res.status(503).send(getFriendlyDbError(error));
  }
}

async function edit(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [product, productTypes] = await Promise.all([
      productModel.getProductById(id),
      productModel.getAllProductTypes(),
    ]);

    if (!product) {
      return res.status(404).send("Producto no encontrado.");
    }

    res.render("products/edit", {
      title: "Editar producto",
      product,
      productTypes,
      errors: [],
    });
  } catch (error) {
    res.status(503).send(getFriendlyDbError(error));
  }
}

async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const errors = validationResult(req);
    const product = {
      id,
      name: req.body.name,
      quantity: req.body.quantity,
      product_type_id: req.body.product_type_id,
      new_product_type_name: req.body.new_product_type_name,
    };

    if (!errors.isEmpty()) {
      const productTypes = await productModel.getAllProductTypes();
      return res.status(400).render("products/edit", {
        title: "Editar producto",
        product,
        productTypes,
        errors: errors.array(),
      });
    }

    const productTypeId = await resolveProductTypeId(product);

    await productModel.updateProduct(id, {
      name: String(product.name).trim(),
      quantity: Number(product.quantity),
      productTypeId,
    });

    res.redirect("/?success=Producto%20actualizado%20correctamente.");
  } catch (error) {
    res.status(503).send(getFriendlyDbError(error));
  }
}

async function destroy(req, res, next) {
  try {
    const id = Number(req.params.id);
    await productModel.deleteProduct(id);
    res.redirect("/?success=Producto%20eliminado%20correctamente.");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  index,
  store,
  edit,
  update,
  destroy,
};
