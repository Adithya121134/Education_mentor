const nodemailer = require('nodemailer');

const createTransporter = () => {
  // If email env vars are set, use real SMTP
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: parseInt(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // Development fallback: log to console
  return null;
};

/**
 * Send an email. In development without SMTP config, logs to console.
 */
const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();

  if (!transporter) {
    // Console fallback for development
    console.log('\n📧 ============ EMAIL (DEV MODE) ============');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${html.replace(/<[^>]*>/g, '')}`);
    console.log('=============================================\n');
    return { messageId: 'dev-console-' + Date.now() };
  }

  const mailOptions = {
    from: process.env.EMAIL_FROM || `EduMentor AI <noreply@edumentor.ai>`,
    to,
    subject,
    html,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`✅ Email sent: ${info.messageId}`);
  return info;
};

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (email, name, resetUrl) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Reset Your Password</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f1117; color: #e2e8f0; margin: 0; padding: 20px; }
        .container { max-width: 500px; margin: 0 auto; background: linear-gradient(135deg, #1a1d2e 0%, #16213e 100%); border-radius: 16px; padding: 40px; border: 1px solid rgba(99,102,241,0.2); }
        .logo { text-align: center; margin-bottom: 32px; }
        .logo span { font-size: 24px; font-weight: 700; background: linear-gradient(135deg, #6366f1, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        h2 { color: #f1f5f9; font-size: 22px; margin-bottom: 12px; }
        p { color: #94a3b8; line-height: 1.6; }
        .btn { display: inline-block; margin: 24px 0; padding: 14px 32px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white !important; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 15px; }
        .note { font-size: 13px; color: #64748b; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 20px; margin-top: 20px; }
        .url { word-break: break-all; color: #6366f1; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="logo"><span>🎓 EduMentor AI</span></div>
        <h2>Reset Your Password</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>We received a request to reset your password. Click the button below to create a new password. This link will expire in <strong>10 minutes</strong>.</p>
        <a href="${resetUrl}" class="btn">Reset Password</a>
        <p>If the button doesn't work, copy and paste this link:</p>
        <p class="url">${resetUrl}</p>
        <div class="note">
          <p>If you didn't request a password reset, you can safely ignore this email. Your password will not change.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject: 'EduMentor AI — Reset Your Password', html });
};

module.exports = { sendEmail, sendPasswordResetEmail };
