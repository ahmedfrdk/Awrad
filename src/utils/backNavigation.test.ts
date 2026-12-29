import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  dispatchHardwareBack,
  getBackHandlerCount,
  registerBackHandler,
} from './backNavigation';

describe('backNavigation LIFO stack', () => {
  it('runs the most recently registered handler first and unsubscribes cleanly', () => {
    const order: string[] = [];
    const unsub1 = registerBackHandler(() => {
      order.push('outer');
      return true;
    });
    const unsub2 = registerBackHandler(() => {
      order.push('inner');
      return true;
    });

    assert.equal(getBackHandlerCount(), 2);
    const handled1 = dispatchHardwareBack(() => {
      order.push('fallback');
      return false;
    });
    assert.equal(handled1, true);
    assert.deepEqual(order, ['inner']);

    unsub2();
    const handled2 = dispatchHardwareBack(() => {
      order.push('fallback');
      return false;
    });
    assert.equal(handled2, true);
    assert.deepEqual(order, ['inner', 'outer']);

    unsub1();
    assert.equal(getBackHandlerCount(), 0);
  });

  it('falls through when a handler returns false', () => {
    const order: string[] = [];
    const unsub1 = registerBackHandler(() => {
      order.push('pass-through');
      return false;
    });

    const handled = dispatchHardwareBack(() => {
      order.push('fallback');
      return true;
    });
    assert.equal(handled, true);
    assert.deepEqual(order, ['pass-through', 'fallback']);
    unsub1();
  });

  it('returns false when no handler or fallback handles back at app root', () => {
    assert.equal(getBackHandlerCount(), 0);
    const handled = dispatchHardwareBack(() => false);
    assert.equal(handled, false);
  });
});
