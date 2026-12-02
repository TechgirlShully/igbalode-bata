
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Supabase server configuration is missing." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const {
      fullName,
      phone,
      email,
      address,
      city,
      state,
      deliveryLocation,
      deliveryFee,
      subtotal,
      total,
      paymentReference,
      items,
    } = body;

    if (
      !fullName ||
      !phone ||
      !deliveryLocation ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "Please provide all required order details." },
        { status: 400 }
      );
    }

    if (
      items.some(
        (item: any) =>
          !item.name ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          !Number.isFinite(Number(item.unit_price)) ||
          Number(item.unit_price) < 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid order items." },
        { status: 400 }
      );
    }

    const isOutsideLagos = deliveryLocation === "Outside Lagos";

    const safeSubtotal = Number(subtotal);
    const safeDeliveryFee = isOutsideLagos ? null : Number(deliveryFee);
    const safeTotal = isOutsideLagos ? null : Number(total);

    if (
      !Number.isFinite(safeSubtotal) ||
      safeSubtotal < 0 ||
      (!isOutsideLagos &&
        (!Number.isFinite(safeDeliveryFee) ||
          safeDeliveryFee! < 0 ||
          !Number.isFinite(safeTotal) ||
          safeTotal! < 0))
    ) {
      return NextResponse.json(
        { error: "Invalid order amount." },
        { status: 400 }
      );
    }

    
// Find existing customer using their phone number
const { data: existingCustomer, error: lookupError } = await supabase
  .from("customers")
  .select("id")
  .eq("phone", phone)
  .maybeSingle();

if (lookupError) throw lookupError;

let customerId: string;

if (existingCustomer) {
  // Update existing customer details
  const { error: updateError } = await supabase
    .from("customers")
    .update({
      full_name: fullName,
      email: email || null,
      address: address || null,
      city: city || null,
      state: state || null,
    })
    .eq("id", existingCustomer.id);

  if (updateError) throw updateError;

  customerId = existingCustomer.id;
} else {
  // Create a new customer
  const { data: newCustomer, error: customerError } = await supabase
    .from("customers")
    .insert({
      full_name: fullName,
      phone,
      email: email || null,
      address: address || null,
      city: city || null,
      state: state || null,
    })
    .select("id")
    .single();

  if (customerError) throw customerError;

  customerId = newCustomer.id;
}


    // Create order record
    // Create order record
const { data: order, error: orderError } = await supabase
  .from("orders")
  .insert({
    customer_id: customerId,
        delivery_location: deliveryLocation,
        delivery_address: address || null,
        delivery_fee: safeDeliveryFee,
        subtotal: safeSubtotal,
        total: safeTotal,
        payment_reference: paymentReference || null,
        payment_status: "pending",
        status: "pending",
      })
      .select("id, order_number")
      .single();

    if (orderError) throw orderError;

    // Save individual products in the order
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: null,
      product_name: item.name,
      color: item.color || null,
      size: item.size || null,
      quantity: item.quantity,
      unit_price: Number(item.unit_price),
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsError) throw itemsError;

    return NextResponse.json({
      success: true,
      orderNumber: order.order_number,
      orderId: order.id,
    });
  } catch (error) {
  console.error("Checkout error:", error);

  const errorMessage =
  error && typeof error === "object"
    ? JSON.stringify(error)
    : String(error);

  return NextResponse.json(
    {
      error:
        process.env.NODE_ENV === "development"
          ? errorMessage
          : "We couldn't save your order. Please try again.",
    },
    { status: 500 }
  );
}
}
