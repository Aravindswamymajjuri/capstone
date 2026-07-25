// Groq (OpenAI-compatible chat completions). No SDK — global fetch (Node 18+).
const key = process.env.GROQ_API_KEY;
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const URL = 'https://api.groq.com/openai/v1/chat/completions';

export const aiEnabled = () => Boolean(key);

// Grounded completion: caller passes REAL data as context. No key -> deterministic stub
// so the app still works in a demo without an API call.
export async function complete(system, userText) {
  if (!key) {
    return `[AI simulated — no GROQ_API_KEY set]\n\nBased on the data provided:\n${userText.slice(0, 400)}`;
  }
  const res = await fetch(URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: userText },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Groq API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// Ask the model for a MongoDB aggregation pipeline as JSON. We DO NOT execute
// what it returns without validation — see adminQuery() in aiController.
export async function toPipeline(prompt, schemaHint) {
  const system =
    'You convert a natural-language reporting question into a MongoDB aggregation pipeline. ' +
    'Reply with ONLY a JSON object: {"collection": "...", "pipeline": [...]}. ' +
    'Read-only stages only. Never use $out, $merge, $function, $where, or $accumulator.';
  const raw = await complete(system, `${schemaHint}\n\nQuestion: ${prompt}`);
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI did not return JSON');
  return JSON.parse(match[0]);
}
