// ============================================================
// SMT ENTERPRISES - COMPLETE BUSINESS SUITE v2.0
// Exact document format matching provided sample
// ============================================================

let db = {
  quotations: [], invoices: [], challans: [], purchases: [],
  customers: [], items: [],
  quotCounter: 1001, invCounter: 1001, challanCounter: 424, poCounter: 2001,
  settings: {
    name: 'SMT Enterprises', gstin: '33AAACE4784E1ZU', pan: 'BPKPG2004Q',
    phone: '9025024755', email: 'smtfire191@gmail.com',
    address: '26/13 R V L WEST COLONY, UPPILIPALAYAM, SINGANALLUR, COIMBATORE, 641 005, Tamil Nadu',
    city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641005',
    bank: 'State Bank of India', acc: '123456789012', ifsc: 'SBIN0001234'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  loadSettingsToForm();
  refreshAll();
  setToday('q-date'); setToday('q-valid');
  setToday('i-date'); setToday('i-due');
  setToday('ch-date'); setToday('po-date'); setToday('po-exp-del');
});

// ============ NAVIGATION ============
function nav(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('screen-' + screenId).classList.add('active');
  const link = document.querySelector(`.nav-link[onclick="nav('${screenId}')"]`);
  if (link) link.classList.add('active');
  document.getElementById('topbar-screen-title').textContent =
    {dashboard:'Dashboard',quotations:'Quotations',invoices:'Invoices',challan:'Delivery Challan',
     purchase:'Purchases',customers:'Customers',items:'Items',reports:'Reports',settings:'Settings'}[screenId]||'';
  closeSidebar();
  if (screenId === 'dashboard') refreshDashboard();
  if (screenId === 'reports') showReport('invoice-register', document.querySelector('.rtab'));
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('show');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('show');
}
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }
document.addEventListener('click', e => { if (e.target.classList.contains('modal')) e.target.classList.remove('show'); });

// ============ DASHBOARD ============
function refreshDashboard() {
  const invTotal = db.invoices.reduce((s,i)=>s+i.total,0);
  const paid = db.invoices.filter(i=>i.status==='paid').reduce((s,i)=>s+i.total,0);
  const quotTotal = db.quotations.reduce((s,q)=>s+q.total,0);
  const poTotal = db.purchases.reduce((s,p)=>s+p.total,0);
  document.getElementById('dash-stats').innerHTML = `
    <div class="stat-card"><div class="stat-icon">🧾</div><div class="stat-label">Total Revenue</div><div class="stat-value">${fmt(invTotal)}</div><div class="stat-meta">${db.invoices.length} invoices</div></div>
    <div class="stat-card green"><div class="stat-icon">✅</div><div class="stat-label">Collected</div><div class="stat-value">${fmt(paid)}</div><div class="stat-meta">Paid invoices</div></div>
    <div class="stat-card orange"><div class="stat-icon">⏳</div><div class="stat-label">Pending</div><div class="stat-value">${fmt(invTotal-paid)}</div><div class="stat-meta">Unpaid</div></div>
    <div class="stat-card purple"><div class="stat-icon">📄</div><div class="stat-label">Quotations</div><div class="stat-value">${fmt(quotTotal)}</div><div class="stat-meta">${db.quotations.length} quotes</div></div>
    <div class="stat-card red"><div class="stat-icon">🛒</div><div class="stat-label">Purchases</div><div class="stat-value">${fmt(poTotal)}</div><div class="stat-meta">${db.purchases.length} POs</div></div>`;
  document.getElementById('dash-inv-body').innerHTML = db.invoices.slice(-5).reverse().map(inv=>`
    <tr><td><strong>INV-${inv.number}</strong></td><td>${inv.customer}</td><td>${fmt(inv.total)}</td>
    <td><span class="badge badge-${inv.status}">${inv.status.toUpperCase()}</span></td></tr>
  `).join('')||`<tr><td colspan="4" class="no-data">No invoices yet</td></tr>`;
  document.getElementById('dash-quot-body').innerHTML = db.quotations.slice(-5).reverse().map(q=>`
    <tr><td><strong>QT-${q.number}</strong></td><td>${q.customer}</td><td>${fmt(q.total)}</td>
    <td><span class="badge badge-${q.status}">${q.status.toUpperCase()}</span></td></tr>
  `).join('')||`<tr><td colspan="4" class="no-data">No quotations yet</td></tr>`;
}

// ============ ITEM ROW (Shared) ============
function addItemRow(tbodyId, prefix) {
  const tbody = document.getElementById(tbodyId);
  const rowIdx = tbody.children.length;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td style="width:30px;color:#9ca3af;font-size:11px;">${rowIdx+1}</td>
    <td><select class="form-input item-name-select" onchange="fillItemDetails(this,'${prefix}')">
      <option value="">-- Select Item --</option>
      ${db.items.map(it=>`<option value="${it.code}" data-price="${it.price}" data-unit="${it.unit}" data-hsn="${it.hsn||''}" data-gst="${it.gst}" data-desc="${it.desc||''}">${it.name}</option>`).join('')}
    </select></td>
    <td><input type="text" class="form-input item-hsn" readonly style="width:80px;background:#f8fafc;"></td>
    <td><input type="text" class="form-input item-desc-input" placeholder="Description" style="min-width:100px;"></td>
    <td><input type="number" class="form-input item-qty" value="1" min="0" step="0.01" style="width:70px;" oninput="calcRowAmt(this,'${prefix}')"></td>
    <td><input type="text" class="form-input item-unit" readonly style="width:60px;background:#f8fafc;"></td>
    <td><input type="number" class="form-input item-rate" value="0" step="0.01" style="width:90px;" oninput="calcRowAmt(this,'${prefix}')"></td>
    <td><input type="number" class="form-input item-disc" value="0" min="0" max="100" step="0.1" style="width:60px;" oninput="calcRowAmt(this,'${prefix}')"></td>
    <td><select class="form-input item-gst-sel" style="width:70px;" onchange="calcRowAmt(this,'${prefix}')">
      <option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18" selected>18%</option><option value="28">28%</option>
    </select></td>
    <td><input type="text" class="form-input item-amount" readonly style="width:100px;background:#f8fafc;color:#2563eb;font-weight:700;"></td>
    <td><button type="button" class="btn btn-danger btn-sm" onclick="this.closest('tr').remove();calcTotals('${prefix}')">✕</button></td>`;
  tbody.appendChild(tr);
}

function fillItemDetails(select, prefix) {
  const opt = select.options[select.selectedIndex];
  const tr = select.closest('tr');
  tr.querySelector('.item-hsn').value = opt.dataset.hsn||'';
  tr.querySelector('.item-rate').value = opt.dataset.price||0;
  tr.querySelector('.item-unit').value = opt.dataset.unit||'';
  tr.querySelector('.item-desc-input').value = opt.dataset.desc||'';
  if(opt.dataset.gst) tr.querySelector('.item-gst-sel').value = opt.dataset.gst;
  calcRowAmt(select, prefix);
}

function calcRowAmt(el, prefix) {
  const tr = el.closest('tr');
  const qty = parseFloat(tr.querySelector('.item-qty').value)||0;
  const rate = parseFloat(tr.querySelector('.item-rate').value)||0;
  const disc = parseFloat(tr.querySelector('.item-disc').value)||0;
  const gst = parseFloat(tr.querySelector('.item-gst-sel').value)||0;
  const base = qty*rate;
  const discAmt = base*disc/100;
  const taxable = base-discAmt;
  const gstAmt = taxable*gst/100;
  tr.querySelector('.item-amount').value = (taxable+gstAmt).toFixed(2);
  calcTotals(prefix);
}

function calcTotals(prefix) {
  let sub=0, discT=0, taxable=0, gstT=0, grand=0;
  const tbodyId = prefix==='q'?'q-items-body':'i-items-body';
  document.querySelectorAll(`#${tbodyId} tr`).forEach(tr=>{
    const qty=parseFloat(tr.querySelector('.item-qty')?.value)||0;
    const rate=parseFloat(tr.querySelector('.item-rate')?.value)||0;
    const disc=parseFloat(tr.querySelector('.item-disc')?.value)||0;
    const gst=parseFloat(tr.querySelector('.item-gst-sel')?.value)||0;
    const base=qty*rate; const dA=base*disc/100; const tax=base-dA; const gA=tax*gst/100;
    sub+=base; discT+=dA; taxable+=tax; gstT+=gA; grand+=tax+gA;
  });
  setText(`${prefix}-sub`,fmt(sub)); setText(`${prefix}-disc`,fmt(discT));
  setText(`${prefix}-taxable`,fmt(taxable)); setText(`${prefix}-gst-amt`,fmt(gstT));
  setText(`${prefix}-total`,fmt(grand));
}

function getItemRows(tbodyId) {
  const rows=[];
  document.querySelectorAll(`#${tbodyId} tr`).forEach(tr=>{
    const sel=tr.querySelector('.item-name-select');
    const name=sel?.options[sel.selectedIndex]?.text||'';
    if(!name||name==='-- Select Item --') return;
    const qty=parseFloat(tr.querySelector('.item-qty')?.value)||0;
    const rate=parseFloat(tr.querySelector('.item-rate')?.value)||0;
    const disc=parseFloat(tr.querySelector('.item-disc')?.value)||0;
    const gstPct=parseFloat(tr.querySelector('.item-gst-sel')?.value)||0;
    if(qty){
      const base=qty*rate; const discAmt=base*disc/100; const taxable=base-discAmt;
      const gstAmt=taxable*gstPct/100;
      rows.push({name,code:sel.value,hsn:tr.querySelector('.item-hsn')?.value||'',
        desc:tr.querySelector('.item-desc-input')?.value||'',qty,
        unit:tr.querySelector('.item-unit')?.value||'',rate,disc,gstPct,
        base,discAmt,taxable,gstAmt,total:taxable+gstAmt});
    }
  });
  return rows;
}

function calcFromRows(items) {
  return items.reduce((acc,it)=>({
    subtotal:acc.subtotal+it.base, discTotal:acc.discTotal+it.discAmt,
    taxable:acc.taxable+it.taxable, gstTotal:acc.gstTotal+it.gstAmt,
    total:acc.total+it.total
  }),{subtotal:0,discTotal:0,taxable:0,gstTotal:0,total:0});
}

// ============ QUOTATION ============
function openQuotModal() {
  document.getElementById('q-number').value='QT-'+db.quotCounter;
  setToday('q-date'); setToday('q-valid');
  fillDropdown('q-customer',db.customers);
  document.getElementById('q-items-body').innerHTML='';
  ['q-subject','q-delivery','q-notes','q-pay-terms','q-cust-gstin'].forEach(id=>document.getElementById(id).value='');
  calcTotals('q'); addItemRow('q-items-body','q'); openModal('quot-modal');
}

function saveQuot(status) {
  const customer=document.getElementById('q-customer').value;
  if(!customer){alert('Select customer');return;}
  const items=getItemRows('q-items-body');
  if(!items.length){alert('Add at least one item');return;}
  const totals=calcFromRows(items);
  db.quotations.push({number:db.quotCounter++,customer,date:val('q-date'),valid:val('q-valid'),
    subject:val('q-subject'),delivery:val('q-delivery'),custGstin:val('q-cust-gstin'),
    payTerms:val('q-pay-terms'),notes:val('q-notes'),items,...totals,status});
  saveState(); closeModal('quot-modal'); refreshQuotations(); alert('✅ Quotation saved!');
}

function saveAndPreview(type) {
  if(type==='quot'){saveQuot('approved');setTimeout(()=>previewDoc('quot',db.quotations.length-1),150);}
  else if(type==='inv'){saveInv('pending');setTimeout(()=>previewDoc('inv',db.invoices.length-1),150);}
  else if(type==='challan'){saveChallan();setTimeout(()=>previewDoc('challan',db.challans.length-1),150);}
}

function refreshQuotations(data) {
  const list=data||db.quotations;
  document.getElementById('quot-tbody').innerHTML=list.length?list.map(q=>`
    <tr><td><strong>QT-${q.number}</strong></td><td>${q.customer}</td><td>${fmt(q.total)}</td><td>${q.date}</td>
    <td><span class="badge badge-${q.status}">${q.status.toUpperCase()}</span></td>
    <td><div class="btn-group">
      <button class="btn btn-sm btn-info" onclick="previewDoc('quot',${db.quotations.indexOf(q)})">View</button>
      <button class="btn btn-sm btn-success" onclick="convertToInvoice(${db.quotations.indexOf(q)})">→ Invoice</button>
      <button class="btn btn-sm btn-danger" onclick="delRec('quotations',${db.quotations.indexOf(q)},refreshQuotations)">Del</button>
    </div></td></tr>`).join(''):`<tr><td colspan="6" class="no-data">No quotations yet</td></tr>`;
}

function filterQuot() {
  const s=val('quot-search').toLowerCase(); const f=val('quot-filter');
  refreshQuotations(db.quotations.filter(q=>(q.customer.toLowerCase().includes(s)||`QT-${q.number}`.toLowerCase().includes(s))&&(!f||q.status===f)));
}

function convertToInvoice(idx) {
  const q=db.quotations[idx];
  db.invoices.push({number:db.invCounter++,customer:q.customer,date:today(),due:'',po:'',pos:'',
    custGstin:q.custGstin,payTerms:q.payTerms,notes:`Ref: QT-${q.number}`,
    items:q.items,subtotal:q.subtotal,discTotal:q.discTotal,taxable:q.taxable,
    gstTotal:q.gstTotal,total:q.total,status:'pending'});
  saveState(); refreshInvoices();
  alert(`✅ Invoice INV-${db.invCounter-1} created from QT-${q.number}!`); nav('invoices');
}

// ============ INVOICE ============
function openInvModal() {
  document.getElementById('i-number').value='INV-'+db.invCounter;
  setToday('i-date'); setToday('i-due');
  fillDropdown('i-customer',db.customers);
  document.getElementById('i-items-body').innerHTML='';
  ['i-cust-gstin','i-po','i-notes','i-pay-terms'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('i-pos').value=db.settings.state;
  calcTotals('i'); addItemRow('i-items-body','i'); openModal('inv-modal');
}

function saveInv(status) {
  const customer=document.getElementById('i-customer').value;
  if(!customer){alert('Select customer');return;}
  const items=getItemRows('i-items-body');
  if(!items.length){alert('Add at least one item');return;}
  const totals=calcFromRows(items);
  db.invoices.push({number:db.invCounter++,customer,date:val('i-date'),due:val('i-due'),
    po:val('i-po'),pos:val('i-pos'),custGstin:val('i-cust-gstin'),
    payTerms:val('i-pay-terms'),notes:val('i-notes'),items,...totals,status});
  saveState(); closeModal('inv-modal'); refreshInvoices(); alert('✅ Invoice saved!');
}

function refreshInvoices(data) {
  const list=data||db.invoices;
  document.getElementById('inv-tbody').innerHTML=list.length?list.map(inv=>`
    <tr><td><strong>INV-${inv.number}</strong></td><td>${inv.customer}</td><td>${fmt(inv.total)}</td><td>${inv.date}</td>
    <td><span class="badge badge-${inv.status}">${inv.status.toUpperCase()}</span></td>
    <td><div class="btn-group">
      <button class="btn btn-sm btn-info" onclick="previewDoc('inv',${db.invoices.indexOf(inv)})">View</button>
      <button class="btn btn-sm btn-success" onclick="markPaid(${db.invoices.indexOf(inv)})">${inv.status==='paid'?'Unpaid':'Mark Paid'}</button>
      <button class="btn btn-sm btn-danger" onclick="delRec('invoices',${db.invoices.indexOf(inv)},refreshInvoices)">Del</button>
    </div></td></tr>`).join(''):`<tr><td colspan="6" class="no-data">No invoices yet</td></tr>`;
}

function markPaid(idx) {
  db.invoices[idx].status=db.invoices[idx].status==='paid'?'pending':'paid';
  saveState(); refreshInvoices(); refreshDashboard();
}

function filterInv() {
  const s=val('inv-search').toLowerCase(); const f=val('inv-filter');
  refreshInvoices(db.invoices.filter(inv=>(inv.customer.toLowerCase().includes(s)||`INV-${inv.number}`.toLowerCase().includes(s))&&(!f||inv.status===f)));
}

// ============ CHALLAN ============
function openChallanModal() {
  document.getElementById('ch-number').value='DC-'+db.challanCounter;
  setToday('ch-date');
  fillDropdown('ch-customer',db.customers);
  document.getElementById('ch-items-body').innerHTML='';
  ['ch-notes','ch-vehicle','ch-driver','ch-inv-ref','ch-deliv-addr'].forEach(id=>document.getElementById(id).value='');
  addChallanRow(); openModal('challan-modal');
}

function addChallanRow() {
  const tbody=document.getElementById('ch-items-body');
  const tr=document.createElement('tr');
  tr.innerHTML=`
    <td style="color:#9ca3af;font-size:11px;">${tbody.children.length+1}</td>
    <td><select class="form-input" onchange="fillChallanItem(this)" style="min-width:130px;">
      <option value="">-- Select Item --</option>
      ${db.items.map(it=>`<option value="${it.name}" data-unit="${it.unit}" data-desc="${it.desc||''}">${it.name}</option>`).join('')}
    </select></td>
    <td><input type="text" class="form-input" placeholder="Description" style="min-width:120px;"></td>
    <td><input type="number" class="form-input" value="1" style="width:70px;"></td>
    <td><input type="text" class="form-input" style="width:60px;background:#f8fafc;" readonly placeholder="Unit"></td>
    <td><input type="text" class="form-input" placeholder="Remarks" style="min-width:100px;"></td>
    <td><button type="button" class="btn btn-danger btn-sm" onclick="this.closest('tr').remove()">✕</button></td>`;
  tbody.appendChild(tr);
}

function fillChallanItem(sel) {
  const opt=sel.options[sel.selectedIndex];
  const tr=sel.closest('tr');
  tr.querySelectorAll('input')[1].value=opt.dataset.desc||'';
  tr.querySelectorAll('input')[3].value=opt.dataset.unit||'';
}

function saveChallan() {
  const customer=document.getElementById('ch-customer').value;
  if(!customer){alert('Select customer');return;}
  const items=[];
  document.querySelectorAll('#ch-items-body tr').forEach(tr=>{
    const sel=tr.querySelector('select'); const inps=tr.querySelectorAll('input');
    const name=sel?.value||'';
    if(name) items.push({name,desc:inps[1]?.value||'',qty:inps[2]?.value||1,unit:inps[3]?.value||'',remarks:inps[4]?.value||''});
  });
  if(!items.length){alert('Add items');return;}
  db.challans.push({number:db.challanCounter++,customer,date:val('ch-date'),invRef:val('ch-inv-ref'),
    delivAddr:val('ch-deliv-addr'),vehicle:val('ch-vehicle'),driver:val('ch-driver'),
    notes:val('ch-notes'),items,status:'dispatched'});
  saveState(); closeModal('challan-modal'); refreshChallans(); alert('✅ Delivery Challan saved!');
}

function refreshChallans() {
  document.getElementById('challan-tbody').innerHTML=db.challans.length?db.challans.map((ch,i)=>`
    <tr><td><strong>DC-${ch.number}</strong></td><td>${ch.customer}</td><td>${ch.invRef||'-'}</td><td>${ch.date}</td>
    <td><span class="badge badge-${ch.status}">${ch.status.toUpperCase()}</span></td>
    <td><div class="btn-group">
      <button class="btn btn-sm btn-info" onclick="previewDoc('challan',${i})">View</button>
      <button class="btn btn-sm btn-success" onclick="db.challans[${i}].status='delivered';saveState();refreshChallans()">Delivered</button>
      <button class="btn btn-sm btn-danger" onclick="delRec('challans',${i},refreshChallans)">Del</button>
    </div></td></tr>`).join(''):`<tr><td colspan="6" class="no-data">No challans yet</td></tr>`;
}

// ============ PURCHASE ============
function openPurchaseModal() {
  document.getElementById('po-number').value='PO-'+db.poCounter;
  setToday('po-date'); setToday('po-exp-del');
  document.getElementById('po-items-body').innerHTML='';
  ['po-vendor','po-vendor-gst','po-terms'].forEach(id=>document.getElementById(id).value='');
  addPORow(); openModal('purchase-modal');
}

function addPORow() {
  const tbody=document.getElementById('po-items-body');
  const tr=document.createElement('tr');
  tr.innerHTML=`
    <td style="color:#9ca3af;font-size:11px;">${tbody.children.length+1}</td>
    <td><select class="form-input" onchange="fillPOItem(this)" style="min-width:130px;">
      <option value="">-- Select Item --</option>
      ${db.items.map(it=>`<option value="${it.code}" data-price="${it.price}" data-unit="${it.unit}" data-gst="${it.gst}">${it.name}</option>`).join('')}
    </select></td>
    <td><input type="text" class="form-input" placeholder="Description" style="min-width:100px;"></td>
    <td><input type="number" class="form-input po-qty" value="1" style="width:70px;" oninput="calcPORow(this)"></td>
    <td><input type="text" class="form-input" style="width:60px;background:#f8fafc;" readonly></td>
    <td><input type="number" class="form-input po-rate" value="0" step="0.01" style="width:90px;" oninput="calcPORow(this)"></td>
    <td><select class="form-input po-gst" style="width:70px;" onchange="calcPORow(this)">
      <option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18" selected>18%</option><option value="28">28%</option>
    </select></td>
    <td><input type="text" class="form-input" readonly style="width:100px;background:#f8fafc;color:#2563eb;font-weight:700;"></td>
    <td><button type="button" class="btn btn-danger btn-sm" onclick="this.closest('tr').remove();calcPOTotals()">✕</button></td>`;
  tbody.appendChild(tr);
}

function fillPOItem(sel) {
  const opt=sel.options[sel.selectedIndex]; const tr=sel.closest('tr');
  tr.querySelectorAll('input')[2].value=opt.dataset.unit||'';
  tr.querySelectorAll('input')[1].value=opt.dataset.price||0;
  if(opt.dataset.gst) tr.querySelector('.po-gst').value=opt.dataset.gst;
  calcPORow(sel);
}

function calcPORow(el) {
  const tr=el.closest('tr');
  const qty=parseFloat(tr.querySelector('.po-qty')?.value)||0;
  const rate=parseFloat(tr.querySelector('.po-rate')?.value)||0;
  const gst=parseFloat(tr.querySelector('.po-gst')?.value)||0;
  tr.querySelectorAll('input')[3].value=(qty*rate*(1+gst/100)).toFixed(2);
  calcPOTotals();
}

function calcPOTotals() {
  let sub=0,gstT=0;
  document.querySelectorAll('#po-items-body tr').forEach(tr=>{
    const qty=parseFloat(tr.querySelector('.po-qty')?.value)||0;
    const rate=parseFloat(tr.querySelector('.po-rate')?.value)||0;
    const gst=parseFloat(tr.querySelector('.po-gst')?.value)||0;
    sub+=qty*rate; gstT+=qty*rate*gst/100;
  });
  setText('po-sub',fmt(sub)); setText('po-gst',fmt(gstT)); setText('po-total',fmt(sub+gstT));
}

function savePurchase() {
  const vendor=val('po-vendor'); if(!vendor){alert('Enter vendor');return;}
  const items=[];
  document.querySelectorAll('#po-items-body tr').forEach(tr=>{
    const sel=tr.querySelector('select');
    const name=sel?.options[sel.selectedIndex]?.text||'';
    const qty=parseFloat(tr.querySelector('.po-qty')?.value)||0;
    const rate=parseFloat(tr.querySelector('.po-rate')?.value)||0;
    const gst=parseFloat(tr.querySelector('.po-gst')?.value)||0;
    if(name&&name!=='-- Select Item --'&&qty) items.push({name,qty,rate,gst,amount:qty*rate*(1+gst/100)});
  });
  if(!items.length){alert('Add items');return;}
  const sub=items.reduce((s,it)=>s+it.qty*it.rate,0);
  const gstT=items.reduce((s,it)=>s+it.qty*it.rate*it.gst/100,0);
  db.purchases.push({number:db.poCounter++,vendor,vendorGst:val('po-vendor-gst'),
    date:val('po-date'),expDel:val('po-exp-del'),terms:val('po-terms'),
    items,subtotal:sub,gstTotal:gstT,total:sub+gstT,status:'pending'});
  saveState(); closeModal('purchase-modal'); refreshPurchases(); alert('✅ Purchase Order saved!');
}

function refreshPurchases() {
  document.getElementById('purchase-tbody').innerHTML=db.purchases.length?db.purchases.map((p,i)=>`
    <tr><td><strong>PO-${p.number}</strong></td><td>${p.vendor}</td><td>${fmt(p.total)}</td><td>${p.date}</td>
    <td><span class="badge badge-${p.status}">${p.status.toUpperCase()}</span></td>
    <td><div class="btn-group">
      <button class="btn btn-sm btn-success" onclick="db.purchases[${i}].status='received';saveState();refreshPurchases()">Received</button>
      <button class="btn btn-sm btn-danger" onclick="delRec('purchases',${i},refreshPurchases)">Del</button>
    </div></td></tr>`).join(''):`<tr><td colspan="6" class="no-data">No purchases yet</td></tr>`;
}

// ============ CUSTOMERS ============
function openCustModal(editIdx=-1) {
  const c=editIdx>=0?db.customers[editIdx]:{};
  ['name','phone','email','gstin','pan','address','city','state','pincode','contact'].forEach(f=>document.getElementById('c-'+f).value=c[f]||'');
  document.getElementById('cust-modal').dataset.editIdx=editIdx;
  openModal('cust-modal');
}

function saveCustomer() {
  const name=val('c-name'); if(!name){alert('Enter name');return;}
  const cust={name,phone:val('c-phone'),email:val('c-email'),gstin:val('c-gstin'),
    pan:val('c-pan'),address:val('c-address'),city:val('c-city'),
    state:val('c-state'),pincode:val('c-pincode'),contact:val('c-contact')};
  const editIdx=parseInt(document.getElementById('cust-modal').dataset.editIdx);
  if(editIdx>=0) db.customers[editIdx]=cust; else db.customers.push(cust);
  saveState(); closeModal('cust-modal'); refreshCustomers(); alert('✅ Customer saved!');
}

function refreshCustomers(data) {
  const list=data||db.customers;
  document.getElementById('cust-tbody').innerHTML=list.length?list.map((c,i)=>`
    <tr><td><strong>${c.name}</strong></td><td>${c.phone}</td><td>${c.email}</td><td>${c.gstin}</td><td>${c.city}</td>
    <td><div class="btn-group">
      <button class="btn btn-sm btn-primary" onclick="openCustModal(${db.customers.indexOf(c)})">Edit</button>
      <button class="btn btn-sm btn-danger" onclick="delRec('customers',${db.customers.indexOf(c)},refreshCustomers)">Del</button>
    </div></td></tr>`).join(''):`<tr><td colspan="6" class="no-data">No customers yet</td></tr>`;
}

function filterCust() {
  const s=val('cust-search').toLowerCase();
  refreshCustomers(db.customers.filter(c=>c.name.toLowerCase().includes(s)||c.phone.includes(s)));
}

function fillCustDetails(prefix) {
  const cust=db.customers.find(c=>c.name===document.getElementById(`${prefix}-customer`).value)||{};
  const gEl=document.getElementById(`${prefix}-cust-gstin`); if(gEl) gEl.value=cust.gstin||'';
  if(prefix==='ch'){const a=document.getElementById('ch-deliv-addr');if(a)a.value=[cust.address,cust.city].filter(Boolean).join(', ');}
}

// ============ ITEMS ============
function openItemModal(editIdx=-1) {
  const it=editIdx>=0?db.items[editIdx]:{};
  ['code','name','desc','unit','hsn','price','category','brand','remarks'].forEach(f=>document.getElementById('it-'+f).value=it[f]||'');
  document.getElementById('it-gst').value=it.gst!==undefined?it.gst:18;
  document.getElementById('item-modal').dataset.editIdx=editIdx;
  openModal('item-modal');
}

function saveItem() {
  const name=val('it-name'); const price=parseFloat(val('it-price'));
  if(!name||!price){alert('Fill required fields');return;}
  const editIdx=parseInt(document.getElementById('item-modal').dataset.editIdx);
  const code=val('it-code')||'ITM-'+String(db.items.length+1).padStart(4,'0');
  const item={code,name,desc:val('it-desc'),unit:val('it-unit'),hsn:val('it-hsn'),
    gst:parseFloat(val('it-gst')),price,category:val('it-category'),brand:val('it-brand'),remarks:val('it-remarks')};
  if(editIdx>=0) db.items[editIdx]=item; else db.items.push(item);
  saveState(); closeModal('item-modal'); refreshItems(); alert('✅ Item saved!');
}

function refreshItems(data) {
  const list=data||db.items;
  document.getElementById('item-tbody').innerHTML=list.length?list.map((it,i)=>`
    <tr><td><strong>${it.code}</strong></td><td>${it.name}</td><td>${it.hsn||'-'}</td>
    <td>${it.gst}%</td><td>${fmt(it.price)}</td><td>${it.unit}</td><td>${it.category||'-'}</td>
    <td><div class="btn-group">
      <button class="btn btn-sm btn-primary" onclick="openItemModal(${db.items.indexOf(it)})">Edit</button>
      <button class="btn btn-sm btn-danger" onclick="delRec('items',${db.items.indexOf(it)},refreshItems)">Del</button>
    </div></td></tr>`).join(''):`<tr><td colspan="8" class="no-data">No items yet</td></tr>`;
  const cats=[...new Set(db.items.map(it=>it.category).filter(Boolean))];
  document.getElementById('item-cat-filter').innerHTML='<option value="">All Categories</option>'+cats.map(c=>`<option>${c}</option>`).join('');
}

function filterItems() {
  const s=val('item-search').toLowerCase(); const cat=val('item-cat-filter');
  refreshItems(db.items.filter(it=>(it.name.toLowerCase().includes(s)||it.code.toLowerCase().includes(s))&&(!cat||it.category===cat)));
}

function handleExcelImport(event) {
  const file=event.target.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=e=>{
    const wb=XLSX.read(new Uint8Array(e.target.result),{type:'array'});
    const json=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
    let added=0,updated=0;
    json.forEach(row=>{
      const name=row['Item Name']||row['name']||row['NAME'];
      const price=parseFloat(row['Unit Price']||row['Price']||row['price']||0);
      if(!name) return;
      const code=row['Item Code']||row['code']||('ITM-'+String(db.items.length+added+1).padStart(4,'0'));
      const item={code,name,desc:row['Description']||'',unit:row['Unit']||'pcs',
        hsn:String(row['HSN Code']||row['hsn']||''),gst:parseFloat(row['GST %']||row['gst']||18),
        price,category:row['Category']||'',brand:row['Make/Brand']||'',remarks:row['Remarks']||''};
      const ex=db.items.findIndex(it=>it.code===code||it.name===name);
      if(ex>=0){db.items[ex]=item;updated++;}else{db.items.push(item);added++;}
    });
    saveState(); refreshItems(); event.target.value='';
    alert(`✅ ${added} items added, ${updated} updated!`);
  };
  reader.readAsArrayBuffer(file);
}

function downloadItemTemplate() {
  const ws=XLSX.utils.aoa_to_sheet([
    ['Item Code','Item Name','Description','Unit','HSN Code','GST %','Unit Price','Category','Make/Brand','Remarks'],
    ['ITM-0001','Sample Sensor','Pressure Sensor 0-10 bar','pcs','90189090','18','2200','Electronics','Honeywell','Sample remark']
  ]);
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Items');
  XLSX.writeFile(wb,'SMT_Item_Template.xlsx');
}

// ============ REPORTS ============
function showReport(type, btn) {
  document.querySelectorAll('.rtab').forEach(t=>t.classList.remove('active'));
  if(btn) btn.classList.add('active');
  const el=document.getElementById('report-content');

  const reportBtns = (type) => `<div class="btn-group">
    <button class="btn btn-secondary btn-sm" onclick="exportReportExcel('${type}')">📥 Excel</button>
    <button class="btn btn-primary btn-sm" onclick="window.print()">🖨 Print</button>
  </div>`;

  if(type==='invoice-register'){
    el.innerHTML=`<div class="report-header"><div class="report-title">Invoice Register</div>${reportBtns('invoice-register')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>INV No.</th><th>Date</th><th>Customer</th><th>Subtotal</th><th>Discount</th><th>Taxable</th><th>GST</th><th>Total</th><th>Status</th></tr></thead>
    <tbody>${db.invoices.map(inv=>`<tr><td><strong>INV-${inv.number}</strong></td><td>${inv.date}</td><td>${inv.customer}</td><td>${fmt(inv.subtotal)}</td><td>${fmt(inv.discTotal)}</td><td>${fmt(inv.taxable)}</td><td>${fmt(inv.gstTotal)}</td><td>${fmt(inv.total)}</td><td><span class="badge badge-${inv.status}">${inv.status.toUpperCase()}</span></td></tr>`).join('')||'<tr><td colspan="9" class="no-data">No invoices</td></tr>'}</tbody>
    <tfoot style="font-weight:700;background:#f8fafc;"><tr><td colspan="3">TOTAL</td><td>${fmt(db.invoices.reduce((s,i)=>s+i.subtotal,0))}</td><td>${fmt(db.invoices.reduce((s,i)=>s+i.discTotal,0))}</td><td>${fmt(db.invoices.reduce((s,i)=>s+i.taxable,0))}</td><td>${fmt(db.invoices.reduce((s,i)=>s+i.gstTotal,0))}</td><td>${fmt(db.invoices.reduce((s,i)=>s+i.total,0))}</td><td></td></tr></tfoot>
    </table></div>`;
  } else if(type==='quotation-register'){
    el.innerHTML=`<div class="report-header"><div class="report-title">Quotation Register</div>${reportBtns('quotation-register')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>QT No.</th><th>Date</th><th>Customer</th><th>Subtotal</th><th>Discount</th><th>Taxable</th><th>GST</th><th>Total</th><th>Status</th></tr></thead>
    <tbody>${db.quotations.map(q=>`<tr><td><strong>QT-${q.number}</strong></td><td>${q.date}</td><td>${q.customer}</td><td>${fmt(q.subtotal)}</td><td>${fmt(q.discTotal)}</td><td>${fmt(q.taxable)}</td><td>${fmt(q.gstTotal)}</td><td>${fmt(q.total)}</td><td><span class="badge badge-${q.status}">${q.status.toUpperCase()}</span></td></tr>`).join('')||'<tr><td colspan="9" class="no-data">No quotations</td></tr>'}</tbody>
    </table></div>`;
  } else if(type==='challan-report'){
    el.innerHTML=`<div class="report-header"><div class="report-title">Delivery Challan Report</div>${reportBtns('challan-report')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>DC No.</th><th>Date</th><th>Customer</th><th>Invoice Ref</th><th>Items</th><th>Status</th></tr></thead>
    <tbody>${db.challans.map(ch=>`<tr><td><strong>DC-${ch.number}</strong></td><td>${ch.date}</td><td>${ch.customer}</td><td>${ch.invRef||'-'}</td><td>${ch.items.length}</td><td><span class="badge badge-${ch.status}">${ch.status.toUpperCase()}</span></td></tr>`).join('')||'<tr><td colspan="6" class="no-data">No challans</td></tr>'}</tbody>
    </table></div>`;
  } else if(type==='customer-sales'){
    const rows=db.customers.map(c=>{const invs=db.invoices.filter(i=>i.customer===c.name);return{name:c.name,city:c.city,count:invs.length,total:invs.reduce((s,i)=>s+i.total,0),paid:invs.filter(i=>i.status==='paid').reduce((s,i)=>s+i.total,0)};}).sort((a,b)=>b.total-a.total);
    el.innerHTML=`<div class="report-header"><div class="report-title">Customer-wise Sales</div>${reportBtns('customer-sales')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Customer</th><th>City</th><th>Invoices</th><th>Total Sales</th><th>Collected</th><th>Pending</th></tr></thead>
    <tbody>${rows.map(c=>`<tr><td><strong>${c.name}</strong></td><td>${c.city}</td><td>${c.count}</td><td>${fmt(c.total)}</td><td>${fmt(c.paid)}</td><td>${fmt(c.total-c.paid)}</td></tr>`).join('')||'<tr><td colspan="6" class="no-data">No data</td></tr>'}</tbody>
    <tfoot style="font-weight:700;background:#f8fafc;"><tr><td colspan="3">TOTAL</td><td>${fmt(rows.reduce((s,c)=>s+c.total,0))}</td><td>${fmt(rows.reduce((s,c)=>s+c.paid,0))}</td><td>${fmt(rows.reduce((s,c)=>s+c.total-c.paid,0))}</td></tr></tfoot>
    </table></div>`;
  } else if(type==='item-sales'){
    const map={};
    db.invoices.forEach(inv=>inv.items.forEach(it=>{if(!map[it.name])map[it.name]={qty:0,total:0,count:0};map[it.name].qty+=it.qty;map[it.name].total+=it.total;map[it.name].count++;}));
    const rows=Object.entries(map).sort((a,b)=>b[1].total-a[1].total);
    el.innerHTML=`<div class="report-header"><div class="report-title">Item-wise Sales</div>${reportBtns('item-sales')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>Item Name</th><th>Times Sold</th><th>Total Qty</th><th>Total Value</th></tr></thead>
    <tbody>${rows.map(([n,d])=>`<tr><td><strong>${n}</strong></td><td>${d.count}</td><td>${d.qty}</td><td>${fmt(d.total)}</td></tr>`).join('')||'<tr><td colspan="4" class="no-data">No data</td></tr>'}</tbody>
    </table></div>`;
  } else if(type==='gst-summary'){
    const map={};
    db.invoices.forEach(inv=>inv.items.forEach(it=>{const g=it.gstPct||0;if(!map[g])map[g]={taxable:0,gst:0};map[g].taxable+=it.taxable||0;map[g].gst+=it.gstAmt||0;}));
    const rows=Object.entries(map).sort((a,b)=>a[0]-b[0]);
    el.innerHTML=`<div class="report-header"><div class="report-title">GST Summary</div>${reportBtns('gst-summary')}</div>
    <div class="table-wrap"><table class="tbl"><thead><tr><th>GST Rate</th><th>Taxable Amount</th><th>CGST</th><th>SGST</th><th>Total GST</th></tr></thead>
    <tbody>${rows.map(([g,d])=>`<tr><td><strong>${g}%</strong></td><td>${fmt(d.taxable)}</td><td>${fmt(d.gst/2)}</td><td>${fmt(d.gst/2)}</td><td>${fmt(d.gst)}</td></tr>`).join('')||'<tr><td colspan="5" class="no-data">No data</td></tr>'}</tbody>
    <tfoot style="font-weight:700;background:#f8fafc;"><tr><td>TOTAL</td><td>${fmt(rows.reduce((s,[g,d])=>s+d.taxable,0))}</td><td>${fmt(rows.reduce((s,[g,d])=>s+d.gst/2,0))}</td><td>${fmt(rows.reduce((s,[g,d])=>s+d.gst/2,0))}</td><td>${fmt(rows.reduce((s,[g,d])=>s+d.gst,0))}</td></tr></tfoot>
    </table></div>`;
  }
}

function exportReportExcel(type) {
  let rows=[];
  if(type==='invoice-register') rows=db.invoices.map(i=>({'INV No.':'INV-'+i.number,Date:i.date,Customer:i.customer,Subtotal:i.subtotal,Discount:i.discTotal,Taxable:i.taxable,GST:i.gstTotal,Total:i.total,Status:i.status}));
  else if(type==='quotation-register') rows=db.quotations.map(q=>({'QT No.':'QT-'+q.number,Date:q.date,Customer:q.customer,Total:q.total,Status:q.status}));
  else if(type==='challan-report') rows=db.challans.map(ch=>({'DC No.':'DC-'+ch.number,Date:ch.date,Customer:ch.customer,'Inv Ref':ch.invRef,Status:ch.status}));
  else if(type==='customer-sales') rows=db.customers.map(c=>{const invs=db.invoices.filter(i=>i.customer===c.name);return{Customer:c.name,City:c.city,Invoices:invs.length,Total:invs.reduce((s,i)=>s+i.total,0)};});
  else if(type==='item-sales'){const map={};db.invoices.forEach(inv=>inv.items.forEach(it=>{if(!map[it.name])map[it.name]={qty:0,total:0};map[it.name].qty+=it.qty;map[it.name].total+=it.total;}));rows=Object.entries(map).map(([n,d])=>({Item:n,Qty:d.qty,Total:d.total}));}
  else if(type==='gst-summary'){const map={};db.invoices.forEach(inv=>inv.items.forEach(it=>{const g=it.gstPct||0;if(!map[g])map[g]={taxable:0,gst:0};map[g].taxable+=it.taxable||0;map[g].gst+=it.gstAmt||0;}));rows=Object.entries(map).map(([g,d])=>({'GST%':g+'%',Taxable:d.taxable,CGST:d.gst/2,SGST:d.gst/2,Total:d.taxable+d.gst}));}
  if(!rows.length){alert('No data');return;}
  const ws=XLSX.utils.json_to_sheet(rows); const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,'Report'); XLSX.writeFile(wb,`SMT_${type}.xlsx`);
}

// ============ EXACT DOCUMENT TEMPLATE (matches provided image) ============
function docTemplate(docType, docNumber, date, customer, custGstin, custAddr, items, subtotal, gstAmt, total, extra) {
  const s = db.settings;
  const rowsHtml = items.map((it, i) => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e8e8e8;font-size:12px;">${it.name}${it.desc?`<br><span style="color:#888;font-size:10px;">${it.desc}</span>`:''}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e8e8e8;text-align:center;font-size:12px;">${it.qty||'-'} ${it.unit||''}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e8e8e8;text-align:right;font-size:12px;">${it.rate!==undefined ? '₹ '+Number(it.rate).toFixed(2) : '-'}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e8e8e8;text-align:right;font-size:12px;">${it.total!==undefined ? '₹ '+Number(it.total).toFixed(2) : '-'}</td>
    </tr>`).join('');

  return `
  <div style="background:white;width:100%;max-width:750px;margin:0 auto;font-family:'Helvetica Neue',Arial,sans-serif;color:#333;border:1px solid #ddd;">

    <!-- TOP LABEL BAR -->
    <div style="display:flex;justify-content:space-between;align-items:center;background:#f5f5f5;padding:8px 20px;border-bottom:1px solid #ddd;">
      <div style="font-size:11px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:1px;">${docType}</div>
      <div style="font-size:11px;color:#888;font-style:italic;">SMT Business Suite</div>
    </div>

    <!-- COMPANY HEADER -->
    <div style="display:flex;align-items:flex-start;padding:20px 24px 16px;border-bottom:2px solid #eee;gap:16px;">
      <!-- Triangle Logo -->
      <div style="flex-shrink:0;">
        <div style="width:60px;height:60px;display:flex;align-items:center;justify-content:center;">
          <svg width="56" height="56" viewBox="0 0 56 56">
            <polygon points="28,4 54,52 2,52" fill="none" stroke="#1a1a2e" stroke-width="3.5"/>
            <text x="28" y="41" text-anchor="middle" font-size="14" font-weight="bold" fill="#1a1a2e">SMT</text>
          </svg>
        </div>
      </div>
      <!-- Company Info -->
      <div style="flex:1;">
        <div style="font-size:20px;font-weight:800;color:#1a1a2e;letter-spacing:0.5px;margin-bottom:4px;">${s.name.toUpperCase()}</div>
        <div style="font-size:10px;color:#555;line-height:1.7;">
          ${s.address}<br>
          Mobile: ${s.phone} &nbsp;&nbsp; PAN Number: ${s.pan}<br>
          Email: ${s.email}
        </div>
      </div>
    </div>

    <!-- DOC NUMBER & DATE BAR -->
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 24px;background:#fafafa;border-bottom:1px solid #eee;">
      <div style="font-size:12px;"><span style="color:#888;">Challan No. / No.:</span> <strong>${docNumber}</strong></div>
      <div style="font-size:12px;"><span style="color:#888;">Date:</span> <strong>${formatDate(date)}</strong></div>
    </div>

    <!-- BILL TO -->
    <div style="padding:12px 24px;border-bottom:1px solid #eee;">
      <div style="font-size:10px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:5px;">BILL TO</div>
      <div style="font-size:13px;font-weight:700;color:#1a1a2e;">${customer}</div>
      ${custAddr ? `<div style="font-size:11px;color:#555;margin-top:2px;">${custAddr}</div>` : ''}
      ${custGstin ? `<div style="font-size:11px;color:#555;margin-top:2px;">GSTIN: <strong>${custGstin}</strong></div>` : ''}
    </div>

    <!-- ITEMS TABLE -->
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:#1a1a2e;">
          <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:0.5px;">ITEMS</th>
          <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:0.5px;">QTY</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:0.5px;">RATE</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;color:white;text-transform:uppercase;letter-spacing:0.5px;">AMOUNT</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <!-- EMPTY LINES (to fill space like original) -->
    <div style="min-height:40px;border-bottom:1px solid #eee;"></div>

    <!-- SUBTOTAL ROW -->
    <div style="display:flex;justify-content:space-between;padding:10px 24px;border-bottom:1px solid #eee;background:#fafafa;">
      <div style="font-size:12px;font-weight:600;">SUBTOTAL</div>
      <div style="font-size:12px;font-weight:700;">₹ ${subtotal.toFixed(2)}</div>
    </div>

    <!-- TOTALS RIGHT-ALIGNED -->
    <div style="display:flex;justify-content:flex-end;padding:10px 24px 0;">
      <div style="width:280px;">
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:12px;border-bottom:1px solid #eee;">
          <span style="color:#555;">Total Amount</span>
          <span style="font-weight:700;">₹ ${subtotal.toFixed(2)}</span>
        </div>
        ${gstAmt > 0 ? `<div style="display:flex;justify-content:space-between;padding:8px 0;font-size:12px;border-bottom:1px solid #eee;">
          <span style="color:#555;">SGST (9%)</span><span>₹ ${(gstAmt/2).toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:12px;border-bottom:1px solid #eee;">
          <span style="color:#555;">CGST (9%)</span><span>₹ ${(gstAmt/2).toFixed(2)}</span>
        </div>` : ''}
        <div style="display:flex;justify-content:space-between;padding:10px 0;font-size:13px;font-weight:700;border-bottom:2px solid #1a1a2e;">
          <span>Total Amount</span>
          <span>₹ ${total.toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:11px;color:#555;">
          <span>Total Amount (in words)</span>
          <span style="text-align:right;max-width:160px;">${numberToWords(Math.floor(total))} Rupees</span>
        </div>
      </div>
    </div>

    ${extra || ''}

    <!-- SIGNATURE -->
    <div style="display:flex;justify-content:flex-end;padding:30px 24px 16px;">
      <div style="text-align:center;width:200px;">
        <div style="height:48px;border-bottom:1px solid #ccc;margin-bottom:8px;"></div>
        <div style="font-size:10px;font-weight:700;color:#555;text-transform:uppercase;letter-spacing:0.5px;">AUTHORISED SIGNATORY FOR</div>
        <div style="font-size:11px;font-weight:800;color:#1a1a2e;margin-top:2px;">${s.name.toUpperCase()}</div>
      </div>
    </div>

    <!-- FOOTER -->
    <div style="background:#f5f5f5;border-top:1px solid #ddd;padding:8px 24px;text-align:center;">
      <div style="font-size:9px;color:#888;">Invoice created using SMT Business Suite &nbsp;|&nbsp; ${s.email} &nbsp;|&nbsp; ${s.phone}</div>
    </div>

  </div>`;
}

// ============ PREVIEW FUNCTIONS ============
function previewDoc(type, idx) {
  let html = '';
  if (type === 'quot') html = buildQuotDoc(db.quotations[idx]);
  else if (type === 'inv') html = buildInvDoc(db.invoices[idx]);
  else if (type === 'challan') html = buildChallanDoc(db.challans[idx]);
  document.getElementById('print-modal-title').textContent =
    type === 'quot' ? `Quotation QT-${db.quotations[idx].number}` :
    type === 'inv' ? `Invoice INV-${db.invoices[idx].number}` :
    `Delivery Challan DC-${db.challans[idx].number}`;
  document.getElementById('print-body').innerHTML = html;
  openModal('print-modal');
}

function buildQuotDoc(q) {
  const cust = db.customers.find(c => c.name === q.customer) || {};
  const items = q.items.map(it => ({
    name: it.name, desc: it.desc||'', qty: it.qty, unit: it.unit||'',
    rate: it.rate, total: it.total
  }));
  const extra = `
    <div style="padding:12px 24px;border-top:1px solid #eee;">
      <div style="font-size:10px;color:#888;margin-bottom:4px;font-weight:700;">TERMS & CONDITIONS</div>
      <div style="font-size:10px;color:#555;">${q.payTerms||'Standard terms apply.'}</div>
      ${q.notes?`<div style="font-size:10px;color:#555;margin-top:4px;">${q.notes}</div>`:''}
      ${q.delivery?`<div style="font-size:10px;color:#555;margin-top:4px;"><strong>Delivery:</strong> ${q.delivery}</div>`:''}
      ${q.valid?`<div style="font-size:10px;color:#555;margin-top:4px;"><strong>Valid Until:</strong> ${formatDate(q.valid)}</div>`:''}
    </div>`;
  return docTemplate('QUOTATION', `QT-${q.number}`, q.date, q.customer, q.custGstin,
    [cust.address, cust.city].filter(Boolean).join(', '),
    items, q.subtotal, q.gstTotal, q.total, extra);
}

function buildInvDoc(inv) {
  const cust = db.customers.find(c => c.name === inv.customer) || {};
  const items = inv.items.map(it => ({
    name: it.name, desc: it.desc||'', qty: it.qty, unit: it.unit||'',
    rate: it.rate, total: it.total
  }));
  const extra = `
    <div style="padding:12px 24px;border-top:1px solid #eee;">
      ${inv.payTerms?`<div style="font-size:10px;color:#555;"><strong>Payment Terms:</strong> ${inv.payTerms}</div>`:''}
      ${inv.notes?`<div style="font-size:10px;color:#555;margin-top:3px;">${inv.notes}</div>`:''}
      ${inv.po?`<div style="font-size:10px;color:#555;margin-top:3px;"><strong>PO Ref:</strong> ${inv.po}</div>`:''}
      ${inv.due?`<div style="font-size:10px;color:#555;margin-top:3px;"><strong>Due Date:</strong> ${formatDate(inv.due)}</div>`:''}
    </div>
    <div style="padding:8px 24px;background:#fafafa;border-top:1px solid #eee;">
      <div style="font-size:10px;font-weight:700;color:#888;margin-bottom:3px;">BANK DETAILS</div>
      <div style="font-size:10px;color:#555;">${db.settings.name} &nbsp;|&nbsp; ${db.settings.bank} &nbsp;|&nbsp; A/C: ${db.settings.acc} &nbsp;|&nbsp; IFSC: ${db.settings.ifsc}</div>
    </div>`;
  return docTemplate('TAX INVOICE', `INV-${inv.number}`, inv.date, inv.customer, inv.custGstin,
    [cust.address, cust.city].filter(Boolean).join(', '),
    items, inv.subtotal, inv.gstTotal, inv.total, extra);
}

function buildChallanDoc(ch) {
  const cust = db.customers.find(c => c.name === ch.customer) || {};
  const items = ch.items.map(it => ({
    name: it.name, desc: it.desc||it.remarks||'', qty: it.qty, unit: it.unit||'',
    rate: undefined, total: undefined
  }));
  const extra = `
    <div style="padding:12px 24px;border-top:1px solid #eee;">
      ${ch.invRef?`<div style="font-size:10px;color:#555;"><strong>Invoice Ref:</strong> ${ch.invRef}</div>`:''}
      ${ch.vehicle?`<div style="font-size:10px;color:#555;margin-top:3px;"><strong>Vehicle No.:</strong> ${ch.vehicle}</div>`:''}
      ${ch.driver?`<div style="font-size:10px;color:#555;margin-top:3px;"><strong>Driver:</strong> ${ch.driver}</div>`:''}
      ${ch.notes?`<div style="font-size:10px;color:#555;margin-top:3px;">${ch.notes}</div>`:''}
      <div style="margin-top:16px;display:flex;gap:40px;">
        <div style="text-align:center;">
          <div style="height:32px;border-bottom:1px solid #ccc;width:120px;margin-bottom:4px;"></div>
          <div style="font-size:9px;color:#888;">Receiver Signature</div>
        </div>
        <div>
          <div style="font-size:10px;color:#555;">Date Received: ___________</div>
        </div>
      </div>
    </div>`;
  return docTemplate('DELIVERY CHALLAN', `DC-${ch.number}`, ch.date, ch.customer, cust.gstin||'',
    ch.delivAddr || [cust.address, cust.city].filter(Boolean).join(', '),
    items, 0, 0, 0, extra);
}

// ============ SETTINGS ============
function loadSettingsToForm() {
  const s=db.settings;
  ['name','gstin','pan','phone','email','address','city','state','pincode','bank','acc','ifsc'].forEach(f=>{
    const el=document.getElementById('s-'+f); if(el) el.value=s[f]||'';
  });
}

function saveSettings() {
  ['name','gstin','pan','phone','email','address','city','state','pincode','bank','acc','ifsc'].forEach(f=>{
    const el=document.getElementById('s-'+f); if(el) db.settings[f]=el.value;
  });
  saveState(); alert('✅ Settings saved!');
}

function exportAllData() {
  const a=document.createElement('a');
  a.href='data:application/json,'+encodeURIComponent(JSON.stringify(db,null,2));
  a.download='SMT_Backup_'+today()+'.json'; a.click();
}

function clearAll() {
  db={...db,quotations:[],invoices:[],challans:[],purchases:[],customers:[],items:[],quotCounter:1001,invCounter:1001,challanCounter:424,poCounter:2001};
  saveState(); refreshAll(); alert('✅ All data cleared!');
}

// ============ UTILITIES ============
function refreshAll() {
  refreshDashboard(); refreshQuotations(); refreshInvoices();
  refreshChallans(); refreshPurchases(); refreshCustomers(); refreshItems();
}

function fillDropdown(id, list) {
  document.getElementById(id).innerHTML='<option value="">-- Select --</option>'+list.map(c=>`<option value="${c.name}">${c.name}</option>`).join('');
}

function delRec(col, idx, fn) {
  if(confirm('Delete this record?')){db[col].splice(idx,1);saveState();fn();}
}

function saveState() { localStorage.setItem('smt-enterprise',JSON.stringify(db)); }
function loadState() { const x=localStorage.getItem('smt-enterprise'); if(x){try{db={...db,...JSON.parse(x)};}catch(e){}} }
function fmt(n) { return '₹ '+Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function val(id) { return (document.getElementById(id)?.value||'').trim(); }
function setText(id,text) { const el=document.getElementById(id); if(el) el.textContent=text; }
function today() { return new Date().toISOString().split('T')[0]; }
function setToday(id) { const el=document.getElementById(id); if(el) el.value=today(); }
function formatDate(d) {
  if(!d) return '';
  const parts=d.split('-');
  if(parts.length===3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return d;
}

function numberToWords(num) {
  const ones=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
  const teens=['Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function convert(n) {
    if(!n) return '';
    if(n<10) return ones[n];
    if(n<20) return teens[n-10];
    if(n<100) return tens[Math.floor(n/10)]+(n%10?' '+ones[n%10]:'');
    if(n<1000) return ones[Math.floor(n/100)]+' Hundred'+(n%100?' '+convert(n%100):'');
    if(n<100000) return convert(Math.floor(n/1000))+' Thousand'+(n%1000?' '+convert(n%1000):'');
    if(n<10000000) return convert(Math.floor(n/100000))+' Lakh'+(n%100000?' '+convert(n%100000):'');
    return convert(Math.floor(n/10000000))+' Crore'+(n%10000000?' '+convert(n%10000000):'');
  }
  return convert(Math.floor(num));
}
