/* Lets node load the app's own .ts files when an import leaves the ".ts" off
   (the app's sources do; Vite fills it in). Used by scripts/ai/knowledge.mjs. */
export async function resolve(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (e) {
    if (spec.startsWith('.') && !/\.[a-z]+$/.test(spec)) return next(spec + '.ts', ctx);
    throw e;
  }
}
