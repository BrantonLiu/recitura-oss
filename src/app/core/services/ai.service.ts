import { Injectable } from '@angular/core';
import { Observable, from, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { normalizeTagPaths } from '../utils/tag.utils';

export interface GenerateTitleRequest {
  content: string;
  maxLength?: number;
}

export interface GenerateTitleResponse {
  title: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

export interface GenerateArticleMetadataRequest {
  content: string;
  titleMaxLength?: number;
  summaryMaxLength?: number;
}

export interface GenerateArticleMetadataResponse {
  title: string;
  summary: string;
  tags: string[];
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

export interface OrganizeArticleTagsInput {
  id: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
}

export interface OrganizeArticleTagsResponse {
  assignments: Array<{
    id: string;
    tags: string[];
  }>;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

export interface TranscribeRequest {
  audioBlob: Blob;
  language: 'en' | 'zh';
}

export interface TranscribeResponse {
  text: string;
  language: string;
  duration?: number;
  model: string;
}

type ChatCompletionUsage = {
  promptTokens: number;
  completionTokens: number;
};

type ChatCompletionResult = {
  content: string;
  usage?: ChatCompletionUsage;
};

@Injectable({
  providedIn: 'root',
})
export class AIService {
  private apiKey = environment.thirtyTwoAI.apiKey.trim();
  private baseUrl = environment.thirtyTwoAI.baseUrl.replace(/\/$/, '');
  private chatModel = environment.thirtyTwoAI.chatModel;
  private metadataModel = environment.thirtyTwoAI.metadataModel;
  private chatModelFallback = environment.thirtyTwoAI.chatModelFallback;
  private whisperModel = environment.thirtyTwoAI.whisperModel;
  private timeout = environment.thirtyTwoAI.timeout;

  generateTitle(request: GenerateTitleRequest): Observable<GenerateTitleResponse> {
    const prompt = this.buildTitlePrompt(request.content, request.maxLength || 10);

    return from(
      this.callTextCompletion({
        prompt,
        model: this.chatModel,
        maxTokens: 20,
        systemPrompt:
          'You are a title generator. Return ONLY the title, no quotes or markdown.',
      })
    ).pipe(
      catchError((error) => {
        console.warn('Primary title model failed, trying fallback:', error);
        return from(
          this.callTextCompletion({
            prompt,
            model: this.chatModelFallback,
            maxTokens: 20,
            systemPrompt:
              'You are a title generator. Return ONLY the title, no quotes or markdown.',
          })
        );
      })
    );
  }

  generateArticleMetadata(
    request: GenerateArticleMetadataRequest
  ): Observable<GenerateArticleMetadataResponse> {
    const prompt = this.buildMetadataPrompt(
      request.content,
      request.titleMaxLength ?? 60,
      request.summaryMaxLength ?? 160
    );

    return from(this.callMetadataWithFallback(prompt));
  }

  organizeArticleTags(articles: OrganizeArticleTagsInput[]): Observable<OrganizeArticleTagsResponse> {
    if (articles.length === 0) {
      return of({
        assignments: [],
        model: this.metadataModel,
      });
    }

    const normalizedArticles = articles.map((article) => ({
      ...article,
      tags: normalizeTagPaths(article.tags),
    }));

    return from(this.callTagOrganizationWithFallback(normalizedArticles));
  }

  transcribe(request: TranscribeRequest): Observable<TranscribeResponse> {
    return from(this.callWhisperAPI(request.audioBlob, request.language)).pipe(
      catchError((error) => {
        console.error('Whisper API error:', error);
        return throwError(() => new Error('Speech recognition failed. Please try again.'));
      })
    );
  }

  private async callTextCompletion(options: {
    prompt: string;
    model: string;
    systemPrompt: string;
    maxTokens: number;
  }): Promise<GenerateTitleResponse> {
    const result = await this.callChatCompletion({
      prompt: options.prompt,
      model: options.model,
      systemPrompt: options.systemPrompt,
      maxTokens: options.maxTokens,
    });

    return {
      title: this.cleanSingleLineText(result.content),
      model: options.model,
      usage: result.usage,
    };
  }

  private async callMetadataCompletion(options: {
    prompt: string;
    model: string;
  }): Promise<GenerateArticleMetadataResponse> {
    const result = await this.callChatCompletion({
      prompt: options.prompt,
      model: options.model,
      systemPrompt:
        'You generate a concise title, summary, and hierarchical tags for memorization content. Return strict JSON only, with keys "title", "summary", and "tags".',
      maxTokens: 220,
    });

    const parsed = this.parseMetadataResponse(result.content);

    return {
      ...parsed,
      model: options.model,
      usage: result.usage,
    };
  }

  private async callMetadataWithFallback(
    prompt: string
  ): Promise<GenerateArticleMetadataResponse> {
    const candidateModels = [
      this.metadataModel,
      this.chatModel,
      this.chatModelFallback,
    ].filter((model, index, models) => models.indexOf(model) === index);

    let lastError: unknown;

    for (const model of candidateModels) {
      try {
        return await this.callMetadataCompletion({ prompt, model });
      } catch (error) {
        lastError = error;
        console.warn(`Metadata model ${model} failed, trying next fallback:`, error);
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('All metadata generation models failed.');
  }

  private async callTagOrganizationCompletion(options: {
    articles: OrganizeArticleTagsInput[];
    model: string;
  }): Promise<OrganizeArticleTagsResponse> {
    const result = await this.callChatCompletion({
      prompt: this.buildTagOrganizationPrompt(options.articles),
      model: options.model,
      systemPrompt:
        'You standardize hierarchical tags across a personal knowledge library. Return strict JSON only with the key "assignments".',
      maxTokens: Math.min(1800, Math.max(360, options.articles.length * 140)),
    });

    return {
      assignments: this.parseTagOrganizationResponse(result.content, options.articles),
      model: options.model,
      usage: result.usage,
    };
  }

  private async callTagOrganizationWithFallback(
    articles: OrganizeArticleTagsInput[]
  ): Promise<OrganizeArticleTagsResponse> {
    const candidateModels = [
      this.metadataModel,
      this.chatModel,
      this.chatModelFallback,
    ].filter((model, index, models) => models.indexOf(model) === index);

    let lastError: unknown;

    for (const model of candidateModels) {
      try {
        return await this.callTagOrganizationCompletion({ articles, model });
      } catch (error) {
        lastError = error;
        console.warn(`Tag organization model ${model} failed, trying next fallback:`, error);
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('All tag organization models failed.');
  }

  private async callChatCompletion(options: {
    prompt: string;
    model: string;
    systemPrompt: string;
    maxTokens: number;
  }): Promise<ChatCompletionResult> {
    const url = `${this.baseUrl}/chat/completions`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.buildHeaders({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          model: options.model,
          messages: [
            {
              role: 'system',
              content: options.systemPrompt,
            },
            {
              role: 'user',
              content: options.prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: options.maxTokens,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`AI API error: ${error}`);
      }

      const data = await response.json();
      return {
        content: data.choices?.[0]?.message?.content || '',
        usage: data.usage
          ? {
              promptTokens: data.usage.prompt_tokens ?? data.usage.promptTokens ?? 0,
              completionTokens:
                data.usage.completion_tokens ?? data.usage.completionTokens ?? 0,
            }
          : undefined,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private async callWhisperAPI(
    audioBlob: Blob,
    language: string
  ): Promise<TranscribeResponse> {
    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.webm');
    formData.append('model', this.whisperModel);
    formData.append('language', language);

    const url = `${this.baseUrl}/audio/transcriptions`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout * 2);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.buildHeaders(),
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Whisper API error: ${error}`);
      }

      const data = await response.json();

      return {
        text: data.text,
        language: data.language || language,
        duration: data.duration,
        model: this.whisperModel,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private buildTitlePrompt(content: string, maxLength: number): string {
    const truncatedContent = this.truncateContent(content, 500);

    return `Generate a concise title (max ${maxLength} characters) for this text:

${truncatedContent}

Return ONLY the title, nothing else. No quotes, no markdown.`;
  }

  private buildMetadataPrompt(
    content: string,
    titleMaxLength: number,
    summaryMaxLength: number
  ): string {
    const truncatedContent = this.truncateContent(content, 1200);

    return `Read the text below and return JSON in this shape:
{"title":"...","summary":"...","tags":["topic","topic/subtopic"]}

Requirements:
- title: natural, concise, max ${titleMaxLength} characters
- summary: 1-2 short sentences, max ${summaryMaxLength} characters
- tags: 2-5 concise tags, hierarchical when useful
- tags must not include the "#" prefix
- reuse broad parent/child structure when it helps, for example "faith/prayer"
- match the original language when possible
- no markdown
- no extra keys

Text:
${truncatedContent}`;
  }

  private parseMetadataResponse(raw: string): {
    title: string;
    summary: string;
    tags: string[];
  } {
    const cleaned = raw.trim().replace(/^```json\s*|^```|```$/gim, '').trim();
    const parsed = JSON.parse(cleaned) as Partial<{
      title: string;
      summary: string;
      tags: string[] | string;
    }>;
    const title = this.cleanSingleLineText(parsed.title ?? '');
    const summary = this.cleanSingleLineText(parsed.summary ?? '');
    const tags = normalizeTagPaths(
      Array.isArray(parsed.tags)
        ? parsed.tags
        : typeof parsed.tags === 'string'
          ? parsed.tags.split(',')
          : []
    );

    if (!title || !summary) {
      throw new Error('AI metadata response is missing title or summary.');
    }

    return { title, summary, tags };
  }

  private buildTagOrganizationPrompt(articles: OrganizeArticleTagsInput[]): string {
    const payload = articles.map((article) => ({
      id: article.id,
      title: article.title,
      summary: article.summary,
      tags: normalizeTagPaths(article.tags),
      contentPreview: this.truncateContent(article.content.replace(/\s+/g, ' ').trim(), 360),
    }));

    return `You are reorganizing tags for a memorization library.

Return JSON in this shape:
{"assignments":[{"id":"article-id","tags":["topic","topic/subtopic"]}]}

Requirements:
- return one assignment for every provided article id
- keep tags concise and useful for browsing
- use hierarchical tags when appropriate
- prefer merging synonyms into a shared taxonomy
- do not include "#" in any tag
- do not invent article ids
- each article should usually have 2-5 tags
- no markdown
- no extra keys

Articles:
${JSON.stringify(payload, null, 2)}`;
  }

  private parseTagOrganizationResponse(
    raw: string,
    articles: OrganizeArticleTagsInput[]
  ): Array<{ id: string; tags: string[] }> {
    const cleaned = raw.trim().replace(/^```json\s*|^```|```$/gim, '').trim();
    const parsed = JSON.parse(cleaned) as
      | {
          assignments?: Array<{
            id?: string;
            tags?: string[] | string;
          }>;
        }
      | Array<{
          id?: string;
          tags?: string[] | string;
        }>;

    const rawAssignments = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.assignments)
        ? parsed.assignments
        : [];

    const requestedIds = new Set(articles.map((article) => article.id));
    const byId = new Map<string, string[]>();

    for (const assignment of rawAssignments) {
      if (!assignment?.id || !requestedIds.has(assignment.id)) continue;
      const tags = normalizeTagPaths(
        Array.isArray(assignment.tags)
          ? assignment.tags
          : typeof assignment.tags === 'string'
            ? assignment.tags.split(',')
            : []
      );
      byId.set(assignment.id, tags);
    }

    if (byId.size === 0) {
      throw new Error('AI tag organization response did not include any valid assignments.');
    }

    return articles.map((article) => ({
      id: article.id,
      tags: byId.get(article.id) ?? normalizeTagPaths(article.tags),
    }));
  }

  private truncateContent(content: string, maxLength: number): string {
    return content.length > maxLength ? `${content.substring(0, maxLength)}...` : content;
  }

  private cleanSingleLineText(value: string): string {
    return value
      .trim()
      .replace(/^["'`]+|["'`]+$/g, '')
      .replace(/\*\*/g, '')
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private buildHeaders(headers: Record<string, string> = {}): Record<string, string> {
    if (this.usesProxy()) {
      return headers;
    }

    if (!this.hasConfiguredApiKey()) {
      throw new Error(
        '302AI API key is not configured. Route requests through a backend proxy instead of embedding secrets in the client bundle.'
      );
    }

    return {
      ...headers,
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  private hasConfiguredApiKey(): boolean {
    return this.apiKey !== '' && this.apiKey !== 'YOUR_302AI_API_KEY';
  }

  private usesProxy(): boolean {
    return this.baseUrl.startsWith('/');
  }
}
