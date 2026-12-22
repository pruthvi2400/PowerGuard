export interface ModelInfo {
  id: string;
  max_context_length?: number;
  context_length?: number;
}

export class LMStudioService {
  private baseUrl: string;
  private defaultModel: string;
  private token: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_LM_STUDIO_BASE_URL || 'http://127.0.0.1:1234';
    this.defaultModel = import.meta.env.VITE_LM_STUDIO_MODEL || 'mistralai/ministral-3-3b';
    this.token = import.meta.env.VITE_LM_API_TOKEN || '';
  }

  private get headers() {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.token) h['Authorization'] = `Bearer ${this.token}`;
    return h;
  }

  async getModelInfo(): Promise<ModelInfo | null> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/models`, { headers: this.headers });
      if (!res.ok) return null;
      const data = await res.json();
      const models = data.data || [];
      const model = models.find((m: any) => m.id.includes(this.defaultModel));
      if (model) {
        return {
          id: model.id,
          max_context_length: model.max_context_length || 8192,
          context_length: model.context_length
        };
      }
      return null;
    } catch (e) {
      console.error('Failed to get model info', e);
      return null;
    }
  }

  async unloadModel(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/models/unload`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ model: this.defaultModel })
      });
      return res.ok;
    } catch (e) {
      console.error('Failed to unload model', e);
      return false;
    }
  }

  async loadModel(contextLength: number): Promise<any> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/models/load`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({
          model: this.defaultModel,
          context_length: contextLength,
          echo_load_config: true
        })
      });
      if (!res.ok) throw new Error(await res.text());
      return await res.json();
    } catch (e) {
      console.error('Failed to load model', e);
      throw e;
    }
  }

  async refreshAI(): Promise<{ model: string; contextLength: number }> {
    const modelInfo = await this.getModelInfo();
    const maxContext = modelInfo?.max_context_length || 8192;

    await this.unloadModel();

    const loaded = await this.loadModel(maxContext);
    
    // Check if the loaded config matches what we expect
    const actualContext = loaded?.load_config?.context_length || loaded?.config?.context_length || maxContext;
    
    return {
      model: this.defaultModel,
      contextLength: actualContext
    };
  }
}

export const lmStudioService = new LMStudioService();
