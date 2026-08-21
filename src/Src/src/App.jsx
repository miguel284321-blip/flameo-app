import { useState, useMemo } from "react";
import { Flame, ShoppingCart, Plus, Minus, X, Send, MapPin, User, Store, Bike, ChevronRight } from "lucide-react";

const MENU = {
  Empanadas: [
    { id: "e1", name: "Docena Empanadas de Pollo", desc: "12 empanadas artesanales de pollo", price: 10000, emoji: "🥟" },
    { id: "e2", name: "Docena Empanadas de Jamón y Queso", desc: "12 empanadas artesanales de J&Q", price: 13500, emoji: "🥟" },
    { id: "e3", name: "Combo 6 Empanadas + Choripán", desc: "6 empanadas a elección más un choripán", price: 10000, emoji: "🌭" },
    { id: "e4", name: "Combo 6 Empanadas de Carne + 1/2 Muzza", desc: "6 empanadas de carne más media pizza muzzarella", price: 11000, emoji: "🥟" },
    { id: "e5", name: "Combo Grande", desc: "1/2 muzza + media docena de empanadas + 1 hamburguesa común", price: 13000, emoji: "🎉" },
  ],
  Hamburguesas: [
    { id: "h1", name: "2 Hamburguesas", desc: "Doble carne, queso, lechuga y tomate", price: 7000, emoji: "🍔" },
    { id: "h2", name: "4 Hamburguesas", desc: "Ideal para compartir", price: 13500, emoji: "🍔" },
    { id: "h3", name: "6 Hamburguesas", desc: "Para el grupo completo", price: 17000, emoji: "🍔" },
  ],
  Tacos: [
    { id: "t1", name: "Taco Artesanal", desc: "Carne, lechuga, tomate, ketchup, mayonesa, savora, papa frita, huevo, chimichurri, zanahoria, limón y pica pica", price: 1000, emoji: "🌮" },
    { id: "t2", name: "Combo 6 Tacos", desc: "6 tacos artesanales", price: 6000, emoji: "🌮" },
  ],
  Pizzas: [
    { id: "z1", name: "Pizza Muzzarella con Aceitunas", desc: "Una pizza grande con aceitunas", price: 8500, emoji: "🍕" },
    { id: "z2", name: "2 Pizzas Muzzarella con Aceitunas", desc: "Dos pizzas grandes con aceitunas", price: 14000, emoji: "🍕" },
  ],
  Sandwiches: [
    { id: "s1", name: "Sándwich de Miga Clásico", desc: "Pan miga, jamón y queso — con delivery", price: 4000, emoji: "🥪" },
    { id: "s2", name: "Choripán", desc: "Chorizo a la parrilla en pan casero", price: 3000, emoji: "🌭" },
    { id: "s3", name: "2 Choripanes", desc: "Dos choripanes, precio combo", price: 5000, emoji: "🌭" },
    { id: "s4", name: "Super Sándwich Completo", desc: "Jamón, tomate, huevo y milanesa — para una persona", price: 8000, emoji: "🥪" },
  ],
  Bebidas: [
    { id: "d1", name: "Schneider", desc: "Cerveza lata 473cc", price: 2500, emoji: "🍺" },
  ],
};

const CATEGORIES = Object.keys(MENU);
const WHATSAPP_NUMBER = "5492355464023";

export default function App() {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [cart, setCart] = useState({});
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [sent, setSent] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    entrega: "Recoger",
    direccion: "",
    notas: "",
  });
  const [formError, setFormError] = useState("");

  const allItems = useMemo(() => Object.values(MENU).flat(), []);

  const cartLines = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ ...allItems.find((i) => i.id === id), qty }));
  }, [cart, allItems]);

  const itemCount = cartLines.reduce((sum, l) => sum + l.qty, 0);
  const total = cartLines.reduce((sum, l) => sum + l.qty * l.price, 0);

  function addItem(id) {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  }
  function decItem(id) {
    setCart((c) => {
      const next = { ...c, [id]: Math.max(0, (c[id] || 0) - 1) };
      return next;
    });
  }

  function buildMessage() {
    const lines = cartLines
      .map((l) => `• ${l.qty}x ${l.name} — $${(l.qty * l.price).toLocaleString("es-AR")}`)
      .join("\n");
    const entregaLine =
      form.entrega === "Domicilio"
        ? `🛵 Entrega a domicilio\n📍 Dirección: ${form.direccion || "—"}`
        : "🏬 Pasa a recoger a la tienda";

    return (
      `🔥 *NUEVO PEDIDO — FLAMEO* 🔥\n\n` +
      `👤 Cliente: ${form.nombre || "—"}\n` +
      `${entregaLine}\n\n` +
      `🧾 *Pedido:*\n${lines}\n\n` +
      `💰 *Total: $${total.toLocaleString("es-AR")}*\n` +
      (form.notas ? `\n📝 Notas: ${form.notas}` : "")
    );
  }

  function handleSend() {
    if (!form.nombre.trim()) {
      setFormError("Escribe tu nombre para el pedido.");
      return;
    }
    if (form.entrega === "Domicilio" && !form.direccion.trim()) {
      setFormError("Escribe la dirección de entrega.");
      return;
    }
    setFormError("");
    const message = buildMessage();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    setSent(true);
  }

  function resetOrder() {
    setCart({});
    setCheckoutOpen(false);
    setMobileCartOpen(false);
    setSent(false);
    setForm({ nombre: "", entrega: "Recoger", direccion: "", notas: "" });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFE9A8] via-[#FFCF8A] to-[#FF9F6B] text-[#2B2118] font-sans pb-24 md:pb-0">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Baloo 2', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        .ticket-edge-top { background-image: radial-gradient(circle at 8px 0, transparent 7px, #111111 7.5px); background-size: 16px 15px; background-repeat: repeat-x; }
        .ticket-edge-bottom { background-image: radial-gradient(circle at 8px 15px, transparent 7px, #111111 7.5px); background-size: 16px 15px; background-repeat: repeat-x; }
      `}</style>

      {/* Header */}
      <header className="bg-gradient-to-r from-[#E8271F] via-[#F0501B] to-[#FF8C1A] text-[#FFF6E5] sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-[#FFC72C] text-[#E8271F] rounded-full p-2">
              <Flame size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl leading-none tracking-tight">FLAMEO</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#FFC72C] font-semibold">Directo al fuego</p>
            </div>
          </div>
          <button
            onClick={() => setMobileCartOpen(true)}
            className="md:hidden relative bg-[#FFC72C] text-[#E8271F] rounded-full p-2.5 active:scale-95 transition"
            aria-label="Ver carrito"
          >
            <ShoppingCart size={20} strokeWidth={2.5} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#2B2118] text-[#FFF6E5] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
        </div>
        {/* Category tabs */}
        <div className="max-w-6xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-body font-semibold text-sm px-4 py-1.5 rounded-full whitespace-nowrap transition ${
                activeCategory === cat
                  ? "bg-[#FFC72C] text-[#E8271F]"
                  : "bg-black/15 text-[#FFF6E5]/90 hover:bg-black/25"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-[1fr_340px] gap-8">
        {/* Menu */}
        <main>
          <h2 className="font-display font-bold text-2xl mb-4 flex items-center gap-2">
            {activeCategory}
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8C1A]" />
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {MENU[activeCategory].map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="bg-gradient-to-br from-[#FFEFC0] via-[#FFDCA0] to-[#FFC192] rounded-2xl border-2 border-[#FF8C1A]/30 p-4 flex flex-col gap-2 hover:border-[#E8271F] transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-3xl">{item.emoji}</div>
                    <span className="font-display font-bold text-lg text-[#E8271F]">${item.price.toLocaleString("es-AR")}</span>
                  </div>
                  <h3 className="font-display font-bold text-base leading-tight">{item.name}</h3>
                  <p className="font-body text-sm text-[#2B2118]/60 flex-1">{item.desc}</p>
                  {qty === 0 ? (
                    <button
                      onClick={() => addItem(item.id)}
                      className="mt-1 bg-gradient-to-r from-[#E8271F] to-[#FF8C1A] text-white font-body font-semibold text-sm rounded-full py-2 flex items-center justify-center gap-1 active:scale-95 transition"
                    >
                      <Plus size={16} /> Agregar
                    </button>
                  ) : (
                    <div className="mt-1 flex items-center justify-between bg-white/50 rounded-full border-2 border-[#FFC72C] px-1 py-1">
                      <button
                        onClick={() => decItem(item.id)}
                        className="bg-[#FFC72C] text-[#2B2118] rounded-full p-1.5 active:scale-90 transition"
                        aria-label="Quitar uno"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-display font-bold">{qty}</span>
                      <button
                        onClick={() => addItem(item.id)}
                        className="bg-[#FFC72C] text-[#2B2118] rounded-full p-1.5 active:scale-90 transition"
                        aria-label="Agregar uno"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>

        {/* Desktop cart sidebar */}
        <aside className="hidden md:block">
          <div className="sticky top-32">
            <CartPanel
              cartLines={cartLines}
              total={total}
              onInc={addItem}
              onDec={decItem}
              onCheckout={() => setCheckoutOpen(true)}
            />
          </div>
        </aside>
      </div>

      {/* Mobile floating bar */}
      {itemCount > 0 && !mobileCartOpen && (
        <button
          onClick={() => setMobileCartOpen(true)}
          className="md:hidden fixed bottom-4 left-4 right-4 bg-[#111111] text-white rounded-2xl px-5 py-4 flex items-center justify-between shadow-xl active:scale-[0.98] transition z-30"
        >
          <span className="font-body font-semibold text-sm flex items-center gap-2">
            <span className="bg-[#FFC72C] text-[#E8271F] rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
              {itemCount}
            </span>
            Ver pedido
          </span>
          <span className="font-display font-bold text-lg">${total.toLocaleString("es-AR")}</span>
        </button>
      )}

      {/* Mobile cart drawer — opens like its own black window */}
      {mobileCartOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/80" onClick={() => setMobileCartOpen(false)} />
          <div className="relative bg-[#111111] text-white rounded-t-3xl p-4 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-display font-bold text-xl">Tu pedido</h2>
              <button onClick={() => setMobileCartOpen(false)} className="p-1">
                <X size={22} />
              </button>
            </div>
            <CartPanel
              cartLines={cartLines}
              total={total}
              onInc={addItem}
              onDec={decItem}
              onCheckout={() => {
                setMobileCartOpen(false);
                setCheckoutOpen(true);
              }}
              embedded
            />
          </div>
        </div>
      )}

      {/* Checkout modal — its own black window, opens over everything */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80"
            onClick={() => {
              setCheckoutOpen(false);
              setSent(false);
            }}
          />
          <div className="relative bg-[#111111] text-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            {!sent ? (
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-display font-bold text-xl">Datos del pedido</h2>
                  <button onClick={() => setCheckoutOpen(false)}>
                    <X size={20} />
                  </button>
                </div>

                <label className="block mb-3">
                  <span className="font-body text-xs font-semibold text-white/60 flex items-center gap-1 mb-1">
                    <User size={13} /> Tu nombre
                  </span>
                  <input
                    value={form.nombre}
                    onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                    placeholder="Ej. Ana Torres"
                    className="w-full bg-white/10 text-white placeholder-white/40 border-2 border-white/20 rounded-xl px-3 py-2 font-body focus:outline-none focus:border-[#FFC72C]"
                  />
                </label>

                <div className="mb-3">
                  <span className="font-body text-xs font-semibold text-white/60 mb-1 block">Tipo de entrega</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setForm((f) => ({ ...f, entrega: "Recoger" }))}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-body font-semibold text-sm border-2 transition ${
                        form.entrega === "Recoger"
                          ? "bg-[#FFC72C] border-[#FFC72C] text-[#2B2118]"
                          : "border-white/20 text-white/60"
                      }`}
                    >
                      <Store size={15} /> Recoger
                    </button>
                    <button
                      onClick={() => setForm((f) => ({ ...f, entrega: "Domicilio" }))}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-body font-semibold text-sm border-2 transition ${
                        form.entrega === "Domicilio"
                          ? "bg-[#FFC72C] border-[#FFC72C] text-[#2B2118]"
                          : "border-white/20 text-white/60"
                      }`}
                    >
                      <Bike size={15} /> Domicilio
                    </button>
                  </div>
                </div>

                {form.entrega === "Domicilio" && (
                  <label className="block mb-3">
                    <span className="font-body text-xs font-semibold text-white/60 flex items-center gap-1 mb-1">
                      <MapPin size={13} /> Dirección
                    </span>
                    <input
                      value={form.direccion}
                      onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))}
                      placeholder="Calle, número, barrio"
                      className="w-full bg-white/10 text-white placeholder-white/40 border-2 border-white/20 rounded-xl px-3 py-2 font-body focus:outline-none focus:border-[#FFC72C]"
                    />
                  </label>
                )}

                <label className="block mb-4">
                  <span className="font-body text-xs font-semibold text-white/60 mb-1 block">Notas (opcional)</span>
                  <textarea
                    value={form.notas}
                    onChange={(e) => setForm((f) => ({ ...f, notas: e.target.value }))}
                    placeholder="Ej. sin cebolla, tocar el timbre..."
                    rows={2}
                    className="w-full bg-white/10 text-white placeholder-white/40 border-2 border-white/20 rounded-xl px-3 py-2 font-body focus:outline-none focus:border-[#FFC72C] resize-none"
                  />
                </label>

                {formError && <p className="text-[#FF6B57] text-sm font-body font-semibold mb-3">{formError}</p>}

                <button
                  onClick={handleSend}
                  className="w-full bg-[#25D366] text-white font-body font-bold rounded-full py-3 flex items-center justify-center gap-2 active:scale-95 transition"
                >
                  <Send size={18} /> Enviar pedido por WhatsApp
                </button>
              </div>
            ) : (
              <ReceiptTicket
                cartLines={cartLines}
                total={total}
                form={form}
                onNewOrder={resetOrder}
                onClose={() => setCheckoutOpen(false)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CartPanel({ cartLines, total, onInc, onDec, onCheckout, embedded }) {
  return (
    <div className={embedded ? "" : "bg-gradient-to-br from-[#FFEFC0] via-[#FFDCA0] to-[#FFC192] rounded-2xl border-2 border-[#FF8C1A]/30 p-4 text-[#2B2118]"}>
      {!embedded && (
        <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2">
          <ShoppingCart size={20} /> Tu pedido
        </h2>
      )}
      {cartLines.length === 0 ? (
        <p className="font-body text-sm opacity-50 py-6 text-center">Aún no has agregado nada 🔥</p>
      ) : (
        <div className="space-y-3 mb-4">
          {cartLines.map((l) => (
            <div key={l.id} className="flex items-center gap-2">
              <span className="text-xl">{l.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-body font-semibold text-sm truncate">{l.name}</p>
                <p className="font-body text-xs opacity-50">${l.price.toLocaleString("es-AR")} c/u</p>
              </div>
              <div className={`flex items-center gap-1.5 rounded-full px-1 py-1 ${embedded ? "bg-white/10" : "bg-white/50"}`}>
                <button onClick={() => onDec(l.id)} className="bg-[#FFC72C] text-[#2B2118] rounded-full p-1 active:scale-90 transition">
                  <Minus size={12} />
                </button>
                <span className="font-display font-bold text-sm w-4 text-center">{l.qty}</span>
                <button onClick={() => onInc(l.id)} className="bg-[#FFC72C] text-[#2B2118] rounded-full p-1 active:scale-90 transition">
                  <Plus size={12} />
                </button>
              </div>
              <span className="font-display font-bold text-sm w-16 text-right">${(l.qty * l.price).toLocaleString("es-AR")}</span>
            </div>
          ))}
        </div>
      )}
      <div className={`border-t-2 border-dashed pt-3 flex items-center justify-between mb-4 ${embedded ? "border-white/20" : "border-[#2B2118]/15"}`}>
        <span className="font-display font-bold text-lg">Total</span>
        <span className={`font-display font-extrabold text-2xl ${embedded ? "text-[#FFC72C]" : "text-[#E8271F]"}`}>${total.toLocaleString("es-AR")}</span>
      </div>
      <button
        disabled={cartLines.length === 0}
        onClick={onCheckout}
        className="w-full bg-gradient-to-r from-[#E8271F] to-[#FF8C1A] disabled:opacity-30 disabled:cursor-not-allowed text-white font-body font-bold rounded-full py-3 flex items-center justify-center gap-1 active:scale-95 transition"
      >
        Continuar <ChevronRight size={18} />
      </button>
    </div>
  );
}

function ReceiptTicket({ cartLines, total, form, onNewOrder, onClose }) {
  return (
    <div className="p-1">
      <div className="ticket-edge-top h-2" />
      <div className="px-6 py-5 font-body">
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 bg-[#25D366]/20 text-[#4ADE80] rounded-full px-3 py-1 text-xs font-bold mb-2">
            ✓ Pedido enviado
          </div>
          <h2 className="font-display font-bold text-xl">¡Gracias, {form.nombre.split(" ")[0]}!</h2>
          <p className="text-sm text-white/60">Se abrió WhatsApp con tu pedido listo para enviar.</p>
        </div>

        <div className="border-2 border-dashed border-white/20 rounded-xl p-4 font-mono text-sm space-y-1">
          <p className="text-center font-display font-bold text-base mb-2 tracking-wide">*** FLAMEO ***</p>
          {cartLines.map((l) => (
            <div key={l.id} className="flex justify-between">
              <span>
                {l.qty}x {l.name}
              </span>
              <span>${(l.qty * l.price).toLocaleString("es-AR")}</span>
            </div>
          ))}
          <div className="border-t border-dashed border-white/20 my-2" />
          <div className="flex justify-between font-bold">
            <span>TOTAL</span>
            <span>${total.toLocaleString("es-AR")}</span>
          </div>
          <div className="border-t border-dashed border-white/20 my-2" />
          <p>{form.entrega === "Domicilio" ? "🛵 A domicilio" : "🏬 Para recoger"}</p>
        </div>

        <div className="flex gap-2 mt-5">
          <button
            onClick={onClose}
            className="flex-1 border-2 border-white/20 text-white font-body font-semibold rounded-full py-2.5 text-sm active:scale-95 transition"
          >
            Cerrar
          </button>
          <button
            onClick={onNewOrder}
            className="flex-1 bg-gradient-to-r from-[#E8271F] to-[#FF8C1A] text-white font-body font-bold rounded-full py-2.5 text-sm active:scale-95 transition"
          >
            Nuevo pedido
          </button>
        </div>
      </div>
      <div className="ticket-edge-bottom h-2" />
    </div>
  );
}
