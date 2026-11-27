const { Router } = require("express");
const { body, param } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const { limiterIA } = require("../middleware/rateLimiters");
const {
  listar,
  criar,
  estimar,
  atualizar,
  remover,
} = require("../controllers/alimentacao.controller");

const router = Router();

router.use(authGuard);

const REFEICOES_VALIDAS = ["Café da manhã", "Almoço", "Lanche", "Jantar", "Ceia"];

const validacoesCampos = [
  body("refeicao")
    .isIn(REFEICOES_VALIDAS)
    .withMessage(`refeicao deve ser uma de: ${REFEICOES_VALIDAS.join(", ")}.`),
  body("descricao")
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage("descricao deve ter entre 1 e 1000 caracteres."),
];

router.get("/", listar);

router.post(
  "/:id/estimativa",
  limiterIA,
  [param("id").isInt().withMessage("id inválido.")],
  validate,
  estimar,
);

router.post(
  "/",
  [
    body("data").isISO8601().withMessage("data deve estar no formato AAAA-MM-DD."),
    ...validacoesCampos,
  ],
  validate,
  criar,
);

router.patch(
  "/:id",
  [
    param("id").isInt().withMessage("id inválido."),
    body("data").optional().isISO8601().withMessage("data deve estar no formato AAAA-MM-DD."),
    body("refeicao").optional().isIn(REFEICOES_VALIDAS),
    body("descricao").optional().trim().isLength({ min: 1, max: 1000 }),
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
