import { describe, expect, it } from 'vitest';
import { modelCompatibilityMiddleware } from '../src/engine/core/modelCompatibility';

describe('modelCompatibilityMiddleware', () => {
  it.each(['gemini-3.7-flash', 'gemini-3.8-flash', 'gemini-4-carbon'])(
    'removes sampling parameters for %s',
    async (modelId) => {
      const transform = modelCompatibilityMiddleware('google', modelId).transformParams!;
      const params = await transform({
        type: 'generate',
        params: {
          prompt: [],
          temperature: 0.1,
          topP: 0.8,
          topK: 40,
        },
        model: {} as never,
      });
      expect(params.temperature).toBeUndefined();
      expect(params.topP).toBeUndefined();
      expect(params.topK).toBeUndefined();
    }
  );

  it('removes sampling parameters for Claude models', async () => {
    const transform = modelCompatibilityMiddleware('anthropic', 'claude-opus-5-5')
      .transformParams!;
    const params = await transform({
      type: 'generate',
      params: { prompt: [], temperature: 0.1, topP: 0.8, topK: 40 },
      model: {} as never,
    });
    expect(params.temperature).toBeUndefined();
    expect(params.topP).toBeUndefined();
    expect(params.topK).toBeUndefined();
  });

  it('removes fixed sampling parameters for Kimi frontier models', async () => {
    const transform = modelCompatibilityMiddleware('kimi', 'kimi-k3').transformParams!;
    const params = await transform({
      type: 'generate',
      params: { prompt: [], temperature: 0.1, topP: 0.8, topK: 40 },
      model: {} as never,
    });
    expect(params.temperature).toBeUndefined();
    expect(params.topP).toBeUndefined();
    expect(params.topK).toBeUndefined();
  });

  it('leaves other models unchanged', async () => {
    const transform = modelCompatibilityMiddleware('google', 'gemini-3.5-flash-lite')
      .transformParams!;
    const original = { prompt: [], temperature: 0.1 };
    const params = await transform({
      type: 'stream',
      params: original,
      model: {} as never,
    });
    expect(params).toBe(original);
  });
});
