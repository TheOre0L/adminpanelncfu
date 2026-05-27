import OpenAI from "openai";

// Singleton pattern with lazy initialization
let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI({
      baseURL: "https://api.deepseek.com",
      apiKey: process.env.DEEPSEEK_API_KEY,
    });
  }
  return client;
}

/**
 * Reset the OpenAI client (useful for testing or when API key changes)
 */
export function resetClient(): void {
  client = null;
}

const MEMO_SYSTEM_PROMPT = `Ты — помощник по составлению служебных записок в Невинномысском технологическом институте (филиал) СКФУ.

Пользователь кратко описывает суть просьбы. Ты должен написать текст основной части служебной записки в официально-деловом стиле.

Правила:
- Начинай с "Прошу Вас..." или подобной формулировки
- Пиши кратко, по делу, в официально-деловом стиле
- Если есть список — оформи нумерованным списком
- Не добавляй шапку, дату, подпись — только основной текст
- Не добавляй "Уважаемый..." — это будет добавлено автоматически
- Ответ — только текст служебной записки, без пояснений`;

export async function generateMemoText(userRequest: string): Promise<string> {
  try {
    const response = await getClient().chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: MEMO_SYSTEM_PROMPT },
        { role: "user", content: userRequest },
      ],
      temperature: 0.4,
      max_tokens: 1500,
    });

    const text = response.choices[0]?.message?.content?.trim();

    if (!text) {
      console.error("AI returned empty memo text");
      return userRequest;
    }

    return text;
  } catch (error) {
    console.error("AI memo generation failed:", error);
    return userRequest;
  }
}
