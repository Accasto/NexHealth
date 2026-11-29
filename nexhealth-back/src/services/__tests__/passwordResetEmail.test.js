const SMTP_USER_ANTERIOR = process.env.SMTP_USER;
const SMTP_PASS_ANTERIOR = process.env.SMTP_PASS;
process.env.SMTP_USER = "nexhealth-test@gmail.com";
process.env.SMTP_PASS = "app-password-test";

jest.mock("nodemailer", () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn().mockResolvedValue({ messageId: "test-message" }),
  })),
}));

const nodemailer = require("nodemailer");
const env = require("../../config/env");
const { sendPasswordResetEmail } = require("../passwordResetEmail");

afterAll(() => {
  if (SMTP_USER_ANTERIOR === undefined) delete process.env.SMTP_USER;
  else process.env.SMTP_USER = SMTP_USER_ANTERIOR;
  if (SMTP_PASS_ANTERIOR === undefined) delete process.env.SMTP_PASS;
  else process.env.SMTP_PASS = SMTP_PASS_ANTERIOR;
});

describe("sendPasswordResetEmail", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("envia o link usando o Gmail SMTP configurado", async () => {
    const link = "http://localhost:5173/redefinir-senha?token=token-de-teste";

    await sendPasswordResetEmail({ to: "pessoa@example.com", link });

    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: "nexhealth-test@gmail.com",
        pass: "app-password-test",
      },
    });

    const transporter = nodemailer.createTransport.mock.results[0].value;
    expect(transporter.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: `"NexHealth" <nexhealth-test@gmail.com>`,
        to: "pessoa@example.com",
        subject: "Redefinição de senha do NexHealth",
        text: expect.stringContaining(link),
      }),
    );
  });

  test("falha explicitamente sem credenciais SMTP", async () => {
    const smtpUser = env.smtpUser;
    const smtpPass = env.smtpPass;
    env.smtpUser = "";
    env.smtpPass = "";

    try {
      await expect(
        sendPasswordResetEmail({
          to: "pessoa@example.com",
          link: "http://localhost:5173/redefinir-senha?token=token",
        }),
      ).rejects.toThrow(/SMTP_USER e SMTP_PASS/);
      expect(nodemailer.createTransport).not.toHaveBeenCalled();
    } finally {
      env.smtpUser = smtpUser;
      env.smtpPass = smtpPass;
    }
  });
});
