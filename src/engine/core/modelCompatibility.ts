/** Provider/model-specific request normalisation required by current APIs. */
import { LanguageModelMiddleware } from 'ai';

/** Gemini models that choose their own sampling configuration. */
const GEMINI_FIXED_SAMPLING_PREFIXES = ['gemini-3.7', 'gemini-3.8', 'gemini-4'];

/**
 * Some frontier APIs choose their own sampling configuration and reject the
 * generic knobs our agent frontmatter may supply. Keep the policy beside the
 * provider boundary so every agent and both generate/stream paths behave alike.
 */
export function modelCompatibilityMiddleware(
  provider: string,
  modelId: string
): LanguageModelMiddleware {
  return {
    specificationVersion: 'v3',
    transformParams: async ({ params }) => {
      const fixedSampling =
        // Every current Claude model rejects temperature/top_p/top_k with a 400.
        provider === 'anthropic' ||
        (provider === 'google' &&
          GEMINI_FIXED_SAMPLING_PREFIXES.some((prefix) => modelId.startsWith(prefix))) ||
        (provider === 'kimi' && modelId.startsWith('kimi-'));
      if (!fixedSampling) {
        return params;
      }
      const transformed = { ...params };
      delete transformed.temperature;
      delete transformed.topP;
      delete transformed.topK;
      return transformed;
    },
  };
}
