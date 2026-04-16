const express = require("express");
const { body } = require("express-validator");
const productTypeController = require("../controllers/productTypeController");

const router = express.Router();

const productTypeValidationRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("El nombre de la categoría es obligatorio.")
    .isLength({ min: 2, max: 100 })
    .withMessage("El nombre debe tener entre 2 y 100 caracteres."),
];

router.get("/types", productTypeController.index);
router.post("/types", productTypeValidationRules, productTypeController.store);
router.get("/types/:id/edit", productTypeController.edit);
router.put("/types/:id", productTypeValidationRules, productTypeController.update);
router.delete("/types/:id", productTypeController.destroy);

module.exports = router;

