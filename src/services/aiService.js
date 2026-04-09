const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || "YOUR_API_KEY";
const HF_API_KEY = import.meta.env.VITE_HUGGINGFACE_API_KEY || "YOUR_HF_TOKEN";

export const generateText = async (messages) => {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo", // You can switch this to another OpenRouter model if preferred
        messages: messages.map(m => ({ role: m.role, content: m.content }))
      })
    });

    if (!response.ok) {
      throw new Error("Failed to fetch response from OpenRouter");
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Text Generation Error: ", error);
    throw error;
  }
};

export const generateImage = async (prompt) => {
  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: prompt }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to generate image from HuggingFace");
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Image Generation Error: ", error);
    throw error;
  }
};
