// ============ ENHANCED PROFESSIONAL INVOICE HTML ============

function buildInvHTML(inv) {
  const cust = db.customers.find(c => c.name === inv.customer) || {};
  const s = db.settings;
  
  // Calculate GST components
  const subtotal = inv.subtotal;
  const discount = inv.discTotal;
  const taxable = inv.taxable;
  const gstAmt = inv.gstTotal;
  
  // SGST & CGST (split GST for intra-state)
  const sgst = gstAmt / 2;
  const cgst = gstAmt / 2;
  const igst = gstAmt; // If inter-state
  
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>INV-${inv.number}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: Arial, sans-serif; color: #333; background: white; }
  .invoice { width: 210mm; height: 297mm; padding: 20mm; background: white; margin: 0 auto; }
  .company-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1a1a1a; padding-bottom: 15px; margin-bottom: 20px; }
  .company-info { flex: 1; }
  .company-logo { font-size: 48px; line-height: 1; margin-bottom: 5px; }
  .company-name { font-size: 24px; font-weight: bold; margin-bottom: 3px; color: #1a1a1a; }
  .company-detail { font-size: 10px; line-height: 1.5; color: #555; }
  .invoice-header { text-align: right; }
  .invoice-title { font-size: 36px; font-weight: bold; letter-spacing: 3px; color: #1a1a1a; margin-bottom: 10px; }
  .invoice-dates { font-size: 11px; line-height: 1.6; }
  
  .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
  .party { border: 1px solid #e5e5e5; padding: 12px; border-radius: 4px; }
  .party-label { font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-bottom: 5px; }
  .party-name { font-size: 13px; font-weight: bold; margin-bottom: 3px; }
  .party-detail { font-size: 10px; line-height: 1.6; color: #555; }
  
  .items-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
  .items-table thead { background: #1a1a1a; color: white; }
  .items-table th { padding: 8px; text-align: left; font-size: 10px; font-weight: bold; letter-spacing: 0.5px; }
  .items-table td { padding: 8px; border-bottom: 1px solid #e5e5e5; font-size: 10px; }
  .items-table tr:nth-child(even) { background: #f9f9f9; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  
  .summary-section { margin: 20px 0; display: flex; justify-content: space-between; }
  .summary-left { flex: 1; }
  .summary-right { width: 300px; }
  .summary-box { border: 1px solid #e5e5e5; border-radius: 4px; padding: 12px; background: #f9f9f9; }
  .summary-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 11px; border-bottom: 1px solid #e5e5e5; }
  .summary-row:last-child { border-bottom: none; }
  .summary-final { font-weight: bold; font-size: 13px; background: #1a1a1a; color: white; padding: 8px; border-radius: 3px; display: flex; justify-content: space-between; margin-top: 8px; }
  
  .amount-words { background: #f0f0f0; padding: 10px; margin: 15px 0; border-left: 3px solid #3b82f6; font-size: 11px; line-height: 1.6; }
  .amount-words strong { font-weight: bold; }
  
  .bank-details { background: #f9f9f9; padding: 12px; margin: 15px 0; border-radius: 4px; font-size: 10px; line-height: 1.6; }
  .bank-details strong { font-weight: bold; }
  
  .notes { font-size: 10px; line-height: 1.6; margin: 15px 0; }
  .notes strong { font-weight: bold; }
  .notes ul { margin-left: 15px; }
  .notes li { margin: 3px 0; }
  
  .footer { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 40px; }
  .signature-block { }
  .signature-line { border-top: 1px solid #1a1a1a; width: 120px; margin: 30px 0 5px 0; }
  .signature-label { font-size: 9px; font-weight: bold; }
  
  @media print {
    body { margin: 0; padding: 0; }
    .invoice { width: 100%; height: 100%; padding: 20mm; page-break-after: always; margin: 0; }
  }
</style>
</head>
<body>

<div class="invoice">
  <!-- HEADER -->
  <div class="company-header">
    <div class="company-info">
      <div class="company-logo">${s.name.substring(0,1)}</div>
      <div class="company-name">${s.name}</div>
      <div class="company-detail">
        ${s.address}<br>
        ${s.city} - ${s.pincode}, ${s.state}<br>
        <br>
        <strong>Phone:</strong> ${s.phone}<br>
        <strong>Email:</strong> ${s.email}<br>
        <strong>GSTIN:</strong> ${s.gstin} | <strong>PAN:</strong> ${s.pan}
      </div>
    </div>
    <div class="invoice-header">
      <div class="invoice-title">INVOICE</div>
      <div class="invoice-dates">
        <strong>Invoice #:</strong> INV-${inv.number}<br>
        <strong>Date:</strong> ${inv.date}<br>
        <strong>Due Date:</strong> ${inv.due || 'On Demand'}<br>
        ${inv.po ? `<strong>PO Ref:</strong> ${inv.po}<br>` : ''}
      </div>
    </div>
  </div>

  <!-- BILL TO & SHIP TO -->
  <div class="parties">
    <div class="party">
      <div class="party-label">Bill To</div>
      <div class="party-name">${inv.customer}</div>
      <div class="party-detail">
        ${cust.address || ''}<br>
        ${cust.city || ''} - ${cust.pincode || ''}<br>
        ${cust.state || ''}<br>
        <br>
        ${cust.gstin ? `<strong>GSTIN:</strong> ${cust.gstin}<br>` : ''}
        ${cust.phone ? `<strong>Phone:</strong> ${cust.phone}<br>` : ''}
        ${cust.email ? `<strong>Email:</strong> ${cust.email}` : ''}
      </div>
    </div>
    <div class="party">
      <div class="party-label">Ship To</div>
      <div class="party-name">${inv.customer}</div>
      <div class="party-detail">
        ${cust.address || 'Same as Bill To'}<br>
        ${cust.city || ''}<br>
        ${inv.pos ? `<strong>Place of Supply:</strong> ${inv.pos}` : ''}
      </div>
    </div>
  </div>

  <!-- ITEMS TABLE -->
  <table class="items-table">
    <thead>
      <tr>
        <th style="width: 4%;">#</th>
        <th style="width: 32%;">Item Description</th>
        <th style="width: 8%;">HSN</th>
        <th style="width: 8%; text-align: right;">Qty</th>
        <th style="width: 8%;">Unit</th>
        <th style="width: 12%; text-align: right;">Rate</th>
        <th style="width: 8%; text-align: right;">Disc%</th>
        <th style="width: 12%; text-align: right;">Taxable</th>
        <th style="width: 8%; text-align: right;">GST%</th>
      </tr>
    </thead>
    <tbody>
      ${inv.items.map((it, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><strong>${it.name}</strong>${it.desc ? `<br><span style="color: #999; font-size: 9px;">${it.desc}</span>` : ''}</td>
          <td>${it.hsn || '-'}</td>
          <td class="text-right">${it.qty}</td>
          <td>${it.unit || 'Pcs'}</td>
          <td class="text-right">₹ ${(it.rate || 0).toFixed(2)}</td>
          <td class="text-right">${it.disc || 0}%</td>
          <td class="text-right">₹ ${(it.taxable || 0).toFixed(2)}</td>
          <td class="text-right">${it.gstPct || 0}%</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- SUMMARY -->
  <div class="summary-section">
    <div class="summary-left">
      <div class="notes">
        <strong>Payment Terms:</strong><br>
        ${inv.payTerms || '50% Advance, Balance Against Delivery'}<br>
        <br>
        <strong>Notes:</strong><br>
        ${inv.notes || 'Standard terms and conditions apply.'}
      </div>
    </div>
    <div class="summary-right">
      <div class="summary-box">
        <div class="summary-row"><span>Subtotal</span><span class="text-right">₹ ${subtotal.toFixed(2)}</span></div>
        <div class="summary-row"><span>Discount</span><span class="text-right">- ₹ ${discount.toFixed(2)}</span></div>
        <div class="summary-row"><span>Taxable Amount</span><span class="text-right">₹ ${taxable.toFixed(2)}</span></div>
        <div class="summary-row"><span>SGST @ 9%</span><span class="text-right">₹ ${sgst.toFixed(2)}</span></div>
        <div class="summary-row"><span>CGST @ 9%</span><span class="text-right">₹ ${cgst.toFixed(2)}</span></div>
        <div class="summary-final"><span>TOTAL AMOUNT</span><span>₹ ${(subtotal - discount + gstAmt).toFixed(2)}</span></div>
      </div>
    </div>
  </div>

  <!-- AMOUNT IN WORDS -->
  <div class="amount-words">
    <strong>Amount in Words:</strong> ${numberToWords(Math.floor(subtotal - discount + gstAmt))} Rupees Only
  </div>

  <!-- BANK DETAILS -->
  <div class="bank-details">
    <strong>Bank Details for Payment:</strong><br>
    Account Holder: ${s.name}<br>
    Bank: ${s.bank}<br>
    Account Number: ${s.acc}<br>
    IFSC Code: ${s.ifsc}
  </div>

  <!-- FOOTER -->
  <div class="footer">
    <div class="signature-block">
      <div class="signature-line"></div>
      <div class="signature-label">Receiver's Signature</div>
      <div class="signature-label">Date: _______________</div>
    </div>
    <div class="signature-block" style="text-align: right;">
      <div class="signature-line"></div>
      <div class="signature-label">Authorised Signatory</div>
      <div class="signature-label"><strong>${s.name}</strong></div>
    </div>
  </div>

  <!-- CONTACT INFO (Bottom) -->
  <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #e5e5e5; text-align: center; font-size: 9px; color: #999;">
    <strong>For Support:</strong> ${s.phone} | ${s.email} | www.smtenterprises.com<br>
    <strong>Thank You for Your Business!</strong>
  </div>
</div>

<script>
  window.onload = function() { setTimeout(() => window.print(), 500); };
</script>

</body>
</html>`;
}

// This updated function should replace the existing buildInvHTML in app.js
// It generates a professional GST-compliant invoice with proper formatting
