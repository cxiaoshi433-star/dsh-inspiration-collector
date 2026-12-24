/**
 * Host half: runs one-shot keyword extraction through DSH's configured LLM
 * service, using the user's current DeepSeek selection. The note text is the
 * only user content sent; it is never logged here and no audio is involved.
 */
import { RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { SYSTEM_PROMPT, extractionPrompt, failureMessage, parseExtraction } from './extraction.js';

export const inject = ['llm', 'agentDefaultModel'];

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods';

/** Host service exposed to the browser as inspirationCollector/extract. */
export class InspirationExtractionService extends TypertRemoteService {
  constructor(ctx) {
    super(ctx, 'inspirationCollector', { namespace: 'inspirationCollector' });
  }

  /**
   * Extract one theme and supporting keywords from a single note.
   * The Gateway injects the final AbortSignal for this cancellation-aware method.
   */
  async extract(text, signal) {
    try {
      if (typeof text !== 'string' || text.trim() === '') throw new Error('没有可提炼的笔记文字。');
      const note = text.trim();
      const selection = this.ctx.agentDefaultModel.currentSelection();
      if (!selection || typeof selection.provider !== 'string' || !/deepseek/i.test(selection.provider)) {
        throw new Error('自动提炼需要 DeepSeek 模型；请先在 DSH 里选择 DeepSeek 账号模型。');
      }
      let raw = '';
      let finishKind = '';
      let failure;
      const stream = this.ctx.llm.stream({
        provider: selection.provider,
        model: selection.model,
        reasoningEffort: 'off',
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: [{ type: 'text', text: extractionPrompt(note) }] }],
        temperature: 0.2,
        maxTokens: 320,
        signal,
      });
      for await (const chunk of stream) {
        if (chunk.type === 'text-delta') raw += chunk.text;
        else if (chunk.type === 'finish') {
          finishKind = chunk.reason.kind;
          if (chunk.reason.kind === 'error' || chunk.reason.kind === 'aborted') failure = chunk.reason.failure;
        }
      }
      if (finishKind === 'error' || finishKind === 'aborted') {
        if (failure && failure.code === 'ABORTED') throw new Error('自动提炼已取消。');
        console.warn('[inspiration-collector] keyword extraction failed:', failure && failure.code);
        throw new Error(failureMessage(failure));
      }
      if (finishKind === 'tool-calls') throw new Error('模型返回了意外内容，请重试。');
      if (raw.trim() === '') throw new Error('模型没有返回关键词，请重试。');
      return parseExtraction(raw, note);
    } catch (error) {
      if (signal && signal.aborted) throw error;
      if (error instanceof RemoteError) throw error;
      const message = error && error.message ? String(error.message) : '自动提炼暂时不可用，请稍后重试。';
      throw new RemoteError('inspiration-collector/extraction-failed', message, {});
    }
  }
}

// Plain-JavaScript form of the standard @Remote marker used by generated DSH
// services. The Gateway's source-mode dispatch reads this marker on the
// constructed service and exposes inspirationCollector/extract to the Client.
Object.defineProperty(InspirationExtractionService.prototype, REMOTE_METHOD_DESCRIPTOR, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([Object.freeze({
      method: 'extract',
      invocation: Object.freeze({ kind: 'direct' }),
    })]),
  }),
});

export function apply(ctx) {
  new InspirationExtractionService(ctx);
}
