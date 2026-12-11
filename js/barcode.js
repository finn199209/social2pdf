(function (root) {
  'use strict';

  // Code 39, numeric subset, narrow:wide = 1:3. Start/stop symbols are not
  // displayed in the caption. Encoding the personal identifier adds no URL.
  const patterns = Object.freeze({
    '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw',
    '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn',
    '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn',
    '9': 'nnwwnnwnn', '*': 'nwnnwnwnn'
  });

  function isValid(value) {
    return typeof value === 'string' && value.length === 18 && /^[0-9]{18}$/.test(value);
  }

  function encode(value) {
    if (!isValid(value)) throw new Error('个人记录编号须为 18 个半角数字。');
    const symbols = ['*', ...value, '*'];
    const quietZone = 10;
    let x = quietZone;
    const bars = [];
    symbols.forEach((symbol, symbolIndex) => {
      [...patterns[symbol]].forEach((part, index) => {
        const width = part === 'w' ? 3 : 1;
        if (index % 2 === 0) bars.push({ x, width });
        x += width;
      });
      if (symbolIndex < symbols.length - 1) x += 1;
    });
    return { value, symbols, bars, width: x + quietZone, height: 48 };
  }

  function render(value, doc) {
    const data = encode(value);
    const owner = doc || root.document;
    const svg = owner.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${data.width} ${data.height}`);
    svg.setAttribute('width', String(data.width * 2));
    svg.setAttribute('height', String(data.height * 2));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `个人记录条形码：${value}`);
    const title = owner.createElementNS(svg.namespaceURI, 'title');
    title.textContent = `个人记录编号 ${value}`;
    svg.append(title);
    const background = owner.createElementNS(svg.namespaceURI, 'rect');
    background.setAttribute('width', String(data.width));
    background.setAttribute('height', String(data.height));
    background.setAttribute('fill', '#fff');
    svg.append(background);
    for (const bar of data.bars) {
      const rect = owner.createElementNS(svg.namespaceURI, 'rect');
      rect.setAttribute('x', String(bar.x));
      rect.setAttribute('width', String(bar.width));
      rect.setAttribute('height', String(data.height));
      rect.setAttribute('fill', '#000');
      svg.append(rect);
    }
    return svg;
  }

  const api = Object.freeze({ isValid, encode, render });
  root.RecordBarcode = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
