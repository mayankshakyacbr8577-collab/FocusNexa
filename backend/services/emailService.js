import nodemailer from 'nodemailer';

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const isSmtpConfigured = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildResetEmail = (name, resetUrl) => {
  const safeName = escapeHtml(name || 'there');
  return {
    subject: 'Reset your FocusNexa password',
    html: `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:520px;margin:32px auto;background:#ffffff;border-radius:16px;padding:36px 32px;border:1px solid #e6e9f2;">
      <div style="font-size:22px;font-weight:700;color:#0f1420;letter-spacing:-0.02em;">
        <span style="color:#4f7cff;">Focus</span>Nexa
      </div>
      <h1 style="font-size:20px;color:#0f1420;margin:24px 0 8px;">Reset your password</h1>
      <p style="font-size:14px;color:#4b5568;line-height:1.6;margin:0 0 24px;">
        Hi ${safeName}, we received a request to reset the password for your FocusNexa account.
        Click the button below to choose a new password. This link expires in <strong>15 minutes</strong>.
      </p>
      <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#4f7cff,#6b93ff);color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:10px;">
        Reset Password
      </a>
      <p style="font-size:12px;color:#8a93a6;line-height:1.6;margin:24px 0 0;">
        If you didn't request this, you can safely ignore this email — your password won't change.
        The link can only be used once.
      </p>
      <p style="font-size:12px;color:#8a93a6;word-break:break-all;margin:16px 0 0;">
        Or paste this link in your browser:<br />${resetUrl}
      </p>
    </div>
  </body>
</html>`,
    text: `Hi ${name || 'there'},\n\nReset your FocusNexa password using this link (expires in 15 minutes):\n${resetUrl}\n\nIf you didn't request this, ignore this email.`,
  };
};

// Sends a password-reset email. In development without SMTP, logs the link instead of failing.
export const sendPasswordResetEmail = async ({ email, name, resetToken }) => {
  const resetUrl = `${CLIENT_URL}/reset-password/${resetToken}`;

  if (!transporter) {
    if (process.env.NODE_ENV !== 'production') {
      console.log('\n[FocusNexa] SMTP not configured — password reset link:');
      console.log(`  ${resetUrl}\n`);
    } else {
      console.error('[FocusNexa] SMTP is not configured; cannot send password reset email');
    }
    return { delivered: false };
  }

  const content = buildResetEmail(name, resetUrl);
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
  return { delivered: true };
};
