const { Router } = require("express");
const { body, param } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const {
  listar,
  criar,
  atualizar,
  remover,
} = require("../controllers/emocional.controller");

const router = Router();

router.use(authGuard);

const validacoesCampos = [
  body("humor")
    .isInt({ min: 1, max: 5 })
    .withMessage("humor deve ser um número entre 1 e 5."),
  body("estresse")
    .optional({ nullable: true })
    .isInt({ min: 1, max: 5 })
    .withMessage("estresse deve ser um número entre 1 e 5."),
  body("nota")
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 500 })
    .withMessage("nota deve ter no máximo 500 caracteres."),
];

router.get("/", listar);

router.post(
  "/",
  [
    body("data")
      .isISO8601()
      .withMessage("data deve estar no formato AAAA-MM-DD."),
    ...validacoesCampos,
  ],
  validate,
  criar,
);

router.patch(
  "/:id",
  [
    param("id").isInt().withMessage("id inválido."),
    body("data")
      .optional()
      .isISO8601()
      .withMessage("data deve estar no formato AAAA-MM-DD."),
    body("humor")
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage("humor deve ser um número entre 1 e 5."),
    body("estresse")
      .optional({ nullable: true })
      .isInt({ min: 1, max: 5 })
      .withMessage("estresse deve ser um número entre 1 e 5."),
    body("nota")
      .optional({ nullable: true })
      .isString()
      .isLength({ max: 500 })
      .withMessage("nota deve ter no máximo 500 caracteres."),
  ],
  validate,
  atualizar,
);

router.delete(
  "/:id",
  [param("id").isInt().withMessage("id inválido.")],
  validate,
  remover,
);

module.exports = router;
