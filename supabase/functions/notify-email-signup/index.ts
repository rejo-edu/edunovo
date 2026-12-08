import "jsr:@supabase/functions-js/edge-runtime.d.ts";

interface ProfileRecord {
  id: string;
  email?: string | null;
  full_name?: string | null;
  role?: string | null;
  approved?: boolean | null;
  active_team_id?: string | null;
}

interface WebhookPayload {
  type?: string;
  table?: string;
  record?: ProfileRecord;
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

  const expectedSecret = Deno.env.get("WEBHOOK_SECRET");
  if (expectedSecret) {
    const receivedSecret = req.headers.get("x-webhook-secret");
    if (receivedSecret !== expectedSecret) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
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
  if (!record || record.approved !== false || record.role !== "docent") {
    return new Response(JSON.stringify({ skipped: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  let teamLabel = record.active_team_id || "Geen team gekozen";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (record.active_team_id && supabaseUrl && serviceRoleKey) {
    try {
      const teamRes = await fetch(
        `${supabaseUrl}/rest/v1/teams?id=eq.${encodeURIComponent(record.active_team_id)}&select=naam,school_naam&limit=1`,
        {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        },
      );
      if (teamRes.ok) {
        const rows = await teamRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          teamLabel = rows[0].school_naam
            ? `${rows[0].school_naam} • ${rows[0].naam}`
            : rows[0].naam;
        }
      }
    } catch {
      // Fallback op team-id
    }
  }

  const fullName = (record.full_name || "").trim() || "Nieuwe collega";
  const email = (record.email || "").trim() || "Onbekend e-mailadres";

  const htmlBody = `
    <div style="font-family: Inter, Arial, sans-serif; background-color: #FFFFE3; padding: 24px; color: #4A4A4A;">
      <div style="max-width: 540px; margin: 0 auto; background: #FFFFFF; border: 1px solid #CBCBCB; border-radius: 12px; overflow: hidden;">
        <div style="background: #4A4A4A; color: #FFFFFF; padding: 18px 24px; border-bottom: 4px solid #6D8196;">
          <h2 style="margin: 0; font-size: 18px;">Nieuwe docent-aanmelding in Edunovo</h2>
        </div>
        <div style="padding: 24px;">
          <p style="margin-top: 0; font-size: 14px; color: #737373;">
            Er heeft zich een nieuwe collega aangemeld die wacht op jouw goedkeuring:
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #737373; width: 130px;"><strong>Naam</strong></td>
              <td style="padding: 8px 0; color: #4A4A4A;">${escapeHtml(fullName)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #737373; border-top: 1px solid #F4F4F0;"><strong>E-mailadres</strong></td>
              <td style="padding: 8px 0; color: #4A4A4A; border-top: 1px solid #F4F4F0;">${escapeHtml(email)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #737373; border-top: 1px solid #F4F4F0;"><strong>Gekozen team</strong></td>
              <td style="padding: 8px 0; color: #4A4A4A; border-top: 1px solid #F4F4F0;">${escapeHtml(teamLabel)}</td>
            </tr>
          </table>
          <a href="https://rejo-edu.github.io/edunovo/dashboard/"
             style="display: inline-block; background: #6D8196; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 14px; padding: 10px 18px; border-radius: 8px;">
            Open Edunovo Portaal om goed te keuren →
          </a>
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
      subject: `Nieuwe Edunovo-aanmelding: ${fullName}`,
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
