const nodemailer = require("nodemailer");

const createMailer = () => {
  if (!process.env.BREVO_API_KEY) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return {
    sendMail: async ({ to, subject, html }) => {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: { name: "HostelCloud", email: process.env.EMAIL_USER },
          to: [{ email: to }],
          subject,
          htmlContent: html,
        }),
      });
      if (!res.ok) throw new Error("Email could not be sent: " + (await res.text()));
    },
  };
};

module.exports = createMailer;
