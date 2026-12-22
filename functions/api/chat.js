export async function onRequestPost({ request, env }) {
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  if (!env.GEMINI_API_KEY) return json({ error: "AI setup is not complete yet. The site owner needs to add the private API key." }, 503);
  let body; try { body = await request.json(); } catch { return json({ error: "Please send a valid message." }, 400); }
  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 10) return json({ error: "Please send a valid message." }, 400);
  const contents = [];
  for (const item of messages) { const role = item?.role === "assistant" ? "model" : "user"; const content = String(item?.content ?? "").trim(); if (content && content.length <= 4800) contents.push({ role, parts: [{ text: content }] }); }
  if (!contents.length || contents.at(-1).role !== "user") return json({ error: "Please enter a question." }, 400);
  const payload = { system_instruction: { parts: [{ text: "You are SMART AI, a friendly and accurate technology assistant on SMART AI TECH. Help with smartphones, Android, apps, AI tools, gadgets and general technology. Explain simply. Reply in the language the visitor uses, including Urdu or Roman Urdu. If unsure, say so. Never request passwords, OTPs or private credentials." }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 700 } };
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(35000) });
    if (!response.ok) {
      const providerError = await response.text();
      console.error("Gemini API error", response.status, providerError.slice(0, 700));
      return json({ error: "The AI service could not answer right now. Please try again." }, 502);
    }
    const data = await response.json(); const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return json({ error: "The AI service returned an empty answer. Please try again." }, 502);
    return json({ reply });
  } catch (error) {
    console.error("Gemini request failed", error?.name || "UnknownError", String(error?.message || "").slice(0, 300));
    return json({ error: "The AI service could not answer right now. Please try again." }, 502);
  }
}
