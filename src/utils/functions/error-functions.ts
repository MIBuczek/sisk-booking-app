/**
 * Message of a thrown value. `String(err)` keeps non-`Error` rejections readable, and
 * `JSON.stringify(err)` does not: `message`, `stack` and `name` are not enumerable.
 *
 * @param {unknown} err
 * @returns {String} Message of the error
 */
export const toErrorMessage = (err: unknown): string =>
   err instanceof Error ? err.message : String(err);

/**
 * Reports a failed store action. The user already sees the failure through the store, so this
 * only keeps the cause and its stack in the console. A reporting service would be wired here.
 *
 * @param {String} context Name of the action that failed
 * @param {unknown} err
 */
export const reportStoreError = (context: string, err: unknown): void => {
   // eslint-disable-next-line no-console
   console.error(`[${context}] ${toErrorMessage(err)}`, err);
};

/**
 * Reports a store condition the user cannot see, such as a defensive cap being reached.
 *
 * @param {String} context Name of the action that raised it
 * @param {String} message
 */
export const reportStoreWarning = (context: string, message: string): void => {
   // eslint-disable-next-line no-console
   console.warn(`[${context}] ${message}`);
};
