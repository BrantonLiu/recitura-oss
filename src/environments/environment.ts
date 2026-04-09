export const environment = {
  production: false,
  thirtyTwoAI: {
    // ⚠️ Security: API key must be injected at runtime or requests should go through a backend proxy.
    // Never commit real API keys to the repository.
    apiKey: '',
    baseUrl: '/api/302ai',
    chatModel: 'gemini-2.5-flash',
    metadataModel: 'qwen-turbo',
    chatModelFallback: 'gpt-4o-mini',
    whisperModel: 'whisper-1',
    timeout: 10000, // 10 seconds
  },
  analytics: {
    googleAnalyticsId: '', // Add GA ID if needed
  },
  sentry: {
    dsn: '', // Add Sentry DSN if needed
  },
};
