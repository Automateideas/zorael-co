/**
 * ZORAEL & CO. — Orders → Google Sheet
 * ------------------------------------
 * The website POSTs every confirmed order here (COD on placement, online
 * payments once paid). Each order gets one row; if the same order arrives
 * again (payment callback + webhook), its row is updated, never duplicated.
 *
 * SETUP
 * 1. Open the Google Sheet → Extensions → Apps Script. Paste this file.
 * 2. Project Settings → Script Properties → Add property:
 *      ORDER_SHEET_SECRET = <a long random string>
 *    Put the same value in the website's ORDER_SHEET_SECRET env var.
 * 3. Deploy → New deployment → type "Web app":
 *      Execute as: Me
 *      Who has access: Anyone
 *    Copy the Web app URL (ends in /exec) into the website's
 *    ORDER_SHEET_WEBHOOK_URL env var.
 * 4. After editing this script later: Deploy → Manage deployments → Edit →
 *    Version "New version". The /exec URL stays the same.
 *
 * Test from the editor: run `testInsert` once (it also triggers the
 * permission prompt), then delete the TEST row.
 */

var SHEET_NAME = "Orders";

var HEADERS = [
  "Order ID",
  "Order Date",
  "Status",
  "Payment Method",
  "Customer Name",
  "Phone",
  "Email",
  "Address",
  "City",
  "State",
  "Pincode",
  "Items",
  "Total Qty",
  "Subtotal",
  "Shipping",
  "Discount",
  "Coupon",
  "Total",
  "Currency",
  "Payment ID",
  "Last Updated",
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    var secret = PropertiesService.getScriptProperties().getProperty("ORDER_SHEET_SECRET");
    if (!secret || body.secret !== secret) {
      return json_({ ok: false, error: "unauthorized" });
    }

    var order = body.order;
    if (!order || !order.id) {
      return json_({ ok: false, error: "missing order" });
    }

    // Two requests for one order can arrive together; serialise the writes.
    lock.waitLock(20000);

    var sheet = getSheet_();
    var row = toRow_(order);
    var existing = findRow_(sheet, order.id);

    if (existing > 0) {
      sheet.getRange(existing, 1, 1, row.length).setValues([row]);
      return json_({ ok: true, action: "updated", row: existing });
    }
    sheet.appendRow(row);
    return json_({ ok: true, action: "inserted", row: sheet.getLastRow() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignored) {}
  }
}

/** Health check: opening the /exec URL in a browser shows this. */
function doGet() {
  return json_({ ok: true, service: "zorael-order-sheet" });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    // Keep phone numbers and pincodes as text so leading zeros survive.
    sheet.getRange("F:F").setNumberFormat("@");
    sheet.getRange("K:K").setNumberFormat("@");
  }
  return sheet;
}

/** 1-based row number of the order, or -1. */
function findRow_(sheet, orderId) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;
  var match = sheet
    .getRange(2, 1, last - 1, 1)
    .createTextFinder(String(orderId))
    .matchEntireCell(true)
    .findNext();
  return match ? match.getRow() : -1;
}

function toRow_(o) {
  var c = o.customer || {};
  var a = o.address || {};
  var items = (o.items || [])
    .map(function (i) {
      var opts = [i.size, i.color].filter(Boolean).join(", ");
      return i.name + (opts ? " (" + opts + ")" : "") + " × " + i.quantity + " = " + i.lineTotal;
    })
    .join("\n");
  var qty = (o.items || []).reduce(function (n, i) {
    return n + (Number(i.quantity) || 0);
  }, 0);

  return [
    o.id,
    o.createdAt ? new Date(o.createdAt) : new Date(),
    o.status || "",
    o.method || "",
    c.name || a.name || "",
    c.phone || a.phone || "",
    c.email || "",
    [a.line1, a.line2].filter(Boolean).join(", "),
    a.city || "",
    a.state || "",
    a.pincode || a.postalCode || "",
    items,
    qty,
    o.subtotal,
    o.shipping,
    o.discount,
    o.couponCode || "",
    o.total,
    o.currency || "INR",
    o.providerPaymentId || "",
    new Date(),
  ];
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/** Run once from the editor to check the sheet and grant permissions. */
function testInsert() {
  var secret = PropertiesService.getScriptProperties().getProperty("ORDER_SHEET_SECRET");
  var res = doPost({
    postData: {
      contents: JSON.stringify({
        secret: secret,
        order: {
          id: "TEST-" + Date.now(),
          createdAt: new Date().toISOString(),
          status: "pending",
          method: "cod",
          customer: { name: "Test Customer", phone: "9999999999", email: "test@example.com" },
          address: { line1: "1 Test Street", city: "Delhi", state: "Delhi", pincode: "110001" },
          items: [{ name: "Test Product", size: "M", quantity: 1, lineTotal: 1000 }],
          subtotal: 1000,
          shipping: 0,
          discount: 0,
          total: 1000,
          currency: "INR",
        },
      }),
    },
  });
  Logger.log(res.getContent());
}
