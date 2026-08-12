const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const { registrar, login, me } = require("../controllers/auth.controller");

const router = Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("name é obrigatório."),
    body("email").isEmail().withMessage("email inválido."),
    body("password")
      .isLength({ min: 6 })
      .withMessage("password deve ter pelo menos 6 caracteres."),
  ],
  validate,
  registrar,
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("email inválido."),
    body("password").notEmpty().withMessage("password é obrigatório."),
  ],
  validate,
  login,
);

router.get("/me", authGuard, me);

module.exports = router;
