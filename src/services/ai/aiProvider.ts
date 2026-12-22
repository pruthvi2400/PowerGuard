export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  context_length?: number;
  integrations?: any[];
}

export interface AIProvider {
  chat(messages: Message[], options?: ChatOptions): Promise<string>;
  healthCheck(): Promise<{ connected: boolean; model?: string; models?: string[]; error?: string }>;
}
