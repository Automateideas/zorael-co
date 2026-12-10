import { after } from "next/server";
import type { Order } from "./orders/store";

/**
 * Mirrors confirmed orders into a Google Sheet through an Apps Script web app
 * (scripts/google-apps-script/order-sheet.gs). Off unless both env vars are
 * set. Runs after the response, so a slow or failing sheet never delays or
 * breaks checkout; the database stays the source of truth.
 *
 *   ORDER_SHEET_WEBHOOK_URL  the Apps Script web app's /exec URL
 *   ORDER_SHEET_SECRET       shared secret, also set in the script's properties
 */
/** Accepts the full /exec URL or just the deployment id ("AKfycb…"). */
function sheetUrl(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  if (/^https:\/\//i.test(value)) return value;
  if (/^AKfy[\w-]+$/.test(value)) return `https://script.google.com/macros/s/${value}/exec`;
  console.error("[order-sheet] ORDER_SHEET_WEBHOOK_URL is not an Apps Script URL or deployment id");
  return null;
}

export function queueOrderToSheet(order: Order | null | undefined): void {
  if (!order) return;
  const url = sheetUrl(process.env.ORDER_SHEET_WEBHOOK_URL);
  const secret = process.env.ORDER_SHEET_SECRET?.trim();
  if (!url || !secret) return;

  const payload = {
    secret,
    order: {
      id: order.id,
      createdAt: order.createdAt,
      status: order.status,
      method: order.method,
      customer: order.customer,
      address: order.address ?? {},
      items: order.cart.lines.map((l) => ({
        name: l.name,
        size: l.size,
        color: l.color,
        quantity: l.quantity,
        lineTotal: l.lineTotal,
      })),
      subtotal: order.cart.subtotal,
      shipping: order.cart.shipping,
      discount: order.cart.discount,
      couponCode: order.cart.couponCode,
      total: order.cart.total,
      currency: order.cart.currency,
      providerPaymentId: order.providerPaymentId,
    },
  };

  after(async () => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        // Apps Script answers through a redirect to googleusercontent.com.
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
      });
      const text = await res.text();
      let result: { ok?: boolean; error?: string } = {};
      try {
        result = JSON.parse(text);
      } catch {
        // An HTML body means a wrong URL or a deployment without "Anyone" access.
      }
      if (!res.ok || !result.ok) {
        console.error("[order-sheet] rejected", order.id, res.status, result.error ?? text.slice(0, 200));
      }
    } catch (err) {
      console.error("[order-sheet] request failed", order.id, err);
    }
  });
}
