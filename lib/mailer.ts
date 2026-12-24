import nodemailer from 'nodemailer';

// SMTP transport built from environment variables. Returns null when the
// mail server isn't configured yet, so callers can degrade gracefully (the
// payment/lead flow still works; only the confirmation email is skipped).
//
// Required env (set in Vercel):
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM
// Optional:
//   SMTP_SECURE ("true" for port 465), MAIL_REPLY_TO
function getTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
}

export function mailerConfigured(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

type LeadInfo = { name: string; email: string; phone?: string; branch?: string; amount?: number };

// Confirmation email after a successful 1:1 Mentorship payment. Best-effort:
// never throws — a mail failure must not fail the payment verification.
export async function sendMentorshipConfirmation(lead: LeadInfo): Promise<boolean> {
  try {
    const transport = getTransport();
    if (!transport) return false;
    const from = process.env.MAIL_FROM || process.env.SMTP_USER!;
    const amountLine = lead.amount ? `<p style="margin:0 0 8px"><strong>Amount paid:</strong> ₹${lead.amount.toLocaleString('en-IN')}</p>` : '';
    await transport.sendMail({
      from,
      to: lead.email,
      replyTo: process.env.MAIL_REPLY_TO || undefined,
      subject: 'Your 1:1 Mentorship with GAME Academy is confirmed 🎉',
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
          <div style="background:#075d63;padding:24px;border-radius:14px 14px 0 0">
            <h1 style="color:#f2c537;margin:0;font-size:20px">GAME Academy</h1>
            <p style="color:#d9efec;margin:6px 0 0;font-size:13px">The Winner's Choice</p>
          </div>
          <div style="border:1px solid #e2e8f0;border-top:0;padding:24px;border-radius:0 0 14px 14px">
            <h2 style="margin:0 0 12px;font-size:18px">Hi ${lead.name || 'there'}, your 1:1 Mentorship is confirmed!</h2>
            <p style="margin:0 0 12px;line-height:1.6;color:#475569">
              Thank you for booking a 1:1 Mentorship session with <strong>Gaurav Babu Sir</strong>.
              We have received your payment and our team will reach out to you shortly on your
              registered phone/email to schedule your session.
            </p>
            ${amountLine}
            ${lead.phone ? `<p style="margin:0 0 8px"><strong>Phone:</strong> ${lead.phone}</p>` : ''}
            ${lead.branch ? `<p style="margin:0 0 8px"><strong>Exam / Branch:</strong> ${lead.branch}</p>` : ''}
            <p style="margin:16px 0 0;line-height:1.6;color:#475569">
              If you have any questions, just reply to this email.<br/>— Team GAME Academy
            </p>
          </div>
        </div>`,
    });
    return true;
  } catch (e) {
    console.error('Mentorship confirmation email failed:', e);
    return false;
  }
}

const brandHeader = `
  <div style="background:#075d63;padding:24px;border-radius:14px 14px 0 0">
    <h1 style="color:#f2c537;margin:0;font-size:20px">GAME Academy</h1>
    <p style="color:#d9efec;margin:6px 0 0;font-size:13px">The Winner's Choice</p>
  </div>`;

type PdfPurchase = {
  pdfTitle: string;
  amount: number;
  paymentId?: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
};

// Receipt to the student after a successful PDF purchase. Best-effort.
export async function sendPdfReceiptToStudent(p: PdfPurchase): Promise<boolean> {
  try {
    const transport = getTransport();
    if (!transport || !p.studentEmail) return false;
    const from = process.env.MAIL_FROM || process.env.SMTP_USER!;
    const portalUrl = process.env.NEXT_PUBLIC_STUDENT_PORTAL_URL || 'https://student.gameacademy.in';
    const downloadsUrl = `${portalUrl}/paid-pdfs`;
    await transport.sendMail({
      from,
      to: p.studentEmail,
      replyTo: process.env.MAIL_REPLY_TO || undefined,
      subject: `🎉 Congratulations! You've unlocked ${p.pdfTitle}`,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
          ${brandHeader}
          <div style="border:1px solid #e2e8f0;border-top:0;padding:28px 24px;border-radius:0 0 14px 14px;background:#ffffff">
            <div style="text-align:center">
              <div style="font-size:40px;line-height:1;margin:0 0 8px">🎉</div>
              <h2 style="margin:0 0 6px;font-size:22px;color:#075d63">Congratulations${p.studentName ? `, ${p.studentName}` : ''}!</h2>
              <p style="margin:0 0 20px;line-height:1.6;color:#475569;font-size:15px">
                Your purchase is confirmed and your resource is ready. Happy learning! 🚀
              </p>
            </div>

            <div style="background:#f5fbfa;border:1px solid #d9efec;border-radius:14px;padding:18px 20px;margin:0 0 20px">
              <p style="margin:0 0 4px;font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#64748b;font-weight:bold">You've unlocked</p>
              <p style="margin:0 0 12px;font-size:17px;font-weight:800;color:#0f172a">${p.pdfTitle}</p>
              <p style="margin:0;font-size:13px;color:#059669;font-weight:bold">✓ Lifetime access &nbsp;·&nbsp; ✓ Available in My Downloads</p>
            </div>

            <div style="text-align:center;margin:0 0 20px">
              <a href="${downloadsUrl}" style="display:inline-block;background:#f2c537;color:#0f172a;text-decoration:none;font-weight:800;font-size:15px;padding:14px 32px;border-radius:999px">📂 Open My Downloads</a>
            </div>

            <table style="width:100%;border-collapse:collapse;margin:0 0 4px;font-size:13px">
              <tr><td style="padding:6px 0;color:#94a3b8">Amount paid</td><td style="padding:6px 0;text-align:right;font-weight:bold;color:#475569">₹${Number(p.amount).toLocaleString('en-IN')}</td></tr>
              ${p.paymentId ? `<tr><td style="padding:6px 0;color:#94a3b8;border-top:1px solid #eef2f0">Payment ID</td><td style="padding:6px 0;text-align:right;color:#94a3b8;border-top:1px solid #eef2f0">${p.paymentId}</td></tr>` : ''}
            </table>

            <p style="margin:16px 0 0;line-height:1.6;color:#475569;font-size:13px">
              Can't see your file? Sign in to the student portal and open <strong>My Downloads</strong>.<br/>
              Any issue? Just reply to this email — we're here to help.<br/><br/>
              — Team GAME Academy
            </p>
          </div>
        </div>`,
    });
    return true;
  } catch (e) {
    console.error('PDF receipt email failed:', e);
    return false;
  }
}

// "New sale" alert to the GAME team (admin-configured notification email).
export async function sendPdfSaleToTeam(to: string, p: PdfPurchase): Promise<boolean> {
  try {
    const transport = getTransport();
    if (!transport || !to) return false;
    const from = process.env.MAIL_FROM || process.env.SMTP_USER!;
    await transport.sendMail({
      from,
      to,
      subject: `New PDF sale — ${p.pdfTitle} (₹${Number(p.amount).toLocaleString('en-IN')})`,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
          ${brandHeader}
          <div style="border:1px solid #e2e8f0;border-top:0;padding:24px;border-radius:0 0 14px 14px">
            <h2 style="margin:0 0 12px;font-size:18px">New PDF sale 🎉</h2>
            <table style="width:100%;border-collapse:collapse;margin:12px 0">
              <tr><td style="padding:8px 0;color:#475569">PDF purchased</td><td style="padding:8px 0;text-align:right;font-weight:bold">${p.pdfTitle}</td></tr>
              <tr><td style="padding:8px 0;color:#475569;border-top:1px solid #eef2f0">Amount</td><td style="padding:8px 0;text-align:right;font-weight:bold;border-top:1px solid #eef2f0">₹${Number(p.amount).toLocaleString('en-IN')}</td></tr>
              <tr><td style="padding:8px 0;color:#475569;border-top:1px solid #eef2f0">Student</td><td style="padding:8px 0;text-align:right;border-top:1px solid #eef2f0">${p.studentName || '—'}</td></tr>
              <tr><td style="padding:8px 0;color:#475569;border-top:1px solid #eef2f0">Phone</td><td style="padding:8px 0;text-align:right;border-top:1px solid #eef2f0">${p.studentPhone || '—'}</td></tr>
              <tr><td style="padding:8px 0;color:#475569;border-top:1px solid #eef2f0">Email</td><td style="padding:8px 0;text-align:right;border-top:1px solid #eef2f0">${p.studentEmail || '—'}</td></tr>
              ${p.paymentId ? `<tr><td style="padding:8px 0;color:#475569;border-top:1px solid #eef2f0">Payment ID</td><td style="padding:8px 0;text-align:right;border-top:1px solid #eef2f0">${p.paymentId}</td></tr>` : ''}
            </table>
          </div>
        </div>`,
    });
    return true;
  } catch (e) {
    console.error('PDF sale notification email failed:', e);
    return false;
  }
}
