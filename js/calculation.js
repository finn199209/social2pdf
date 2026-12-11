(function (root) {
  'use strict';

  function monthIndex(value) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value) || Number(value.slice(0, 4)) < 1) {
      throw Error('请选择有效的起止月份');
    }
    return Number(value.slice(0, 4)) * 12 + Number(value.slice(5)) - 1;
  }

  function monthCount(value, label) {
    if (typeof value !== 'string' || !/^[0-9]+$/.test(value)) throw Error(`${label}须为非负整数`);
    return BigInt(value);
  }

  function calculate(records) {
    if (!records.length) throw Error('请至少添加一条参保明细');
    const totals = [0n, 0n, 0n];
    const overlaps = new Set();
    const parsed = records.map((record, index) => {
      const start = monthIndex(record.start), end = monthIndex(record.end);
      if (end < start) throw Error(`第 ${index + 1} 条：结束月份不能早于开始月份`);
      const span = end - start + 1;
      if (!record.unit.trim()) throw Error(`第 ${index + 1} 条：请填写单位`);
      if (!Array.isArray(record.months) || record.months.length !== 3) throw Error(`第 ${index + 1} 条：请填写三险月数`);
      const months = record.months.map((value, insurance) => {
        const count = monthCount(value, `第 ${index + 1} 条实际缴费月数`);
        if (count > BigInt(span)) throw Error(`第 ${index + 1} 条：实际缴费月数须为 0 至 ${span} 的整数`);
        totals[insurance] += count;
        return count.toString();
      });
      return { ...record, months, startIndex: start, endIndex: end };
    });
    parsed.forEach((a, index) => parsed.slice(index + 1).forEach(b => {
      if (a.startIndex <= b.endIndex && b.startIndex <= a.endIndex) {
        a.months.forEach((value, insurance) => {
          if (value !== '0' && b.months[insurance] !== '0') overlaps.add(insurance);
        });
      }
    }));
    return {
      totals: totals.map(value => value.toString()),
      overlaps: [...overlaps],
      records: parsed.sort((a, b) => a.startIndex - b.startIndex)
    };
  }

  function parseSummaryMonths(values) {
    if (!Array.isArray(values) || values.length !== 3) throw Error('请填写三险的截止行实际缴费月数');
    const names = ['养老', '工伤', '失业'];
    return values.map((value, index) => monthCount(value, `${names[index]}保险截止行实际缴费月数`).toString());
  }

  const api = Object.freeze({ monthIndex, calculate, parseSummaryMonths });
  root.RecordMath = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
