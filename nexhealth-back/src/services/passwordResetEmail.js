const nodemailer = require("nodemailer");
const env = require("../config/env");

async function sendPasswordResetEmail({ to, link }) {
  if (!env.smtpUser || !env.smtpPass) {
    throw new Error("SMTP_USER e SMTP_PASS precisam estar configurados para enviar e-mails.");
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });

  await transporter.sendMail({
    from: `"NexHealth" <${env.smtpUser}>`,
    to,
    subject: "Redefinição de senha do NexHealth",
    text: [
      "Recebemos um pedido para redefinir sua senha do NexHealth.",
      "",
      `Acesse este link para escolher uma nova senha: ${link}`,
      "",
      "O link expira em 30 minutos e só pode ser usado uma vez.",
      "Se você não solicitou a redefinição, ignore este e-mail.",
    ].join("\n"),
  });
}

module.exports = { sendPasswordResetEmail };
