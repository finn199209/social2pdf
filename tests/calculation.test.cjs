const assert = require('node:assert/strict');
const { calculate, monthIndex, parseSummaryMonths } = require('../js/calculation.js');
const row = (start='2025-01', end='2025-01', months=['1','0','1']) => ({start,end,unit:'虚构测试单位',months});
assert.deepEqual(calculate([row()]).totals,['1','0','1']);
assert.deepEqual(calculate([row('2024-12','2025-02',['3','2','0'])]).totals,['3','2','0']);
assert.equal(calculate([row(),row()]).overlaps.length,2);
assert.equal(calculate([row(),row('2025-02','2025-02')]).overlaps.length,0);
assert.equal(calculate([row(undefined,undefined,['000','0','0']),row()]).overlaps.length,0);
assert.deepEqual(calculate([row('2025-02','2025-02'),row()]).records.map(r=>r.start),['2025-01','2025-02']);
const huge = '9'.repeat(1000);
for (const value of ['2','999999','9007199254740992',huge]) {
  assert.throws(()=>calculate([row(undefined,undefined,[value,'0','0'])]), /0 至 1/);
}
for (const insurance of [0,1,2]) {
  const months=['0','0','0'];months[insurance]='4';
  assert.throws(()=>calculate([row('2024-12','2025-02',months)]), /0 至 3/);
  months[insurance]='3';
  assert.equal(calculate([row('2024-12','2025-02',months)]).totals[insurance],'3');
}
for (const value of ['-1','1.2','','1e3','１２',' 3']) assert.throws(()=>calculate([row(undefined,undefined,[value,'0','0'])]));
assert.throws(()=>calculate([]));
assert.throws(()=>calculate([row('2025-02','2025-01')]));
assert.throws(()=>monthIndex('2025-13'));
assert.throws(()=>calculate([{...row(),unit:' '}]));
assert.deepEqual(parseSummaryMonths(['128','79','74']),['128','79','74']);
assert.deepEqual(parseSummaryMonths(['0','00','000']),['0','0','0']);
assert.deepEqual(parseSummaryMonths(['9007199254740992',huge,'0']),['9007199254740992',huge,'0']);
for (const value of ['','-1','1.5','1e3','１２',' 3']) assert.throws(()=>parseSummaryMonths([value,'0','0']));
assert.throws(()=>parseSummaryMonths(['1','2']));
console.log('计算测试通过：明细跨度上限恢复、三险边界、跨年、重叠、排序及非法输入；截止行大数输入保持支持。');
