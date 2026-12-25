function addRow() {
  const table = document.getElementById("items");
  const rowCount = table.rows.length + 1;

  const row = table.insertRow();
  row.innerHTML = `
    <td>${rowCount}</td>
    <td><input></td>
    <td><input></td>
    <td><input type="number" class="tax"></td>
    <td><input type="number" class="qty"></td>
    <td><input type="number" class="price"></td>
    <td class="rs">0</td>
    <td class="ps">00</td>
  `;
}

document.addEventListener("input", calculate);
window.onload = calculate;

function splitAmount(value) {
  let rs = Math.floor(value);
  let ps = Math.round((value - rs) * 100);

  if (ps === 100) {
    rs += 1;
    ps = 0;
  }

  return [rs, ps.toString().padStart(2, "0")];
}

function numberToWords(num) {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  if (num === 0) return "Zero Only";

  function convert(n) {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + " " + ones[n % 10];
    if (n < 1000)
      return ones[Math.floor(n / 100)] + " Hundred " + convert(n % 100);
    if (n < 100000)
      return convert(Math.floor(n / 1000)) + " Thousand " + convert(n % 1000);
    if (n < 10000000)
      return convert(Math.floor(n / 100000)) + " Lakh " + convert(n % 100000);
    return (
      convert(Math.floor(n / 10000000)) + " Crore " + convert(n % 10000000)
    );
  }

  return convert(num).trim() + " Only";
}

function updateAmountInWords(total) {
  const words = numberToWords(total);
  const parts = words.split(" ");
  const chunkSize = Math.ceil(parts.length / 3);

  document.getElementById("amountWordsLine1").innerText = parts
    .slice(0, chunkSize)
    .join(" ");

  document.getElementById("amountWordsLine2").innerText = parts
    .slice(chunkSize, chunkSize * 2)
    .join(" ");

  document.getElementById("amountWordsLine3").innerText = parts
    .slice(chunkSize * 2)
    .join(" ");
}
function calculateTaxes() {
  // Get total amount before tax
  let totalBeforeTax =
    parseFloat(document.getElementById("totalBeforeTax").value) || 0;

  // Get tax percentages
  let cgst = parseFloat(document.getElementById("cgst").value) || 0;
  let sgst = parseFloat(document.getElementById("sgst").value) || 0;
  let igst = parseFloat(document.getElementById("igst").value) || 0;

  // Calculate tax amounts
  let cgstAmount = (totalBeforeTax * cgst) / 100;
  let sgstAmount = (totalBeforeTax * sgst) / 100;
  let igstAmount = (totalBeforeTax * igst) / 100;

  // Display calculated values
  document.getElementById("cgstValue").innerText = cgstAmount.toFixed(2);
  document.getElementById("sgstValue").innerText = sgstAmount.toFixed(2);
  document.getElementById("igstValue").innerText = igstAmount.toFixed(2);
}

// Listen for changes
document.getElementById("cgst").addEventListener("input", calculateTaxes);
document.getElementById("sgst").addEventListener("input", calculateTaxes);
document.getElementById("igst").addEventListener("input", calculateTaxes);

// Also recalculate when the pre-tax total changes
document
  .getElementById("totalBeforeTax")
  .addEventListener("input", calculateTaxes);
/* ---------- MAIN CALCULATION ---------- */
function calculate() {
  let subtotal = 0;

  document.querySelectorAll("#items tr").forEach((row) => {
    const qty = +row.querySelector(".qty")?.value || 0;
    const price = +row.querySelector(".price")?.value || 0;

    const amount = qty * price;
    subtotal += amount;

    const [rs, ps] = splitAmount(amount);
    row.querySelector(".rs").innerText = rs;
    row.querySelector(".ps").innerText = ps;
  });

  /* ---------- Freight ---------- */
  let freight =
    (parseFloat(document.getElementById("freightRsInput").value) || 0) +
    (parseFloat(document.getElementById("freightPsInput").value) || 0) / 100;

  /* ---------- Before Tax ---------- */
  const beforeTax = subtotal;

  /* ---------- TAX CALCULATION ---------- */
  const cgst = parseFloat(document.getElementById("cgst")?.value) || 0;
  const sgst = parseFloat(document.getElementById("sgst")?.value) || 0;
  const igst = parseFloat(document.getElementById("igst")?.value) || 0;

  const cgstAmount = (beforeTax * cgst) / 100;
  const sgstAmount = (beforeTax * sgst) / 100;
  const igstAmount = (beforeTax * igst) / 100;

  // ✅ DISPLAY BELOW INPUT (FIXED)
  document.getElementById("cgstValue").innerText = cgstAmount.toFixed(2);
  document.getElementById("sgstValue").innerText = sgstAmount.toFixed(2);
  document.getElementById("igstValue").innerText = igstAmount.toFixed(2);

  const taxAmount = cgstAmount + sgstAmount + igstAmount;

  /* ---------- After Tax ---------- */
  const afterTax = beforeTax + taxAmount + freight;

  /* ---------- Others ---------- */
  let others =
    (parseFloat(document.getElementById("othersRsInput").value) || 0) +
    (parseFloat(document.getElementById("othersPsInput").value) || 0) / 100;

  /* ---------- Grand Total ---------- */
  const grandTotal = afterTax + others;

  /* ---------- Update UI ---------- */
  let [btrs, btps] = splitAmount(beforeTax);
  let [trs, tps] = splitAmount(taxAmount);
  let [atrs, atps] = splitAmount(afterTax);
  let [grs, gps] = splitAmount(grandTotal);

  document.getElementById("topTotalRs").innerText = btrs;
  document.getElementById("topTotalPs").innerText = btps;

  document.getElementById("beforeTaxRs").innerText = btrs;
  document.getElementById("beforeTaxPs").innerText = btps;

  document.getElementById("taxAmountRs").innerText = trs;
  document.getElementById("taxAmountPs").innerText = tps;

  document.getElementById("afterTaxRs").innerText = atrs;
  document.getElementById("afterTaxPs").innerText = atps;

  document.getElementById("grandTotalRs").innerText = grs;
  document.getElementById("grandTotalPs").innerText = gps;

  /* ---------- Amount in Words ---------- */
  updateAmountInWords(Math.floor(grandTotal));
}
