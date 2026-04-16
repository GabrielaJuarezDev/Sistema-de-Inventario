const express = require("express");
const { body } = require("express-validator");
const productController = require("../controllers/productController");

const router = express.Router();

const productValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("El nombre del producto es obligatorio.")
    .isLength({ min: 2, max: 100 })
    .withMessage("El nombre debe tener entre 2 y 100 caracteres."),
  body("quantity")
    .notEmpty()
    .withMessage("La cantidad es obligatoria.")
    .isInt({ min: 0 })
    .withMessage("La cantidad debe ser un número entero mayor o igual a 0."),
  body("new_product_type_name")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("La nueva categoría debe tener entre 2 y 100 caracteres."),
  body("product_type_id").custom((value, { req }) => {
    const newTypeName = String(req.body.new_product_type_name || "").trim();
    if (newTypeName) return true;
    if (!value) {
      throw new Error(
        "Selecciona una categoría o escribe una nueva categoría."
      );
    }
    if (!/^\d+$/.test(String(value))) {
      throw new Error("La categoría seleccionada no es válida.");
    }
    return true;
  }),
];

router.get("/", productController.index);
router.post("/products", productValidationRules, productController.store);
router.get("/products/:id/edit", productController.edit);
router.put("/products/:id", productValidationRules, productController.update);
router.delete("/products/:id", productController.destroy);

module.exports = router;
