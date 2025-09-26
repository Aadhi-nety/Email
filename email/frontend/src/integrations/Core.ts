// Minimal mock integration for LLM. Replace with real backend call if needed.
export async function InvokeLLM({ prompt }: { prompt: string; response_json_schema?: any }): Promise<any> {
  // Return a deterministic stub for development
  return {
    category: 'uncategorized',
    confidence: 0.6,
    reasoning: 'Stubbed categorization',
    reply: 'Thank you for your email. I appreciate the update and will follow up shortly.',
    subject: 'Re: Your email'
  }
}


