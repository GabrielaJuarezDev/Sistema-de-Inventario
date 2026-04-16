const express = require("express");
const { body } = require("express-validator");
const userController = require("../controllers/userController");

const router = express.Router();

const userValidationRules = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("El usuario es obligatorio.")
    .isLength({ min: 3, max: 60 })
    .withMessage("El usuario debe tener entre 3 y 60 caracteres."),
  body("full_name")
    .trim()
    .notEmpty()
    .withMessage("El nombre completo es obligatorio.")
    .isLength({ min: 3, max: 120 })
    .withMessage("El nombre completo debe tener entre 3 y 120 caracteres."),
  body("password")
    .optional({ values: "falsy" })
    .isLength({ min: 6, max: 64 })
    .withMessage("La contraseña debe tener entre 6 y 64 caracteres."),
];

const userCreateValidationRules = [
  ...userValidationRules,
  body("password")
    .trim()
    .notEmpty()
    .withMessage("La contraseña es obligatoria.")
    .isLength({ min: 6, max: 64 })
    .withMessage("La contraseña debe tener entre 6 y 64 caracteres."),
];

router.get("/users", userController.index);
router.post("/users", userCreateValidationRules, userController.store);
router.get("/users/:id/edit", userController.edit);
router.put("/users/:id", userValidationRules, userController.update);
router.put("/users/:id/status", userController.toggleStatus);
router.delete("/users/:id", userController.destroy);

module.exports = router;

