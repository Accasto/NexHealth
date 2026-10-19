const rateLimit = require("express-rate-limit");
const limiterSensivel = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." },
});

const limiterIA = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Muitas mensagens pro assistente. Aguarde alguns minutos e tente novamente." },
});

module.exports = { limiterSensivel, limiterIA };
