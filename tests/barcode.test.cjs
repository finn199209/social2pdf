'use strict';
const assert = require('node:assert/strict');
const { isValid, encode } = require('../js/barcode.js');
const value = '000102030405060708';
const result = encode(value);
assert.equal(result.value, value);
assert.deepEqual(result.symbols, ['*', ...value, '*']);
assert.equal(result.width, 339);
assert.equal(result.bars.length, 100);
assert.deepEqual(result.bars.slice(0, 5), [
  { x: 10, width: 1 }, { x: 14, width: 1 }, { x: 16, width: 3 },
  { x: 20, width: 3 }, { x: 24, width: 1 }
]);
assert.ok(result.bars.every(bar => bar.width === 1 || bar.width === 3));
assert.equal(result.bars.filter(bar => bar.width === 1).length, 60);
assert.equal(result.bars.filter(bar => bar.width === 3).length, 40);
const last = result.bars.at(-1);
assert.equal(result.width - last.x - last.width, 10);
assert.notDeepEqual(encode('999999999999999999').bars, result.bars);
for (const invalid of ['', '123', '1234567890123456789', '１２３４５６７８９０１２３４５６７８', '00010203040506070a', ' 00102030405060708', value+'\n', 123456789012345678, null]) {
  assert.equal(isValid(invalid), false);
  assert.throws(() => encode(invalid), /18/);
}
console.log('Code39 测试通过：前导零、起止符、100条黑条、1:3条宽、静区、编码变化及非法输入。');
