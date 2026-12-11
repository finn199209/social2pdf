'use strict';
const $=id=>document.getElementById(id);
let rowNumber=0;
function node(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
function localNow(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}
function session(value){try{if(value===undefined)return sessionStorage.getItem(APP_CONFIG.sessionKey)==='yes';if(value)sessionStorage.setItem(APP_CONFIG.sessionKey,'yes');else sessionStorage.removeItem(APP_CONFIG.sessionKey);}catch{}return false;}
function invalidate(){document.body.classList.remove('print-ready');$('preview-section').hidden=true;$('preview').replaceChildren();}
function addRow(){const field=node('fieldset',undefined,'record-row');field.append(node('legend',`明细 ${++rowNumber}`));const grid=node('div',undefined,'row-grid');[['start','参保开始月份','month'],['end','参保结束月份','month'],['unit','单位','text'],['pension','养老保险 · 实际缴费月数','count'],['injury','工伤保险 · 实际缴费月数','count'],['unemployment','失业保险 · 实际缴费月数','count']].forEach(([key,title,type])=>{const label=node('label',title,key==='unit'?'unit':undefined),input=node('input');input.type=type==='count'?'number':type;input.dataset.key=key;input.required=true;if(type==='count'){input.min='0';input.step='1';input.value='0';}if(type==='text')input.maxLength=500;label.append(input);grid.append(label);});const remove=node('button','删除此条','secondary remove');remove.type='button';remove.addEventListener('click',()=>{field.remove();invalidate();});field.append(grid,remove);$('rows').append(field);invalidate();}
function showWorkspace(){ $('login').hidden=true;$('workspace').hidden=false;$('password').value='';$('generated').value=localNow();if(!$('rows').children.length)addRow();}
$('login-form').addEventListener('submit',e=>{e.preventDefault();if($('password').value!==APP_CONFIG.password){$('login-error').textContent='密码错误，请重新输入。';return;}$('login-error').textContent='';session(true);showWorkspace();});
$('logout').addEventListener('click',()=>{session(false);$('record-form').reset();$('rows').replaceChildren();rowNumber=0;invalidate();$('code').value='';$('code-message').textContent='';$('form-error').textContent='';$('workspace').hidden=true;$('login').hidden=false;$('password').focus();});
function validCode(){return /^[0-9]{18}$/.test($('code').value);}
$('code').addEventListener('input',()=>{$('code-message').textContent=validCode()?'格式正确，真实性请到官方平台核验。':'请输入恰好 18 个半角数字，保留前导零。';});
$('copy-code').addEventListener('click',async()=>{if(!validCode()){$('code-message').textContent='编码须为 18 个半角数字。';return;}try{await navigator.clipboard.writeText($('code').value);$('code-message').textContent='编码已复制。';}catch{$('code').focus();$('code').select();$('code-message').textContent='浏览器未允许自动复制，已选中编码，请手动复制。';}});
$('add-row').addEventListener('click',addRow);$('record-form').addEventListener('input',invalidate);
function validDate(value){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return false;const d=new Date(value);return !Number.isNaN(d.getTime())&&`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`===value;}
function generate() {
  invalidate();
  $('form-error').textContent = '';
  if (!$('record-form').reportValidity()) return false;
  try {
    const name = $('name').value.trim(), identity = $('identity').value.trim();
    if (!name || !identity) throw Error('姓名及证件号码不能只包含空格');
    if (!validDate($('generated').value)) throw Error('请选择有效的记录生成时间');
    const records = [...$('rows').children].map(row => {
      const value = key => row.querySelector(`[data-key="${key}"]`).value;
      return { start: value('start'), end: value('end'), unit: value('unit').trim(), months: ['pension', 'injury', 'unemployment'].map(value) };
    });
    if ($('remarks').value.length > 10000) throw Error('个人备注最多填写10000字');
    const result = RecordMath.calculate(records);
    const summaryMonths = RecordMath.parseSummaryMonths(['summary-pension', 'summary-injury', 'summary-unemployment'].map(id => $(id).value));
    const content = RecordPreview.render({ name, identity, result, summaryMonths, remarks: $('remarks').value, recordCode: $('record-code').value, generated: $('generated').value });
    $('preview').replaceChildren(content);
    $('preview-section').hidden = false;
    document.body.classList.add('print-ready');
    RecordPreview.preparePrint($('preview'));
    return true;
  } catch (error) {
    $('form-error').textContent = error.message;
    return false;
  }
}
$('record-form').addEventListener('submit',e=>{e.preventDefault();if(generate())$('preview-section').scrollIntoView({behavior:'smooth'});});$('print').addEventListener('click',()=>{if(generate())window.print();});
if(session())showWorkspace();
