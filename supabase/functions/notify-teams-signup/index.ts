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

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Optionele gedeelde webhook-secret controle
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

  const teamsWebhookUrl = Deno.env.get("TEAMS_WEBHOOK_URL");
  if (!teamsWebhookUrl) {
    return new Response(
      JSON.stringify({ error: "TEAMS_WEBHOOK_URL secret is niet ingesteld" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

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

  // Haal leesbare teamnaam op indien active_team_id gevuld is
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
      // Fallback op team-id als ophalen mislukt
    }
  }

  const fullName = (record.full_name || "").trim() || "Nieuwe collega";
  const email = (record.email || "").trim() || "Onbekend e-mailadres";

  const adaptiveCard = {
    type: "message",
    attachments: [
      {
        contentType: "application/vnd.microsoft.card.adaptive",
        contentUrl: null,
        content: {
          $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
          type: "AdaptiveCard",
          version: "1.4",
          body: [
            {
              type: "TextBlock",
              text: "Nieuwe docent-aanmelding in Edunovo",
              weight: "Bolder",
              size: "Medium",
              wrap: true,
            },
            {
              type: "TextBlock",
              text: "Er wacht een nieuwe collega op goedkeuring in het portaal.",
              isSubtle: true,
              wrap: true,
              spacing: "Small",
            },
            {
              type: "FactSet",
              facts: [
                { title: "Naam", value: fullName },
                { title: "E-mail", value: email },
                { title: "Gekozen team", value: teamLabel },
              ],
            },
          ],
          actions: [
            {
              type: "Action.OpenUrl",
              title: "Open Edunovo Portaal",
              url: "https://rejo-edu.github.io/edunovo/dashboard/",
            },
          ],
        },
      },
    ],
  };

  const teamsRes = await fetch(teamsWebhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(adaptiveCard),
  });

  if (!teamsRes.ok) {
    const errText = await teamsRes.text();
    return new Response(
      JSON.stringify({ error: "Teams webhook mislukt", detail: errText }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }

  return new Response(JSON.stringify({ sent: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
