
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCart } from "../context/CartContext";

const defaultDeliveryZones = [
  {
    price: 2500,
    locations: ["Abule Egba",
      "Ogba",
      "Berger",
      "Ikeja",
      "Omole Phase 1 & 2",
      "Alakuko",
      "Kola",
      "Meran",
      "Iyana Ipaja",
      "Aboru",
      "Ijaiye",
      "Oshodi",
      "Mushin",
      "Ishaga",
      "Obawole",
      "Fagba",
    ],
  },
  {
    price: 3000,
    locations: [
      "Ikotun",
      "Egbeda",
      "Shasha",
      "Idimu",
      "Command",
      "Ilupeju",
      "Obanikoro",
      "Palmgroove",
      "Anthony",
      "Onipanu",
      "Maryland",
      "Fadeyi",
      "Magodo Phase 1 & 2",
      "Yaba",
      "Unilag",
      "Akoka",
    ],
  },
  {
    price: 3500,
    locations: ["Ojota",
      "Ketu",
      "Ikosi Ketu",
      "Alapere",
      "Mile 12",
      "Ogudu",
      "Shomolu",
      "Bariga",
      
    ],
  },
 {
    price: 4000,
    locations: [
      "Amuwo Odofin",
      "Ago Palace",
      "Cele",
      "Iyana Isolo",
      "Isolo",
      "Iyanoworo",
      "Costain",
      "Ojuelegba",
      "Aguda Surulere",
      "Surulere",
      "Ebutta Meta",
      "Oworonshoki",
      "Ijesha",
      "Gbagada",
    ],
  }, 
  {
    price: 4500,
    locations: [
      "Mile 2",
      "Ebutta Ero",
      "Iyana School",

      
    ],
  },
  {
    price: 5000,
    locations: [
      "Alagbado",
      "Ijegun",
      "Lagos Island",
      "Ejigbo",
      "Lekki Phase 1 & 2",
      "Satellite Town",
      "Abule Ado",
      "Orile Iganmu",
      "Iyana Ishashi",
      "Ojo",
      "LASU",
      "OPIC",
    ],
  },
  {
    price: 6500,
    locations: [
      "Ilaje Ajah",
      "LBS",
      "Olokonla",
      "Ajah",
      "Orchid",
      "Thomas Estate",
      "Addo Road",
      "VGC",
      "Ikate",
      "Agungi",
      "Lekki County",
      "Banana Island",
      "Victoria Island",
      "Ikoyi",
      "Oral Estate",
      "Osapa London",
      "Ikorodu",
      "Ogombo",
    ],
  },
  {
    price: 7000,
    locations: [
      "Tradefair",
      "Igbo Elerin",
      "Magbon",
      "Alaba",
      "Iyana School",
      
    ],
  },
  {
    price: 8000,
    locations: [
      "Awoyaya",
      "Abijo",
      "Ibeju Lekki",
      "Badagry",
      "Eputu",
      "Eleko",
      "Aradagun",
      "Igbo Efon",
      "Langbasa",
      "Agbara",
      "Aradagun",
      "Arepo",
      "Okokomaiko",
      "Ajah Eti-Osa"
      
    ],
  },
  {
    price: 10000,
    locations: ["Lakowe",
      "Epe",
    ],
  },
];

type DeliveryZone = {
  id?: number;
  name?: string;
  price: number;
  locations: string[];
  sort_order?: number;
  active?: boolean;
};

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();

  const [orderSent, setOrderSent] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  
const [deliveryZones, setDeliveryZones] =
  useState<DeliveryZone[]>(defaultDeliveryZones);

  const [storeSettings, setStoreSettings] = useState({
  lagos_delivery_enabled: true,
  outside_lagos_delivery_enabled: true,
  free_pickup: true,
  pickup_address: "16 Adalemo Street, Oke Koto, Agege",
  pickup_hours: "Monday-Friday, 10am-6pm",
  pickup_phone: "07082065518",
    bank_name: "OPAY",
  account_name: "JOLAOSHO QUDUS",
  account_number: "7048929600",
  store_open: true,
});

const [form, setForm] = useState({
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  deliveryLocation: "",
  paymentReference: "",
});


  useEffect(() => {
  let active = true;

  const loadDeliveryZones = async () => {
    const { data, error } = await supabase
      .from("delivery_zones")
      .select("id, name, price, locations, sort_order, active")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Error loading delivery zones:", error);
      return;
    }

    if (active && data && data.length > 0) {
      setDeliveryZones(data);
    }
  };

  loadDeliveryZones();

  return () => {
    active = false;
  };
}, []);

useEffect(() => {
  let active = true;

  const loadStoreSettings = async () => {
    const { data, error } = await supabase
      .from("store_settings")
      .select(`
        lagos_delivery_enabled,
        outside_lagos_delivery_enabled,
        free_pickup,
        pickup_address,
        pickup_hours,
        pickup_phone,
        bank_name,
        account_name,
        account_number,
        store_open
      `)
      .eq("id", 1)
      .single();

    if (error) {
      console.error("Error loading store settings:", error);
      return;
    }

    if (active && data) {
      setStoreSettings((prev) => ({
        ...prev,
        ...data,
      }));
    }
  };

  loadStoreSettings();

  return () => {
    active = false;
  };
}, []);

useEffect(() => {
  const selected = form.deliveryLocation;

  const isDisabled =
    (selected.startsWith("zone-") &&
      !storeSettings.lagos_delivery_enabled) ||
    (selected === "outside-lagos" &&
      !storeSettings.outside_lagos_delivery_enabled) ||
    (selected === "pickup" && !storeSettings.free_pickup);

  if (isDisabled) {
    setForm((prev) => ({
      ...prev,
      deliveryLocation: "",
    }));
  }
}, [
  form.deliveryLocation,
  storeSettings.lagos_delivery_enabled,
  storeSettings.outside_lagos_delivery_enabled,
  storeSettings.free_pickup,
]);


  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price.replace(/[₦,]/g, "")) * item.quantity,
    0
  );

  const isOutsideLagos =
    form.deliveryLocation === "outside-lagos";

  const selectedDeliveryIndex = form.deliveryLocation.startsWith("zone-")
    ? Number(form.deliveryLocation.replace("zone-", ""))
    : -1;

  const selectedDeliveryZone =
    selectedDeliveryIndex >= 0
      ? deliveryZones[selectedDeliveryIndex]
      : undefined;

  const deliveryFee =
    form.deliveryLocation === "pickup"
      ? 0
      : selectedDeliveryZone?.price || 0;

  const total = subtotal + deliveryFee;

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };
 
 
const handleSubmit = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (isSubmitting) return;

  if (cart.length === 0) {
    alert("Your bag is empty.");
    return;
  }

  if (!form.deliveryLocation) {
    alert("Please select a delivery option.");
    return;
  }

  if (!isOutsideLagos && !form.paymentReference.trim()) {
    alert("Please enter your payment reference or transfer name.");
    return;
  }

  const whatsappWindow = window.open("about:blank", "_blank");

  setIsSubmitting(true);

  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: form.name,
        phone: form.phone,
        email: form.email,
        address: form.address,
        city: form.city,
        state: form.state,
        deliveryLocation: isOutsideLagos
          ? "Outside Lagos"
          : form.deliveryLocation === "pickup"
            ? "Pickup"
            : `Lagos Delivery Zone ${selectedDeliveryIndex + 1}`,
        deliveryFee: isOutsideLagos ? null : deliveryFee,
        subtotal,
        total: isOutsideLagos ? null : total,
        paymentReference: form.paymentReference,
        items: cart.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit_price: Number(item.price.replace(/[₦,]/g, "")),
          color: item.color,
          size: item.size,
        })),
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Could not save your order.");
    }

    const newOrderNumber = `IGB-${String(result.orderNumber).padStart(6, "0")}`;

    const formattedItems = cart
      .map(
        (item) =>
          `• ${item.name} — ${item.color} — Size ${item.size} — Qty: ${item.quantity}`
      )
      .join("\n");

    const deliveryOption = isOutsideLagos
      ? "Outside Lagos — Delivery quote requested"
      : form.deliveryLocation === "pickup"
        ? "Pickup — FREE"
        : selectedDeliveryZone
          ? `Lagos Delivery — ₦${selectedDeliveryZone.price.toLocaleString()}`
          : "Not selected";

    const message = isOutsideLagos
      ? `
Hello IGBALODE BATA 👋

I would like to request a delivery quote for my order.

ORDER NUMBER: ${newOrderNumber}

CUSTOMER DETAILS
Name: ${form.name}
Phone: ${form.phone}
Email: ${form.email}

DELIVERY DETAILS
Address: ${form.address}
City/Town: ${form.city}
State: ${form.state}
Delivery Option: Outside Lagos

ORDER ITEMS
${formattedItems}

Footwear Subtotal: ₦${subtotal.toLocaleString()}

Please confirm the delivery fee to my location and the complete amount payable.

I will make payment after agreeing to the delivery charge.

Thank you.
      `.trim()
      : `
Hello IGBALODE BATA 👋

Order Number: ${newOrderNumber}

I placed an order, kindly confirm.

CUSTOMER DETAILS
Name: ${form.name}
Phone: ${form.phone}
Email: ${form.email}

DELIVERY DETAILS
Address: ${form.address}
City: ${form.city}
State: ${form.state}
Delivery Option: ${deliveryOption}

PAYMENT
Method: Bank Transfer
Payment Reference: ${form.paymentReference}

ORDER
${formattedItems}

Subtotal: ₦${subtotal.toLocaleString()}
Delivery Fee: ₦${deliveryFee.toLocaleString()}
Total: ₦${total.toLocaleString()}

Please confirm my order. Thank you.
      `.trim();

    const whatsappUrl =
      `https://wa.me/2347082065518?text=${encodeURIComponent(message)}`;

    if (whatsappWindow) {
      whatsappWindow.location.href = whatsappUrl;
    } else {
      window.open(whatsappUrl, "_blank");
    }

    setOrderNumber(newOrderNumber);

    
      clearCart();
    

    setOrderSent(true);
  } catch (error) {
    if (whatsappWindow) {
      whatsappWindow.close();
    }

    console.error("Checkout error:", error);

    alert(
      error instanceof Error
        ? `Your order could not be saved: ${error.message}`
        : "Your order could not be saved. Please try again."
    );
  } finally {
    setIsSubmitting(false);
  }
};

 

  // Order confirmation screen
  if (orderSent) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-6 py-24 text-center text-[#1c1b18]">
        <div className="max-w-[560px]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#171717]/15">
            <span className="text-2xl">✓</span>
          </div>

          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#77736b]">
            {isOutsideLagos ? "Delivery Quote Requested" : "Order Submitted"}
          </p>

          <div className="mx-auto mt-5 inline-flex items-center border border-[#171717]/10 bg-[#eeece5] px-5 py-3">
            <span className="text-[9px] uppercase tracking-[0.18em] text-[#77736b]">
              Order
            </span>

            <span className="ml-3 text-sm font-semibold tracking-[0.08em] text-[#1c1b18]">
              #{orderNumber}
            </span>
          </div>

          <h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">
            {isOutsideLagos
              ? "Let's arrange your delivery."
              : "Your order is on its way."}
          </h1>

          <p className="mx-auto mt-5 max-w-[460px] text-sm leading-6 text-[#68645d]">
            {isOutsideLagos
              ? "Your order details have been prepared and WhatsApp has been opened. We will confirm your delivery fee and the complete amount payable. You can make payment once you are comfortable with the delivery charge."
              : "Your order details have been prepared and WhatsApp has been opened for you to send your order to IGBALODE BATA. We'll confirm your payment and delivery details once your message is received."}
          </p>

          

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="bg-[#171717] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f5f3ee]"
            >
              Continue Shopping
            </Link>

            <Link
              href="/"
              className="border border-[#171717]/15 px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171717] transition hover:border-[#171717]"
            >
              Back Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Empty bag screen
  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-[#f5f3ee] px-6 py-24 text-[#1c1b18]">
        <div className="mx-auto max-w-[700px] text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#77736b]">
            Checkout
          </p>

          <h1 className="mt-4 font-display text-5xl">
            Your bag is empty
          </h1>

          <p className="mx-auto mt-5 max-w-[420px] text-sm leading-6 text-[#68645d]">
            Add something beautiful to your bag before checking out.
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-block bg-[#171717] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.18em] !text-[#f5f3ee]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f3ee] px-6 py-16 text-[#1c1b18] lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1200px]">
        <Link
          href="/bag"
          className="text-[10px] uppercase tracking-[0.2em] text-[#77736b] hover:text-[#171717]"
        >
          ← Back to Bag
        </Link>

        <div className="mt-10 grid gap-14 lg:grid-cols-[1.4fr_0.8fr]">
          <section>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#77736b]">
              Checkout
            </p>

            <h1 className="mt-3 font-display text-5xl">
              Your details
            </h1>

            <form onSubmit={handleSubmit} className="mt-10 space-y-8">


              {/* Customer Information */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#77736b]">
                  Customer Information
                </p>

                <p className="mt-2 text-xs leading-5 text-[#77736b]">
                  Enter your details so we can contact you about your order.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <input
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                  className="border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
                />

                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  required
                  className="border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
                />
              </div>

              <input
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email Address"
                required
                className="w-full border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
              />

              <textarea
                name="address"
                autoComplete="street-address"
                value={form.address}
                onChange={handleChange}
                placeholder="Delivery Address"
                required
                rows={3}
                className="w-full resize-none border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
              />

              <div className="grid gap-6 sm:grid-cols-2">
                <input
                  name="city"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  required
                  className="border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
                />

                <input
                  name="state"
                  autoComplete="address-level1"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  required
                  className="border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
                />
              </div>


              {/* Delivery Location */}
              <div className="mt-10">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Delivery Location
                </p>

                <p className="mt-2 text-xs leading-5 text-[#77736b]">
                  Select the delivery option that applies to you.
                </p>

                <div className="mt-5 space-y-3">

                  {/* Lagos Delivery Zones */}
                  {storeSettings.lagos_delivery_enabled && deliveryZones.map((zone: DeliveryZone, index: number) => {
                    const selected =
                      form.deliveryLocation === `zone-${index}`;

                    return (
                      <label
                        key={`${zone.price}-${index}`}
                        className={`block cursor-pointer border p-5 transition ${
                          selected
                            ? "border-[#171717] bg-[#eeece5]"
                            : "border-[#171717]/10 bg-transparent hover:border-[#171717]/30"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <input
                            type="radio"
                            name="deliveryLocation"
                            value={`zone-${index}`}
                            checked={selected}
                            onChange={handleChange}
                            required
                            className="mt-1 h-4 w-4 accent-[#171717]"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-4">
                              <p className="text-sm font-semibold">
                                ₦{zone.price.toLocaleString()}
                              </p>

                              {selected && (
                                <span className="text-[9px] font-semibold uppercase tracking-[0.15em]">
                                  Selected
                                </span>
                              )}
                            </div>

                            <p className="mt-3 text-xs leading-6 text-[#77736b]">
                              {zone.locations.join(" · ")}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}

                  {/* Pickup */}
                  {storeSettings.free_pickup && (
                  <label
                    className={`block cursor-pointer border p-5 transition ${
                      form.deliveryLocation === "pickup"
                        ? "border-[#171717] bg-[#eeece5]"
                        : "border-[#171717]/10 bg-transparent hover:border-[#171717]/30"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <input
                        type="radio"
                        name="deliveryLocation"
                        value="pickup"
                        checked={form.deliveryLocation === "pickup"}
                        onChange={handleChange}
                        required
                        className="mt-1 h-4 w-4 accent-[#171717]"
                      />

                      <div>
                        <div className="flex items-center gap-3">
                          <p className="text-sm font-semibold">Pickup</p>

                          <span className="text-sm font-semibold">FREE</span>
                        </div>

                        <p className="mt-3 text-xs leading-6 text-[#77736b]">
                          {storeSettings.pickup_address}
                          <br />
                          {storeSettings.pickup_hours}
                          <br />
                          {storeSettings.pickup_phone}
                          
                        </p>
                      </div>
                    </div>
                  </label>
                  )}

                  
                  {/* Outside Lagos */}
{storeSettings.outside_lagos_delivery_enabled && (
  
                  <label
                    className={`block cursor-pointer border p-5 transition ${
                      isOutsideLagos
                        ? "border-[#171717] bg-[#eeece5]"
                        : "border-[#171717]/10 bg-transparent hover:border-[#171717]/30"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <input
                        type="radio"
                        name="deliveryLocation"
                        value="outside-lagos"
                        checked={isOutsideLagos}
                        onChange={handleChange}
                        required
                        className="mt-1 h-4 w-4 accent-[#171717]"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-sm font-semibold">
                            Outside Lagos
                          </p>

                          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#77736b]">
                            Quote Required
                          </span>
                        </div>

                        <p className="mt-3 text-xs leading-6 text-[#77736b]">
                          For deliveries to other states. Your delivery fee
                          will be confirmed based on your location before
                          payment.
                        </p>

                        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1c1b18]">
                          Request delivery quote on WhatsApp
                        </p>
                      </div>
                    </div>
                  </label>
                   )}
                </div>
              </div>

              {/* Payment Method - Lagos Customers Only */}
              {!isOutsideLagos && (
                <div className="mt-10 border border-[#171717]/10 bg-[#eeece5] p-6 lg:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#77736b]">
                    Payment Method
                  </p>

                  <div className="mt-5 border border-[#171717]/15 bg-[#f5f3ee] p-5">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 h-3 w-3 rounded-full bg-[#171717]" />

                      <div>
                        <p className="text-sm font-medium">Bank Transfer</p>

                        <p className="mt-2 text-xs leading-5 text-[#77736b]">
                          Transfer the order amount to the account below.
                          Your order will be processed after payment is
                          confirmed.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-4 border-t border-[#171717]/10 pt-5">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.18em] text-[#77736b]">
                          Bank
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          {storeSettings.bank_name}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.18em] text-[#77736b]">
                          Account Name
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          {storeSettings.account_name}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] uppercase tracking-[0.18em] text-[#77736b]">
                          Account Number
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          {storeSettings.account_number}
                        </p>
                      </div>

                      <p className="mt-5 text-xs leading-5 text-[#77736b]">
                        After making the transfer, enter the name used for
                        the transfer or your bank transaction reference below.
                      </p>

                      <input
                        name="paymentReference"
                        value={form.paymentReference}
                        onChange={handleChange}
                        placeholder="Enter transfer name or payment reference"
                        required
                        className="mt-6 w-full border-b border-[#171717]/15 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-[#99958d] focus:border-[#171717]"
                      />

                      <div className="border-t border-[#171717]/10 pt-5">
                        <p className="text-[9px] uppercase tracking-[0.18em] text-[#77736b]">
                          Amount to Transfer
                        </p>

                        <p className="mt-2 font-display text-2xl text-[#1c1b18]">
                          ₦{total.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Outside Lagos Information */}
              {isOutsideLagos && (
                <div className="mt-10 border border-[#171717]/10 bg-[#eeece5] p-6 lg:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#77736b]">
                    Before You Continue
                  </p>

                  <p className="mt-4 text-sm leading-7 text-[#68645d]">
                    You will not be required to make payment at this stage.
                    Submit your order details through WhatsApp so we can
                    confirm the delivery fee for your location.
                  </p>

                  <p className="mt-3 text-sm leading-7 text-[#68645d]">
                    Once you agree to the delivery fee and complete order
                    amount, we will provide payment details.
                  </p>
                </div>
              )}

              {!storeSettings.store_open && (
  <div className="mt-6 border border-[#171717]/10 bg-[#eeece5] p-6">
    <p className="text-sm font-semibold uppercase tracking-[0.15em]">
      Temporarily Closed
    </p>

    <p className="mt-3 text-sm leading-7 text-[#68645d]">
      We're currently not accepting orders. Please check back soon.
    </p>
  </div>
)}

              {/* Submit Button */}
              <button
  type="submit"
  disabled={isSubmitting || !storeSettings.store_open}
  className="mt-5 w-full bg-[#171717] px-6 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f5f3ee] transition hover:bg-[#33312d] disabled:cursor-not-allowed disabled:opacity-50"
>
  {!storeSettings.store_open
  ? "Store Temporarily Closed"
  : isSubmitting
    ? "Saving Your Order..."
    : isOutsideLagos
      ? "Request Delivery Quote on WhatsApp"
      : "I've Made the Transfer — Send My Order"}
</button>
            </form>
          </section>

          {/* Order Summary */}
          <aside className="h-fit border border-[#171717]/10 bg-[#eeece5] p-7 lg:p-9">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#77736b]">
              Order Summary
            </p>

            <div className="mt-7 space-y-5">
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.color}-${item.size}`}
                  className="flex justify-between gap-5 border-b border-[#171717]/10 pb-5"
                >
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>

                    <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#77736b]">
                      {item.color} · Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>

                  <p className="whitespace-nowrap text-sm">
                    ₦
                    {(
                      Number(item.price.replace(/[₦,]/g, "")) *
                      item.quantity
                    ).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 border-t border-[#171717]/10 pt-6">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.18em]">
                  Subtotal
                </span>

                <span className="text-sm">
                  ₦{subtotal.toLocaleString()}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-[#77736b]">Delivery</span>

                <span>
                  {isOutsideLagos
                    ? "To be confirmed"
                    : form.deliveryLocation === "pickup"
                      ? "FREE"
                      : deliveryFee > 0
                        ? `₦${deliveryFee.toLocaleString()}`
                        : "Select location"}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#171717]/10 pt-5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                  {isOutsideLagos ? "Footwear Subtotal" : "Total"}
                </span>

                <span className="font-display text-2xl">
                  ₦{(isOutsideLagos ? subtotal : total).toLocaleString()}
                </span>
              </div>
            </div>

            <p className="mt-5 text-xs leading-5 text-[#77736b]">
              {isOutsideLagos
                ? "Your final delivery fee and total amount will be confirmed with you on WhatsApp before payment."
                : "Delivery charges are based on your selected location."}
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
