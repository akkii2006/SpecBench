import Groq from 'groq-sdk'

export async function callGroq({ apiKey, model, prompt }) {
  const groq = new Groq({ apiKey })
  const completion = await groq.chat.completions.create({
    model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.4
  })
  return completion.choices[0].message.content
}
