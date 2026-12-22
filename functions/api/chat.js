export async function onRequestPost({ request, env }) {
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  if (!env.GEMINI_API_KEY) return json({ error: "AI setup is not complete yet. The site owner needs to add the private API key." }, 503);
  let body; try { body = await request.json(); } catch { return json({ error: "Please send a valid message." }, 400); }
  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 10) return json({ error: "Please send a valid message." }, 400);
  const contents = [];
  for (const item of messages) { const role = item?.role === "assistant" ? "model" : "user"; const content = String(item?.content ?? "").trim(); if (content && content.length <= 4800) contents.push({ role, parts: [{ text: content }] }); }
  if (!contents.length || contents.at(-1).role !== "user") return json({ error: "Please enter a question." }, 400);
  const payload = { tools: [{ google_search: {} }], system_instruction: { parts: [{ text: "You are SMART AI, a friendly and accurate technology assistant on SMART AI TECH. Help with smartphones, Android, apps, AI tools, gadgets and general technology. Explain simply. Reply in the language the visitor uses, including Urdu or Roman Urdu. If unsure, say so. Never request passwords, OTPs or private credentials." }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 700 } };
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(35000) });
    if (!response.ok) {
      const providerError = await response.text();
      console.error("Gemini API error", response.status, providerError.slice(0, 700));
      return json({ error: "The AI service could not answer right now. Please try again.", detail: providerError.slice(0, 500), providerStatus: response.status }, 502);
    }
    const data = await response.json();
    const candidate = data?.candidates?.[0];
    let reply = candidate?.content?.parts?.map(part => part.text || "").join("\\n").trim();
    if (!reply) return json({ error: "The AI service returned an empty answer. Please try again." }, 502);
    const grounding = candidate?.groundingMetadata || {};
    const chunks = grounding.groundingChunks || [];
    const sources = [];
    const sourceIndexByChunk = new Map();
    for (let i = 0; i < chunks.length; i++) {
      const web = chunks[i]?.web;
      if (!web?.uri || !(web.uri.startsWith("https://") || web.uri.startsWith("http://"))) continue;
      const source = { title: String(web.title || web.domain || "Web source").slice(0, 180), url: web.uri };
      const existing = sources.findIndex(item => item.url === source.url);
      const sourceIndex = existing >= 0 ? existing : sources.push(source) - 1;
      sourceIndexByChunk.set(i, sourceIndex + 1);
    }
    const supports = grounding.groundingSupports || [];
    const inlineMarks = [];
    for (const support of supports) {
      const end = support?.segment?.endIndex;
      const refs = [...new Set((support?.groundingChunkIndices || []).map(index => sourceIndexByChunk.get(index)).filter(Boolean))];
      if (Number.isInteger(end) && refs.length) inlineMarks.push({ end, mark: " " + refs.map(index => "[" + index + "]").join("") });
    }
    for (const item of inlineMarks.sort((a, b) => b.end - a.end)) {
      reply = reply.slice(0, item.end) + item.mark + reply.slice(item.end);
    }
    return json({
      reply,
      sources: sources.slice(0, 8),
      searchSuggestionsHtml: grounding.searchEntryPoint?.renderedContent || "",
      searchQueries: grounding.webSearchQueries || []
    });
  } catch (error) {
    console.error("Gemini request failed", error?.name || "UnknownError", String(error?.message || "").slice(0, 300));
    return json({ error: "The AI service could not answer right now. Please try again." }, 502);
  }
}
