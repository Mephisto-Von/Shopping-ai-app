import { useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useCartStore } from "../stores/cartStore";
import { formatPrice, formatDate } from "../utils/formatters";

const PAYMENT_METHODS = [
  { id: "cod", name: "Cash on Delivery", icon: "💵" },
  { id: "easypaisa", name: "Easypaisa", icon: "📱" },
  { id: "jazzcash", name: "JazzCash", icon: "📱" },
  { id: "card", name: "Credit/Debit Card", icon: "💳" },
];

export function Checkout() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { items, clearCart } = useCartStore();
  const totalPrice = useCartStore((s) => s.total());
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div class="flex flex-col items-center justify-center min-h-[70vh] px-4 pb-20">
        <div class="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
          <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
        </div>
        <p class="text-slate-500 dark:text-slate-400 mb-4">{t("cart.empty")}</p>
        <button onClick={() => setLocation("/")} class="px-6 py-2 bg-blue-500 text-white rounded-xl font-medium">
          {t("cart.continue_shopping")}
        </button>
      </div>
    );
  }

  const handleSubmit = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500));
    clearCart();
    setLocation("/orders");
  };

  return (
    <div class="pb-24">
      <div class="px-4 pt-4 pb-2">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("checkout.title")}</h1>
      </div>

      {/* Order Summary */}
      <div class="mx-4 mb-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
        <h2 class="font-semibold text-slate-800 dark:text-slate-100 mb-3">{t("checkout.order_summary")}</h2>
        <div class="space-y-2">
          {items.map((item) => (
            <div key={item.id} class="flex justify-between text-sm">
              <span class="text-slate-600 dark:text-slate-300">
                {item.title} x{item.quantity}
              </span>
              <span class="font-medium text-slate-800 dark:text-slate-100">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <div class="border-t border-slate-200 dark:border-slate-700 pt-2 mt-2 flex justify-between">
            <span class="font-bold text-slate-800 dark:text-slate-100">{t("cart.total")}</span>
            <span class="font-bold text-blue-500">{formatPrice(totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div class="mx-4 mb-4">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          {t("checkout.shipping_address")}
        </label>
        <textarea
          value={address}
          onChange={(e) => setAddress((e.target as HTMLTextAreaElement).value)}
          rows={3}
          class="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
          placeholder={t("checkout.address_placeholder")}
        />
      </div>

      {/* Payment Method */}
      <div class="mx-4 mb-4">
        <h2 class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t("checkout.payment_method")}</h2>
        <div class="space-y-2">
          {PAYMENT_METHODS.map((pm) => (
            <button
              key={pm.id}
              onClick={() => setPaymentMethod(pm.id)}
              class={`w-full p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                paymentMethod === pm.id
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              }`}
            >
              <span class="text-xl">{pm.icon}</span>
              <span class={`text-sm font-medium ${paymentMethod === pm.id ? "text-blue-600 dark:text-blue-400" : "text-slate-700 dark:text-slate-300"}`}>
                {pm.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div class="mx-4 mb-6">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          {t("checkout.notes")}
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes((e.target as HTMLInputElement).value)}
          class="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder={t("checkout.notes_placeholder")}
        />
      </div>

      {/* Submit */}
      <div class="fixed bottom-20 left-0 right-0 px-4 py-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
        <button
          onClick={handleSubmit}
          disabled={submitting}
          class="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        >
          {submitting ? t("common.processing") : `${t("checkout.place_order")} - ${formatPrice(totalPrice)}`}
        </button>
      </div>
    </div>
  );
}
