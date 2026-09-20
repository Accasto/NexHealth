const { Router } = require("express");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const { limiterSensivel } = require("../middleware/rateLimiters");
const {
  registrar,
  login,
  me,
  refresh,
  logout,
  esqueciSenha,
  redefinirSenha,
} = require("../controllers/auth.controller");

const router = Router();

router.post(
  "/register",
  limiterSensivel,
  [
    body("name").isString().trim().notEmpty().withMessage("name é obrigatório."),
    body("email").isString().isEmail().withMessage("email inválido."),
    body("password")
      .isString()
      .isLength({ min: 6, max: 16 })
      .withMessage("password deve ter entre 6 e 16 caracteres."),
  ],
  validate,
  registrar,
);

router.post(
  "/login",
  limiterSensivel,
  [
    body("email").isString().isEmail().withMessage("email inválido."),
    body("password").isString().notEmpty().withMessage("password é obrigatório."),
  ],
  validate,
  login,
);

router.post(
  "/esqueci-senha",
  limiterSensivel,
  [body("email").isString().isEmail().withMessage("email inválido.")],
  validate,
  esqueciSenha,
);

router.post(
  "/redefinir-senha",
  limiterSensivel,
  [
    body("token").isString().notEmpty().withMessage("token é obrigatório."),
    body("novaSenha")
      .isString()
      .isLength({ min: 6, max: 16 })
      .withMessage("novaSenha deve ter entre 6 e 16 caracteres."),
  ],
  validate,
  redefinirSenha,
);

router.get("/me", authGuard, me);

router.post(
  "/refresh",
  limiterSensivel,
  [body("refreshToken").isString().notEmpty().withMessage("refreshToken é obrigatório.")],
  validate,
  refresh,
);

router.post("/logout", authGuard, logout);

module.exports = router;
