(function (root) {
  'use strict';

  function render(data, owner) {
    const doc = owner || root.document;
    function element(tag, text, className) {
      const el = doc.createElement(tag);
      if (text !== undefined) el.textContent = text;
      if (className) el.className = className;
      return el;
    }
    function cell(tag, text, span, rows) {
      const el = formatted(tag, text);
      if (span) el.colSpan = span;
      if (rows) el.rowSpan = rows;
      return el;
    }
    function formatted(tag, value, className) {
      const el = element(tag, undefined, className);
      if (value === undefined) return el;
      // Match the reference's half-em advances for digits/date punctuation.
      // Other letters retain their natural advances so wide glyphs never overlap.
      const runs = String(value).match(/[0-9 .:\-]+|[^0-9 .:\-]+/g) || [];
      runs.forEach(run => {
        if (/^[0-9 .:\-]/.test(run)) {
          for (const char of run) el.append(element('span', char, 'record-ascii'));
        } else el.append(doc.createTextNode(run));
      });
      return el;
    }
    function columns(table, widths) {
      const group = element('colgroup');
      const total = widths.reduce((sum, width) => sum + width, 0);
      widths.forEach(width => {
        const col = element('col');
        col.style.width = `${width / total * 100}%`;
        group.append(col);
      });
      table.append(group);
    }
    // Widths measured in points from the reference PDF, including the dash column.
    const detailWidths = [46.98, 19.35, 49.06, 251.51, 49.75, 49.75, 49.75];
    const fragment = doc.createDocumentFragment();
    const main = element('section', undefined, 'record-main record-page');
    const heading = element('div', undefined, 'record-heading');
    const figure = element('figure', undefined, 'record-barcode');
    const svg = root.RecordBarcode.render(data.recordCode, doc);
    svg.setAttribute('preserveAspectRatio', 'none');
    const caption = element('figcaption');
    caption.append(element('span', data.recordCode, 'barcode-value'));
    figure.append(svg, caption);
    heading.append(figure, element('h1', '广东省社会保险个人参保证明'), element('p', '该参保人在广东省参加社会保险情况如下：', 'record-intro'));
    main.append(heading);

    const identity = element('table', undefined, 'identity-table');
    identity.setAttribute('aria-label', '个人信息');
    columns(identity, [46.98, 210.06, 109.86, 149.25]);
    const identityBody = element('tbody');
    const identityRow = element('tr');
    identityRow.append(cell('th', '姓名'), cell('td', data.name), cell('th', '证件号码'), cell('td', data.identity));
    const titleRow = element('tr');
    titleRow.append(cell('td', '参保险种情况', 4));
    identityBody.append(identityRow, titleRow);
    identity.append(identityBody);
    main.append(identity);

    const table = element('table', undefined, 'details-table');
    table.setAttribute('aria-label', '参保明细');
    columns(table, detailWidths);
    const thead = element('thead');
    const first = element('tr');
    first.append(cell('th', '参保起止时间', 3, 2), cell('th', '单位', 1, 2), cell('th', '参保险种', 3));
    const second = element('tr');
    ['养老', '工伤', '失业'].forEach(text => second.append(cell('th', text)));
    thead.append(first, second);
    const tbody = element('tbody', undefined, 'records-body');
    data.result.records.forEach(record => {
      const row = element('tr');
      [record.start.replace('-', ''), '－', record.end.replace('-', ''), record.unit, ...record.months].forEach((text, index) => {
        const className = ['month-start', 'month-separator', 'month-end', 'unit-cell'][index];
        const td = formatted('td', String(text), className);
        if (index === 1) td.replaceChildren(element('span', String(text), 'record-separator'));
        row.append(td);
      });
      tbody.append(row);
    });
    table.append(thead, tbody);
    const summaryBody = element('tbody', undefined, 'summary-table');
    summaryBody.setAttribute('aria-label', '截止时间及缴费月数合计');
    const sum = element('tr');
    sum.append(cell('th', '截止', 3));
    const label = '该参保人累计月数合计';
    const description = cell('td');
    description.className = 'summary-description';
    const summaryLine = element('div', undefined, 'summary-line');
    const generatedDate = formatted('span', data.generated.replace('T', ' '), 'record-date');
    for (const char of generatedDate.children) {
      if (char.textContent === '-') char.classList.add('record-date-hyphen');
    }
    summaryLine.append(generatedDate, element('span', `，${label}`, 'summary-total-label'));
    description.append(summaryLine);
    sum.append(description);
    data.summaryMonths.forEach(total => {
      const amount = cell('td');
      amount.className = 'summary-months';
      const paidMonths = formatted('span', total);
      const monthUnit = element('span', '个月', 'summary-month-unit');
      monthUnit.append(element('span', ',', 'record-ascii'));
      paidMonths.append(monthUnit);
      amount.append(element('span', '实际缴费'), paidMonths, formatted('span', '缓缴0个月'));
      sum.append(amount);
    });
    summaryBody.append(sum);
    table.append(summaryBody);
    main.append(table);

    const remarks = element('div', undefined, 'record-remarks');
    remarks.append(element('p', '备注：', 'remarks-title'));
    if (data.remarks) remarks.append(formatted('div', data.remarks, 'personal-remarks'));
    main.append(remarks);
    const footer = element('div', undefined, 'record-generation');
    footer.append(element('span', '证明机构名称（证明专用章）'), element('span', '证明时间'), generatedDate.cloneNode(true));
    main.append(footer);
    fragment.append(main);
    return fragment;
  }

  function preparePrint(container) {
    const page = container.querySelector('.record-main');
    const table = container.querySelector('.details-table');
    const rows = container.querySelector('.records-body');
    if (!page || !table || !rows) return;
    const contentBottom = rows.getBoundingClientRect().bottom - page.getBoundingClientRect().top;
    // A4 height minus the 22 mm bottom margin. Screen preview has the same
    // fixed paper width and top padding as print, so row wrapping matches.
    table.classList.toggle('details-fit-first-page', contentBottom <= 275 * 96 / 25.4);
  }

  root.RecordPreview = Object.freeze({ render, preparePrint });
})(window);
