import { AIProvider, Message, ChatOptions } from './aiProvider';

import { retrieveContext, buildSystemPrompt } from './powerguardKnowledge';

export class LMStudioProvider implements AIProvider {
  private baseUrl: string;
  private defaultModel: string;
  private token: string;
  private chatPath: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_LM_STUDIO_BASE_URL || 'http://127.0.0.1:1234';
    this.defaultModel = import.meta.env.VITE_LM_STUDIO_MODEL || 'mistralai/ministral-3-3b';
    this.token = import.meta.env.VITE_LM_API_TOKEN || '';
    this.chatPath = import.meta.env.VITE_LM_STUDIO_CHAT_PATH || '/api/v1/chat';
  }

  async healthCheck() {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(this.token && { 'Authorization': `Bearer ${this.token}` })
        }
      });
      if (response.ok) {
        return { connected: true, model: this.defaultModel };
      }
      return { connected: false, error: 'API reachable but returned error' };
    } catch (e: any) {
      return { connected: false, error: 'Cannot connect to LM Studio. Make sure the local server is running on port 1234.' };
    }
  }

  async chat(messages: Message[], options?: ChatOptions): Promise<string> {
    const url = `${this.baseUrl}${this.chatPath}`;
    
    // Extract the latest user query for context retrieval
    const lastUserMessage = messages.slice().reverse().find(m => m.role === 'user');
    const userQuery = lastUserMessage ? lastUserMessage.content : '';
    
    // Retrieve context
    let retrievedDocs = await retrieveContext(userQuery);
    
    // Estimate tokens
    const maxTokens = options?.context_length ?? 8192;
    const SAFETY_MARGIN = 1000;
    const availableTokens = maxTokens - SAFETY_MARGIN;
    
    let baseHistoryLength = 0;
    for (const msg of messages) {
      baseHistoryLength += msg.content.length;
    }
    let tokenEstimate = baseHistoryLength / 4;
    
    // Iteratively remove context if it exceeds available tokens
    while (retrievedDocs.length > 0) {
      const promptEstimate = buildSystemPrompt(retrievedDocs).length / 4;
      if (tokenEstimate + promptEstimate <= availableTokens) {
        break; // Fits within context
      }
      // Remove least relevant document
      retrievedDocs.pop();
    }
    
    // If even history is too big, slice old messages (except the very first and last few)
    let finalMessages = [...messages];
    if (tokenEstimate > availableTokens && finalMessages.length > 4) {
      finalMessages = [
        finalMessages[0], 
        { id: 'sys-summary', role: 'system', content: '[Older messages summarized/omitted]', timestamp: new Date() } as Message,
        ...finalMessages.slice(-2)
      ];
    }
    
    let input = buildSystemPrompt(retrievedDocs);
    
    for (const msg of finalMessages) {
      if (msg.role === 'user') {
        input += `User: ${msg.content}\n\n`;
      } else if (msg.role === 'assistant') {
        input += `Assistant: ${msg.content}\n\n`;
      } else if (msg.role === 'system') {
        input += `System: ${msg.content}\n\n`;
      }
    }
    input += "Assistant: ";

    const targetModel = options?.model || this.defaultModel;

    const body = {
      model: targetModel,
      input: input.trim(),
      temperature: options?.temperature ?? 0.7,
      context_length: maxTokens,
      integrations: options?.integrations || []
    };

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      console.log('[LMStudioProvider] Base URL:', this.baseUrl);
      console.log('[LMStudioProvider] Model:', body.model);
      console.log('[LMStudioProvider] Endpoint:', this.chatPath);
      
      const startTime = Date.now();
      
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      console.log(`[LMStudioProvider] Received response in ${Date.now() - startTime}ms. Status: ${response.status}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('LM Studio chat endpoint was not found. Verify the configured API endpoint.');
        }
        const errorData = await response.text();
        if (errorData.includes('model_not_found') || errorData.includes('Invalid model identifier')) {
          throw new Error(`The configured model ${targetModel} is not currently available in LM Studio.`);
        }
        throw new Error(`LM Studio API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      console.debug("[LMStudio] Raw response:", data);

      if (data.output && Array.isArray(data.output)) {
        const message = data.output.find((item: any) => item?.type === 'message');
        if (message?.content) {
          return message.content;
        }
        return "The model returned no assistant message.";
      }

      // OpenAI-like format fallback
      if (data.choices && data.choices[0]?.message?.content) {
        return data.choices[0].message.content;
      }
      
      // Plain text fallback
      if (data.response) {
        return data.response;
      }
      if (typeof data === 'string') {
        return data;
      }

      return "LM Studio returned an unexpected response.";
    } catch (error: any) {
      console.error('[LMStudioProvider] Chat error:', error);
      if (error.message === 'Failed to fetch') {
        throw new Error('Cannot connect to LM Studio. Make sure the local server is running on port 1234.');
      }
      throw error;
    }
  }
}

export const aiProvider = new LMStudioProvider();
