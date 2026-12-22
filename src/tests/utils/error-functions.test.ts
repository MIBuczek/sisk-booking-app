import {describe, expect, it, vi} from 'vitest';
import {reportStoreError, toErrorMessage} from 'utils/functions/error-functions';

describe('toErrorMessage', () => {
   it('returns the message of an Error', () => {
      expect(toErrorMessage(new Error('Missing or insufficient permissions.'))).toBe(
         'Missing or insufficient permissions.'
      );
   });

   it('keeps a thrown string as it is', () => {
      expect(toErrorMessage('plain failure')).toBe('plain failure');
   });

   it('stringifies values that are not errors', () => {
      expect(toErrorMessage(null)).toBe('null');
      expect(toErrorMessage(undefined)).toBe('undefined');
      expect(toErrorMessage(42)).toBe('42');
   });

   it('is not JSON.stringify, which empties an Error', () => {
      expect(JSON.stringify(new Error('boom'))).toBe('{}');
      expect(toErrorMessage(new Error('boom'))).toBe('boom');
   });
});

describe('reportStoreError', () => {
   it('logs the action name, the message and the error itself', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const error = new Error('permission-denied');

      reportStoreError('addBooking', error);

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('[addBooking] permission-denied', error);
      spy.mockRestore();
   });
});
