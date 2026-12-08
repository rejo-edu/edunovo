import "jsr:@supabase/functions-js/edge-runtime.d.ts";

interface FeedbackRecord {
  id: string;
  user_name?: string | null;
  user_email?: string | null;
  category?: string | null;
  module?: string | null;
  message?: string | null;
  page_url?: string | null;
}

interface WebhookPayload {
  record?: FeedbackRecord;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    return new Response(
      JSON.stringify({ error: "RESEND_API_KEY secret is niet ingesteld" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  const adminEmail = Deno.env.get("ADMIN_NOTIFY_EMAIL") || "r.dejonge@noorderpoort.nl";
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL") || "Edunovo Portaal <onboarding@resend.dev>";

  let payload: WebhookPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Ongeldige JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const record = payload.record;
  if (!record || !record.message) {
    return new Response(JSON.stringify({ skipped: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  const userName = (record.user_name || "").trim() || "Gebruiker";
  const userEmail = (record.user_email || "").trim() || "Onbekend";
  const category = (record.category || "Bericht").trim();
  const moduleName = (record.module || "Edunovo Portaal").trim();
  const message = (record.message || "").trim();

  const htmlBody = `
    <div style="font-family: Inter, Arial, sans-serif; background-color: #FFFFE3; padding: 24px; color: #4A4A4A;">
      <div style="max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #CBCBCB; border-radius: 12px; overflow: hidden;">
        <div style="background: #4A4A4A; color: #FFFFFF; padding: 18px 24px; border-bottom: 4px solid #6D8196;">
          <h2 style="margin: 0; font-size: 18px;">Nieuw bericht via Edunovo (${escapeHtml(category)})</h2>
        </div>
        <div style="padding: 24px;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; color: #737373; width: 120px;"><strong>Afzender</strong></td>
              <td style="padding: 6px 0; color: #4A4A4A;">${escapeHtml(userName)} (${escapeHtml(userEmail)})</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #737373; border-top: 1px solid #F4F4F0;"><strong>Onderdeel</strong></td>
              <td style="padding: 6px 0; color: #4A4A4A; border-top: 1px solid #F4F4F0;">${escapeHtml(moduleName)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #737373; border-top: 1px solid #F4F4F0;"><strong>Type</strong></td>
              <td style="padding: 6px 0; color: #4A4A4A; border-top: 1px solid #F4F4F0;">${escapeHtml(category)}</td>
            </tr>
          </table>
          <div style="background: #F4F4F0; border: 1px solid #CBCBCB; border-radius: 8px; padding: 14px; font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(message)}</div>
          <div style="margin-top: 18px;">
            <a href="https://rejo-edu.github.io/edunovo/dashboard/"
               style="display: inline-block; background: #6D8196; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 14px; padding: 10px 18px; border-radius: 8px;">
              Open Edunovo Portaal →
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  const mailRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [adminEmail],
      subject: `Edunovo ${category}: ${userName} (${moduleName})`,
      html: htmlBody,
    }),
  });

  if (!mailRes.ok) {
    const errText = await mailRes.text();
    return new Response(
      JSON.stringify({ error: "Resend e-mail mislukt", detail: errText }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }

  return new Response(JSON.stringify({ sent: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
