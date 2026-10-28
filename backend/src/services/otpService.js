const nodemailer = require("nodemailer");

const sendEmailOtp = async (to, code) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[DEV] Email OTP for ${to}: ${code}`);
    return { dev: true };
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({
    from: `"HostelCloud" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Your HostelCloud verification code",
    html: `<div style="font-family:Arial;max-width:420px;margin:auto;padding:24px;border-radius:16px;background:#0F1F1C;color:#fff">
      <h2 style="margin:0 0 8px">HostelCloud</h2>
      <p style="color:#7DF9C1;margin:0 0 16px">Email verification</p>
      <p>Your one-time code is</p>
      <p style="font-size:34px;font-weight:bold;letter-spacing:8px;color:#7DF9C1;margin:8px 0">${code}</p>
      <p style="color:#9ca3af;font-size:12px">Valid for 10 minutes. Do not share this code with anyone.</p></div>`,
  });
  return { dev: false };
};

const sendSmsOtp = async (phone, code) => {
  if (!process.env.FAST2SMS_KEY) {
    console.log(`[DEV] SMS OTP for ${phone}: ${code}`);
    return { dev: true };
  }
  const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
    method: "POST",
    headers: { authorization: process.env.FAST2SMS_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ route: "otp", variables_values: code, numbers: phone }),
  });
  const data = await res.json();
  if (!data.return) throw new Error(Array.isArray(data.message) ? data.message.join(" ") : data.message || "SMS could not be sent");
  return { dev: false };
};

const sendResetEmail = async (to, code) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[DEV] Password reset code for ${to}: ${code}`);
    return { dev: true };
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({
    from: `"HostelCloud" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Reset your HostelCloud password",
    html: `<div style="font-family:Arial;max-width:420px;margin:auto;padding:24px;border-radius:16px;background:#0F1F1C;color:#fff">
      <h2 style="margin:0 0 8px">HostelCloud</h2>
      <p style="color:#7DF9C1;margin:0 0 16px">Password reset</p>
      <p>Use this code to set a new password</p>
      <p style="font-size:34px;font-weight:bold;letter-spacing:8px;color:#7DF9C1;margin:8px 0">${code}</p>
      <p style="color:#9ca3af;font-size:12px">Valid for 10 minutes. If you did not ask for this, ignore this email. Your password stays the same.</p></div>`,
  });
  return { dev: false };
};

module.exports = { sendEmailOtp, sendSmsOtp, sendResetEmail };

