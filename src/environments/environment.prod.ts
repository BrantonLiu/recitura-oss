export const environment = {
  production: true,
  thirtyTwoAI: {
    // Security: production traffic should go through a backend proxy.
    // Never ship a real 302AI API key in the client bundle.
    apiKey: '',
    baseUrl: '/api/302ai',
    chatModel: 'gemini-2.5-flash',
    metadataModel: 'qwen-turbo',
    chatModelFallback: 'gpt-4o-mini',
    whisperModel: 'whisper-1',
    timeout: 10000,
  },
  analytics: {
    googleAnalyticsId: '', // Add GA ID if needed
  },
  sentry: {
    dsn: '', // Add Sentry DSN if needed
  },
};
