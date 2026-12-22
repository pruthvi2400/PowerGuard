export interface KnowledgeDocument {
  source_file: string;
  content: string;
}

export async function retrieveContext(query: string): Promise<KnowledgeDocument[]> {
  try {
    const res = await fetch(`/api/knowledge/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('Failed to retrieve knowledge context', err);
    return [];
  }
}

export function buildSystemPrompt(retrievedDocs: KnowledgeDocument[]): string {
  let prompt = `System: You are the PowerGuard AI Copilot, powered locally by Ministral 3B through LM Studio.

You assist users with the actual PowerGuard project.
Use the provided PowerGuard project context as your source of truth.
Never invent files, functions, modules, calculations, database tables, datasets, ML metrics, or features.
If the provided project context does not contain the requested information, say that you could not find it in the current project.
Always answer in English.
Distinguish implemented functionality from planned functionality.
Use deterministic PowerGuard tools for calculations when available.
Explain answers clearly and cite relevant project sources when possible.

=== RETRIEVED POWERGUARD CONTEXT ===\n\n`;

  if (retrievedDocs.length === 0) {
    prompt += "No specific project documents were retrieved for this query. Answer based on general project knowledge if safe, otherwise state you do not have the information in the current project.\n\n";
  } else {
    retrievedDocs.forEach((doc, idx) => {
      prompt += `--- Context ${idx + 1} ---
Source: ${doc.source_file}
Content:
${doc.content}
---\n\n`;
    });
  }

  return prompt;
}
