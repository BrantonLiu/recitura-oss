import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AIService } from './ai.service';

describe('AIService', () => {
  let service: AIService;
  let fetchSpy: jasmine.Spy<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AIService);
    fetchSpy = spyOn(window, 'fetch').and.resolveTo(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: 'Generated title',
              },
            },
          ],
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    );
  });

  it('omits Authorization headers when requests are routed through a proxy', async () => {
    await firstValueFrom(service.generateTitle({ content: 'Proxy-backed content' }));

    const [, requestInit] = fetchSpy.calls.mostRecent().args as [RequestInfo | URL, RequestInit];
    const headers = requestInit.headers as Record<string, string>;

    expect(headers['Content-Type']).toBe('application/json');
    expect(headers['Authorization']).toBeUndefined();
  });

  it('rejects direct API calls when the key is missing or still a placeholder', async () => {
    (service as unknown as { baseUrl: string }).baseUrl = 'https://api.302.ai/v1';
    (service as unknown as { apiKey: string }).apiKey = 'YOUR_302AI_API_KEY';

    expect(() =>
      (service as unknown as {
        buildHeaders: (headers?: Record<string, string>) => Record<string, string>;
      }).buildHeaders({
        'Content-Type': 'application/json',
      })
    ).toThrowError(/302AI API key is not configured/);
  });

  it('parses generated title and summary JSON for article metadata', async () => {
    fetchSpy.and.resolveTo(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: '{"title":"Generated title","summary":"Generated summary","tags":["memory/prayer","faith/psalm"]}',
              },
            },
          ],
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    );

    const result = await firstValueFrom(
      service.generateArticleMetadata({ content: 'Proxy-backed content' })
    );

    expect(result.title).toBe('Generated title');
    expect(result.summary).toBe('Generated summary');
    expect(result.tags).toEqual(['memory/prayer', 'faith/psalm']);
  });

  it('parses organized tag assignments for multiple articles', async () => {
    fetchSpy.and.resolveTo(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  assignments: [
                    { id: 'a-1', tags: ['faith/psalm', 'care/comfort'] },
                    { id: 'a-2', tags: ['memory/quote'] },
                  ],
                }),
              },
            },
          ],
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
    );

    const result = await firstValueFrom(
      service.organizeArticleTags([
        {
          id: 'a-1',
          title: 'Psalm 23',
          summary: 'Comfort and trust.',
          content: 'The Lord is my shepherd.',
          tags: ['faith/psalm'],
        },
        {
          id: 'a-2',
          title: 'Quote',
          summary: 'A short quote.',
          content: 'Stay humble.',
          tags: [],
        },
      ])
    );

    expect(result.assignments).toEqual([
      { id: 'a-1', tags: ['faith/psalm', 'care/comfort'] },
      { id: 'a-2', tags: ['memory/quote'] },
    ]);
  });
});
