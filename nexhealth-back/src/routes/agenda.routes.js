const { Router } = require("express");
const { body, param } = require("express-validator");
const { validate } = require("../middleware/validate");
const { authGuard } = require("../middleware/auth");
const {
  listar,
  criar,
  atualizar,
  remover,
} = require("../controllers/agenda.controller");

const router = Router();

router.use(authGuard);

const STATUS_VALIDOS = ["agendado", "confirmado", "concluido", "cancelado"];

router.get("/", listar);

router.post(
  "/",
  [
    body("titulo").isString().trim().isLength({ min: 1, max: 150 }).withMessage("titulo deve ter entre 1 e 150 caracteres."),
    body("especialidade").optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
    body("data_hora").isISO8601().withMessage("data_hora deve ser uma data e hora válidas."),
    body("local").optional({ nullable: true }).trim().isLength({ max: 150 }),
    body("observacoes").optional({ nullable: true }).trim().isLength({ max: 1000 }),
    body("status").optional().isIn(STATUS_VALIDOS).withMessage(`status deve ser um de: ${STATUS_VALIDOS.join(", ")}.`),
  ],
  validate,
  criar,
);

router.patch(
  "/:id",
  [
    param("id").isInt().withMessage("id inválido."),
    body("titulo").optional().isString().trim().isLength({ min: 1, max: 150 }),
    body("especialidade").optional({ nullable: true }).isString().trim().isLength({ max: 100 }),
    body("data_hora").optional().isISO8601().withMessage("data_hora deve ser uma data e hora válidas."),
    body("local").optional({ nullable: true }).trim().isLength({ max: 150 }),
    body("observacoes").optional({ nullable: true }).trim().isLength({ max: 1000 }),
    body("status").optional().isIn(STATUS_VALIDOS).withMessage(`status deve ser um de: ${STATUS_VALIDOS.join(", ")}.`),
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
