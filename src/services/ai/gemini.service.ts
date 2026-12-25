import { GoogleGenAI, Type, type Schema } from '@google/genai';
import config from '../../config';
import CustomError from '../../helpers/CustomError';

export interface GeminiStructuredRequest {
  systemInstruction: string;
  contents: string;
  responseSchema: Schema;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface GeminiTokenUsage {
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface GeminiStructuredResponse {
  data: unknown;
  usage: GeminiTokenUsage;
}

export interface GeminiClientLike {
  models: {
    generateContent: (params: {
      model: string;
      contents: string;
      config?: Record<string, unknown>;
    }) => Promise<{
      text?: string;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        totalTokenCount?: number;
      };
    }>;
  };
}

let customClientOverride: GeminiClientLike | null = null;

/**
 * Allows tests to inject a deterministic mock Gemini client without network calls.
 */
export const setGeminiClientForTesting = (client: GeminiClientLike | null): void => {
  customClientOverride = client;
};

const getClient = (): GeminiClientLike => {
  if (customClientOverride) {
    return customClientOverride;
  }
  const apiKey = config.ai.geminiApiKey;
  if (!apiKey) {
    throw new CustomError(503, 'AI Autofill is currently unavailable because the AI provider is not configured.');
  }
  return new GoogleGenAI({ apiKey }) as unknown as GeminiClientLike;
};

const isTimeoutError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; message?: string; code?: string };
  const msg = (e.message || '').toLowerCase();
  return (
    e.name === 'AbortError' ||
    e.code === 'ABORT_ERR' ||
    e.code === 'ETIMEDOUT' ||
    msg.includes('aborted') ||
    msg.includes('timeout') ||
    msg.includes('timed out')
  );
};

const isQuotaOrRateLimitError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; statusCode?: number; code?: string | number; message?: string };
  const status = e.status ?? e.statusCode;
  const msg = (e.message || '').toLowerCase();
  return (
    status === 429 ||
    e.code === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
};

const isAuthOrConfigError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; statusCode?: number; message?: string };
  const status = e.status ?? e.statusCode;
  const msg = (e.message || '').toLowerCase();
  return (
    status === 401 ||
    status === 403 ||
    msg.includes('api key not valid') ||
    msg.includes('permission_denied')
  );
};

const isServiceUnavailableError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; statusCode?: number; code?: string | number; message?: string };
  const status = e.status ?? e.statusCode;
  const msg = (e.message || '').toLowerCase();
  return (
    status === 503 ||
    e.code === 503 ||
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('high demand')
  );
};

export const GeminiType = Type;

export const GeminiService = {
  async generateStructuredJsonWithUsage(
    req: GeminiStructuredRequest
  ): Promise<GeminiStructuredResponse> {
    const client = getClient();
    const timeoutMs = config.ai.geminiTimeoutMs;
    const controller = new AbortController();
    let timer: NodeJS.Timeout | undefined;

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new CustomError(504, 'AI request timed out. Please try again.'));
        }, timeoutMs);
      });

      const modelName = config.ai.geminiModel;
      const genConfig: Record<string, unknown> = {
        systemInstruction: req.systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: req.responseSchema,
        temperature: req.temperature ?? 0.2,
        maxOutputTokens: req.maxOutputTokens ?? config.ai.autofillMaxOutputTokens,
        abortSignal: controller.signal,
      };

      if (modelName.includes('2.5')) {
        genConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const apiPromise = client.models.generateContent({
        model: modelName,
        contents: req.contents,
        config: genConfig,
      });

      const response = await Promise.race([apiPromise, timeoutPromise]);
      const rawText = response?.text?.trim();

      if (!rawText) {
        throw new CustomError(502, 'AI provider returned an empty response. Please try again.');
      }

      const promptTokens = Number(response?.usageMetadata?.promptTokenCount) || 0;
      const outputTokens = Number(response?.usageMetadata?.candidatesTokenCount) || 0;
      const totalTokens =
        Number(response?.usageMetadata?.totalTokenCount) || promptTokens + outputTokens;

      try {
        return {
          data: JSON.parse(rawText),
          usage: {
            promptTokens,
            outputTokens,
            totalTokens,
          },
        };
      } catch {
        throw new CustomError(502, 'AI provider returned malformed JSON. Please try again.');
      }
    } catch (err: unknown) {
      if (err instanceof CustomError) {
        throw err;
      }
      if (isTimeoutError(err)) {
        throw new CustomError(504, 'AI request timed out. Please try again.');
      }
      if (isQuotaOrRateLimitError(err)) {
        throw new CustomError(429, 'AI provider quota or rate limit reached. Please try again later.');
      }
      if (isAuthOrConfigError(err)) {
        throw new CustomError(503, 'AI provider authentication failed. Please contact platform support.');
      }
      if (isServiceUnavailableError(err)) {
        throw new CustomError(503, 'AI provider is temporarily busy. Please try again in a few seconds.');
      }
      const errObj = err as { name?: string; status?: number; statusCode?: number; code?: string | number };
      console.error('[GeminiService] Request failed:', {
        name: errObj?.name || 'Error',
        status: errObj?.status ?? errObj?.statusCode,
        code: errObj?.code,
      });
      throw new CustomError(502, 'AI service failed to process the request. Please try again.');
    } finally {
      if (timer) clearTimeout(timer);
    }
  },

  async generateStructuredJson(req: GeminiStructuredRequest): Promise<unknown> {
    const res = await this.generateStructuredJsonWithUsage(req);
    return res.data;
  },

  async fetchGroundedProductContext(rawInput: string): Promise<string> {
    if (customClientOverride || !config.ai.geminiApiKey) return '';
    const snippet = rawInput.trim().slice(0, 350);
    if (!snippet) return '';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);

    try {
      const client = getClient();
      const response = await client.models.generateContent({
        model: config.ai.geminiModel,
        contents: `Find the real, verified technical specifications, datasheet facts, physical weight (in kg or grams), packaging unit (pc/box/set/pair/etc.), brand, and key features for this product from the web:\n\n${snippet}`,
        config: {
          systemInstruction:
            'You are a factual technical researcher. Search the web for exact manufacturer/datasheet specifications of the mentioned product. List all verified specs, dimensions, weight, unit, and features concisely as bullet points. Never invent prices or stock.',
          tools: [{ googleSearch: {} }],
          temperature: 0.1,
          maxOutputTokens: 1200,
          abortSignal: controller.signal,
        },
      });
      return response?.text?.trim() || '';
    } catch {
      return '';
    } finally {
      clearTimeout(timer);
    }
  },
};
