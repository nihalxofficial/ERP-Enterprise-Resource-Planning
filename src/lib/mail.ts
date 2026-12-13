import nodemailer from "nodemailer";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.SMTP_FROM?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS ?? "";
  const port = Number(process.env.SMTP_PORT ?? 587) || 587;
  const secure =
    String(process.env.SMTP_SECURE ?? "").toLowerCase() === "true" ||
    port === 465;

  if (!host || !from) {
    throw new Error(
      "SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM.",
    );
  }

  return {
    transporter: nodemailer.createTransport({
      host,
      port,
      secure,
      ...(user ? { auth: { user, pass } } : {}),
    }),
    from,
  };
}

interface PasswordResetEmailInput {
  to: string;
  url: string;
  appName: string;
  slogan?: string;
  phone?: string;
  email?: string;
  address?: string;
  copyright?: string;
}

const FALLBACK_BRAND = "Commerce ERP";

export async function sendPasswordResetEmail({
  to,
  url,
  appName,
  slogan,
  phone,
  email,
  address,
  copyright,
}: PasswordResetEmailInput) {
  const { transporter, from } = getTransport();
  const brand = appName?.trim() || FALLBACK_BRAND;
  const tagline = slogan?.trim() || "Operations Suite";
  const safeBrand = escapeHtml(brand);
  const safeTagline = escapeHtml(tagline);
  const safeUrl = escapeHtml(url);
  const safePhone = escapeHtml(phone?.trim() || "");
  const safeEmail = escapeHtml(email?.trim() || "");
  const safeAddress = escapeHtml(address?.trim() || "");
  const safeCopyright = escapeHtml(copyright?.trim() || `© ${brand}`);
  const year = new Date().getFullYear();

  const contactBits = [safePhone, safeEmail].filter(Boolean).join(" · ");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Reset your ${safeBrand} password</title>
  </head>
  <body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Reset your ${safeBrand} password. This link expires in 60 minutes.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px -36px rgba(15,23,42,0.45);">
            <tr>
              <td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#38bdf8 100%);padding:28px 32px;color:#ffffff;">
                <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;font-weight:700;opacity:0.85;">${safeTagline}</div>
                <div style="margin-top:8px;font-size:22px;line-height:1.2;font-weight:800;letter-spacing:-0.02em;">${safeBrand}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <div style="display:inline-block;border-radius:999px;background:#eef2ff;color:#4338ca;font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;padding:6px 12px;">Password reset</div>
                <h1 style="margin:16px 0 8px;font-size:24px;line-height:1.25;letter-spacing:-0.03em;color:#0f172a;">Reset your password</h1>
                <p style="margin:0 0 18px;font-size:14px;line-height:1.7;color:#475569;">
                  We received a request to reset the password for your ${safeBrand} account.
                  Click the button below to choose a new password. This link expires in <strong>60 minutes</strong>.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
                  <tr>
                    <td style="border-radius:12px;background:#4f46e5;box-shadow:0 18px 34px -22px rgba(79,70,229,0.9);">
                      <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">Reset password</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#64748b;">
                  If the button does not work, copy and paste this link into your browser:
                </p>
                <p style="margin:0 0 22px;font-size:11px;line-height:1.6;color:#4f46e5;word-break:break-all;">${safeUrl}</p>
                <div style="border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc;padding:14px 16px;">
                  <p style="margin:0;font-size:12px;line-height:1.65;color:#475569;">
                    <strong style="color:#0f172a;">Didn&apos;t request this?</strong>
                    You can safely ignore this email. Your password will not change until a new one is set from the link above.
                  </p>
                </div>
              </td>
            </tr>
            <tr>
              <td style="border-top:1px solid #e2e8f0;padding:20px 32px;background:#fbfdff;">
                <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#334155;">${safeBrand}</p>
                ${safeAddress ? `<p style="margin:0 0 4px;font-size:10px;line-height:1.6;color:#94a3b8;">${safeAddress}</p>` : ""}
                ${contactBits ? `<p style="margin:0 0 4px;font-size:10px;color:#94a3b8;">${contactBits}</p>` : ""}
                <p style="margin:0;font-size:10px;color:#94a3b8;">${safeCopyright || `© ${year} ${safeBrand}`}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `Reset your ${brand} password`,
    "",
    "We received a request to reset the password for your account.",
    "Open this link to choose a new password (expires in 60 minutes):",
    url,
    "",
    "Didn't request this? Ignore this email; your password will not change.",
    "",
    `${copyright || `© ${brand}`}${address ? ` · ${address}` : ""}${contactBits ? ` · ${contactBits}` : ""}`,
  ].join("\n");

  await transporter.sendMail({
    from,
    to,
    subject: `Reset your ${brand} password`,
    html,
    text,
  });
}
