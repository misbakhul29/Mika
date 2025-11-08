const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async generateResponse(prompt, context = '', settings = {}) {
    try {
      const model = this.genAI.getGenerativeModel({ 
        model: settings.model || 'gemini-2.5-flash',
        generationConfig: {
          temperature: settings.temperature || 0.7,
          topK: settings.topK || 40,
          topP: settings.topP || 0.95,
          maxOutputTokens: settings.maxOutputTokens || 1024,
        },
      });

      // Build the full prompt with context
      const fullPrompt = context 
        ? `Context: ${context}\n\nUser Question: ${prompt}\n\nResponse:`
        : prompt;

      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();

      return {
        success: true,
        text: text,
        usage: {
          promptTokens: response.promptTokenCount || 0,
          completionTokens: response.candidatesTokenCount || 0,
          totalTokens: (response.promptTokenCount || 0) + (response.candidatesTokenCount || 0)
        }
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        error: error.message || 'Failed to generate response'
      };
    }
  }

  async generateStreamResponse(prompt, context = '', settings = {}) {
    try {
      const model = this.genAI.getGenerativeModel({ 
        model: settings.model || 'gemini-2.5-flash',
        generationConfig: {
          temperature: settings.temperature || 0.7,
          topK: settings.topK || 40,
          topP: settings.topP || 0.95,
          maxOutputTokens: settings.maxOutputTokens || 1024,
        },
      });

      const fullPrompt = context 
        ? `Context: ${context}\n\nUser Question: ${prompt}\n\nResponse:`
        : prompt;

      const result = await model.generateContentStream(fullPrompt);
      return result.stream;
    } catch (error) {
      console.error('Gemini Streaming Error:', error);
      throw error;
    }
  }
}

module.exports = new GeminiService();
