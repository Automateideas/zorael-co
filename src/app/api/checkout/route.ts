import { NextResponse } from "next/server";
import { queueOrderToSheet } from "@/lib/order-sheet";
import { revalidatePath } from "next/cache";
import { getGateway } from "@/lib/payments";
import { priceCart, type CartLineInput } from "@/lib/pricing";
import { getOrderStore } from "@/lib/orders/store";
import { validateStock, decrementStock } from "@/lib/inventory";
import { getSession } from "@/lib/auth";
import { recordRedemption } from "@/lib/coupons";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  items?: CartLineInput[];
  method?: string;
  customer?: { name?: string; email?: string; phone?: string };
  address?: Record<string, string>;
  couponCode?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const method = body.method ?? "upi";
  const customer = {
    name: body.customer?.name?.trim() || "Guest",
    email: body.customer?.email?.trim() || undefined,
    phone: body.customer?.phone?.trim() || undefined,
  };

  // Orders are tied to a real account. The session cookie is the only source
  // of identity — a client-supplied user id is never trusted.
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in or create an account to place your order." },
      { status: 401 },
    );
  }

  const cart = await priceCart(items, {
    couponCode: body.couponCode,
    userId: session.userId,
    phone: customer.phone,
  });
  if (cart.lines.length === 0 || cart.total <= 0) {
    return NextResponse.json(
      { error: "No valid items in cart" },
      { status: 400 },
    );
  }

  // ── Stock validation ────────────────────────────────────────
  const stockCheck = await validateStock(
    cart.lines.map((l) => ({
      productId: l.productId,
      quantity: l.quantity,
      size: l.size,
      color: l.color,
    })),
  );
  if (!stockCheck.valid) {
    return NextResponse.json(
      {
        error: "Some items are out of stock or have insufficient quantity.",
        stockErrors: stockCheck.errors.map((e) => ({
          productId: e.productId,
          size: e.size,
          color: e.color,
          requested: e.requested,
          available: e.available,
          reason: e.reason,
        })),
      },
      { status: 409 },
    );
  }

  const store = getOrderStore();

  // Cash on delivery: no gateway call — order goes straight to pending.
  // Decrement stock immediately since COD orders are confirmed on placement.
  if (method === "cod") {
    const stockResult = await decrementStock(
      cart.lines.map((l) => ({
        productId: l.productId,
        quantity: l.quantity,
        size: l.size,
        color: l.color,
      })),
    );
    if (!stockResult.success) {
      return NextResponse.json(
        {
          error: "Some items went out of stock while you were checking out.",
          outOfStock: stockResult.failedLines.map((l) => l.productId),
        },
        { status: 409 },
      );
    }

    const order = await store.create({
      cart,
      method,
      customer,
      address: body.address,
      provider: "cod",
      status: "pending",
      userId: session.userId,
    });
    if (cart.couponCode) await recordRedemption(cart.couponCode);
    queueOrderToSheet(order);
  // Drop any cached "no orders yet" so the customer sees this one immediately.
  revalidatePath("/account/orders");
    return NextResponse.json({
      orderId: order.id,
      cod: true,
      amount: cart.totalMinor,
      currency: cart.currency,
      cart: {
        subtotal: cart.subtotal,
        shipping: cart.shipping,
        discount: cart.discount,
        couponCode: cart.couponCode,
        total: cart.total,
      },
    });
  }

  // Create the order record first so we can reference it with the gateway.
  const order = await store.create({
    cart,
    method,
    customer,
    address: body.address,
    status: "created",
    userId: session.userId,
  });
  if (cart.couponCode) await recordRedemption(cart.couponCode);
  // Drop any cached "no orders yet" so the customer sees this one immediately.
  revalidatePath("/account/orders");

  try {
    const gateway = getGateway();
    const result = await gateway.createOrder({
      orderId: order.id,
      amount: { amount: cart.totalMinor, currency: cart.currency },
      method,
      customer,
      notes: { orderId: order.id },
    });

    await store.update(order.id, {
      providerOrderId: result.providerOrderId,
      provider: result.provider,
    });

    return NextResponse.json({
      orderId: order.id,
      providerOrderId: result.providerOrderId,
      provider: result.provider,
      publicKey: result.publicKey,
      redirectUrl: result.redirectUrl,
      amount: cart.totalMinor,
      currency: cart.currency,
      cart: {
        subtotal: cart.subtotal,
        shipping: cart.shipping,
        discount: cart.discount,
        couponCode: cart.couponCode,
        total: cart.total,
      },
    });
  } catch (err) {
    await store.update(order.id, { status: "failed" });
    const message =
      err instanceof Error ? err.message : "Failed to create payment order";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
