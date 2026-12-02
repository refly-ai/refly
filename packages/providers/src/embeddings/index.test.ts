import { afterEach, describe, expect, it, vi } from 'vitest';
import { getEmbeddings } from './index';

function mockFetch(): string[] {
  const urls: string[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation((async (url: any) => {
    urls.push(String(url));
    return new Response(
      JSON.stringify({ data: [{ index: 0, embedding: [0.1, 0.2], object: 'embedding' }] }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );
  }) as typeof fetch);
  return urls;
}

describe('getEmbeddings with an OpenAI-compatible preset', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the default OpenAI endpoint when no baseUrl is set', async () => {
    const urls = mockFetch();
    for (const baseUrl of [undefined, '']) {
      const embeddings = getEmbeddings(
        { providerKey: 'openai', apiKey: 'k', baseUrl } as any,
        {
          modelId: 'text-embedding-3-small',
          batchSize: 512,
        } as any,
      );
      await embeddings.embedQuery('hello');
    }
    expect(urls).toEqual([
      'https://api.openai.com/v1/embeddings',
      'https://api.openai.com/v1/embeddings',
    ]);
  });

  it('sends the request to the provider baseUrl', async () => {
    const urls = mockFetch();

    const embeddings = getEmbeddings(
      {
        providerKey: 'openai',
        apiKey: 'k',
        baseUrl: 'https://api.assetfeed.com/api/v1/models',
      },
      { modelId: 'assetfeed/assetfeed-embed-v1', batchSize: 64, dimensions: 1024 } as any,
    );
    await embeddings.embedQuery('hello');

    expect(urls[0]).toBe('https://api.assetfeed.com/api/v1/models/embeddings');
  });

  it('defaults the AssetFeed preset to 64 inputs per request and keeps an explicit batchSize', async () => {
    const sizes: number[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation((async (_url: any, init: any) => {
      const body = JSON.parse(init.body);
      sizes.push(body.input.length);
      return new Response(
        JSON.stringify({
          data: body.input.map((_: string, index: number) => ({
            index,
            embedding: [0.1],
            object: 'embedding',
          })),
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }) as typeof fetch);
    const provider = {
      providerKey: 'openai',
      apiKey: 'k',
      baseUrl: 'https://api.assetfeed.com/api/v1/models',
    } as any;
    const docs = Array.from({ length: 100 }, (_, i) => `doc ${i}`);
    const model = 'assetfeed/assetfeed-embed-v1';

    await getEmbeddings(provider, { modelId: model } as any).embedDocuments(docs);
    expect(sizes).toEqual([64, 36]);

    sizes.length = 0;
    await getEmbeddings(provider, { modelId: model, batchSize: 50 } as any).embedDocuments(docs);
    expect(sizes).toEqual([50, 50]);
  });
});
