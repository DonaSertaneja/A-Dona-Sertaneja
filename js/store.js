/* ==========================================================================
   A Dona Sertaneja — Gerenciamento de Estado, Carrinho, Pedidos e WhatsApp
   ========================================================================== */

(function () {
  const KEYS = {
    CART: "dona_sertaneja_cart_v1",
    FAVS: "dona_sertaneja_favs_v1",
    ORDERS: "dona_sertaneja_orders_v1",
    PROFILE: "dona_sertaneja_profile_v1",
    SEEN_SPLASH: "dona_sertaneja_seen_splash_v1"
  };

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore quota errors */
    }
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  const state = {
    cart: safeParse(KEYS.CART, []),
    favorites: safeParse(KEYS.FAVS, ["feijoada-familia", "baiao-individual"]),
    orders: safeParse(KEYS.ORDERS, []),
    profile: safeParse(KEYS.PROFILE, {
      name: "",
      phone: "",
      address: "",
      reference: "",
      deliveryMode: "entrega",
      scheduleDay: "sabado",
      scheduleSlot: "11:45 – 12:30",
      paymentMethod: "pix",
      changeFor: ""
    })
  };

  const listeners = new Set();

  function notify() {
    safeSave(KEYS.CART, state.cart);
    safeSave(KEYS.FAVS, state.favorites);
    safeSave(KEYS.ORDERS, state.orders);
    safeSave(KEYS.PROFILE, state.profile);
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  function getItemById(id) {
    return window.MENU_ITEMS.find((item) => item.id === id) || null;
  }

  function isItemInMenuMode(item, mode) {
    if (!item) return false;
    if (!mode || mode === "ambos") return true;
    return !item.menus || item.menus.includes(mode);
  }

  function pruneCartForMenuMode(mode) {
    if (!mode || mode === "ambos") return 0;
    const before = state.cart.length;
    state.cart = state.cart.filter((ci) => {
      const prod = getItemById(ci.productId);
      return isItemInMenuMode(prod, mode);
    });
    const removed = before - state.cart.length;
    if (removed > 0) notify();
    return removed;
  }

  /* Preço atual de um adicional (a Dona pode ter alterado os valores) */
  function currentExtraPrice(id, fallback) {
    const ex = (window.EXTRA_ADDONS || []).find((e) => e.id === id);
    return ex ? Number(ex.price) : Number(fallback);
  }

  /* Recalcula os itens já na sacola com os preços vigentes. Retorna true se algo mudou. */
  function repriceCart() {
    let changed = false;
    state.cart.forEach((ci) => {
      const prod = getItemById(ci.productId);
      if (!prod) return;
      const extras = (ci.extras || []).map((e) => {
        const p = currentExtraPrice(e.id, e.price);
        return p === Number(e.price) ? e : Object.assign({}, e, { price: p });
      });
      const base = Number(prod.price);
      const unit =
        base + extras.reduce((s, e) => s + Number(e.price) * Number(e.qty || 1), 0);
      if (base !== Number(ci.basePrice) || unit !== Number(ci.unitPrice)) {
        ci.basePrice = base;
        ci.extras = extras;
        ci.unitPrice = unit;
        changed = true;
      }
    });
    if (changed) notify();
    return changed;
  }

  function computeCartSignature(productId, extras, notes) {
    const extraIds = (extras || [])
      .map((e) => `${e.id}:${e.qty || 1}`)
      .sort()
      .join(",");
    return `${productId}|${extraIds}|${(notes || "").trim().toLowerCase()}`;
  }

  function addToCart(productId, qty = 1, extras = [], notes = "") {
    const product = getItemById(productId);
    if (!product) return null;

    const cleanExtras = (extras || [])
      .filter((e) => e && (e.qty || 1) > 0)
      .map((e) => Object.assign({}, e, { price: currentExtraPrice(e.id, e.price) }));
    const sig = computeCartSignature(productId, cleanExtras, notes);
    const existing = state.cart.find((c) => c.signature === sig);

    const extrasUnitTotal = cleanExtras.reduce(
      (sum, e) => sum + Number(e.price) * Number(e.qty || 1),
      0
    );
    const unitPrice = Number(product.price) + extrasUnitTotal;

    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        uid: "ci_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        signature: sig,
        productId: product.id,
        name: product.name,
        shortName: product.shortName || product.name,
        portion: product.portion,
        image: product.image,
        basePrice: Number(product.price),
        extras: cleanExtras,
        notes: (notes || "").trim(),
        unitPrice,
        qty
      });
    }
    notify();
    return true;
  }

  function updateCartQty(uid, delta) {
    const idx = state.cart.findIndex((c) => c.uid === uid);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    notify();
  }

  function removeCartItem(uid) {
    state.cart = state.cart.filter((c) => c.uid !== uid);
    notify();
  }

  function clearCart() {
    state.cart = [];
    notify();
  }

  function getCartCount() {
    return state.cart.reduce((acc, item) => acc + item.qty, 0);
  }

  function getCartSubtotal() {
    return state.cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  }

  function getDeliveryFee(mode) {
    const m = mode || state.profile.deliveryMode || "entrega";
    if (m === "retirada") return 0;
    return Number(window.STORE_CONFIG.deliveryFee || 0);
  }

  function toggleFavorite(productId) {
    const idx = state.favorites.indexOf(productId);
    let added = false;
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push(productId);
      added = true;
    }
    notify();
    return added;
  }

  function isFavorite(productId) {
    return state.favorites.includes(productId);
  }

  function updateProfile(patch) {
    state.profile = Object.assign({}, state.profile, patch);
    notify();
  }

  function buildWhatsAppMessage(order) {
    const cfg = window.STORE_CONFIG;
    const dayObj = cfg.scheduleDays.find((d) => d.id === order.scheduleDay);
    const dayLabel = dayObj ? dayObj.label : order.scheduleDay;
    const payObj = cfg.paymentMethods.find((p) => p.id === order.paymentMethod);
    const payLabel = payObj ? payObj.label : order.paymentMethod;

    const menuLabel =
      order.menuMode && window.MENU_MODES && window.MENU_MODES[order.menuMode]
        ? window.MENU_MODES[order.menuMode].label
        : null;

    const lines = [
      `👑 *NOVO PEDIDO — ${cfg.name.toUpperCase()}*`,
      `📋 *Pedido:* #${order.code}`,
      ...(menuLabel ? [`🍽️ *Cardápio:* ${menuLabel}`] : []),
      `📅 *Encomenda para:* ${dayLabel} (${order.scheduleSlot})`,
      `────────────────────`,
      `*ITENS DO PEDIDO:*`
    ];

    order.items.forEach((item) => {
      lines.push(
        `• *${item.qty}x ${item.name}* — ${formatBRL(item.unitPrice * item.qty)}`
      );
      if (item.extras && item.extras.length) {
        item.extras.forEach((ex) => {
          lines.push(
            `   + ${ex.qty || 1}x ${ex.name} (${formatBRL(ex.price * (ex.qty || 1))})`
          );
        });
      }
      if (item.notes) {
        lines.push(`   📝 Obs: ${item.notes}`);
      }
    });

    lines.push(`────────────────────`);
    lines.push(`Subtotal: ${formatBRL(order.subtotal)}`);
    lines.push(
      order.deliveryMode === "entrega"
        ? `Entrega (Praia de Pitangui): ${formatBRL(order.deliveryFee)}`
        : `Retirada no Local: Grátis`
    );
    lines.push(`💰 *TOTAL: ${formatBRL(order.total)}*`);
    lines.push(`────────────────────`);
    lines.push(`👤 *Cliente:* ${order.customerName}`);
    if (order.customerPhone) {
      lines.push(`📱 *Telefone:* ${order.customerPhone}`);
    }
    if (order.deliveryMode === "entrega") {
      lines.push(`📍 *Endereço (Praia de Pitangui):* ${order.address}`);
      if (order.reference) {
        lines.push(`🧭 *Referência:* ${order.reference}`);
      }
    } else {
      lines.push(`🏪 *Modalidade:* Retirada na Praia de Pitangui`);
    }
    lines.push(`💳 *Pagamento:* ${payLabel}`);
    if (order.paymentMethod === "dinheiro" && order.changeFor) {
      lines.push(`💵 *Troco para:* ${order.changeFor}`);
    }
    if (order.generalNotes) {
      lines.push(`📝 *Observações gerais:* ${order.generalNotes}`);
    }
    lines.push(``);
    lines.push(`_Enviado pelo App Oficial A Dona Sertaneja_ 🍲✨`);

    return lines.join("\n");
  }

  function createOrder(checkoutData) {
    const subtotal = getCartSubtotal();
    const deliveryFee = getDeliveryFee(checkoutData.deliveryMode);
    const total = subtotal + deliveryFee;
    const code = String(Math.floor(1000 + Math.random() * 9000));

    const order = {
      id: "ord_" + Date.now(),
      code,
      createdAt: new Date().toISOString(),
      status: "enviado",
      items: JSON.parse(JSON.stringify(state.cart)),
      subtotal,
      deliveryFee,
      total,
      deliveryMode: checkoutData.deliveryMode,
      menuMode: checkoutData.menuMode || null,
      scheduleDay: checkoutData.scheduleDay,
      scheduleSlot: checkoutData.scheduleSlot,
      customerName: checkoutData.name.trim(),
      customerPhone: (checkoutData.phone || "").trim(),
      address: (checkoutData.address || "").trim(),
      reference: (checkoutData.reference || "").trim(),
      paymentMethod: checkoutData.paymentMethod,
      changeFor: (checkoutData.changeFor || "").trim(),
      generalNotes: (checkoutData.generalNotes || "").trim()
    };

    const message = buildWhatsAppMessage(order);
    order.whatsappMessage = message;
    order.whatsappUrl = `https://wa.me/${window.STORE_CONFIG.whatsappPrimary}?text=${encodeURIComponent(
      message
    )}`;

    state.orders.unshift(order);
    if (state.orders.length > 25) state.orders.pop();

    updateProfile({
      name: order.customerName,
      phone: order.customerPhone,
      address: order.address,
      reference: order.reference,
      deliveryMode: order.deliveryMode,
      scheduleDay: order.scheduleDay,
      scheduleSlot: order.scheduleSlot,
      paymentMethod: order.paymentMethod,
      changeFor: order.changeFor
    });

    state.cart = [];
    notify();
    return order;
  }

  function reorder(orderId) {
    const ord = state.orders.find((o) => o.id === orderId);
    if (!ord) return false;
    ord.items.forEach((item) => {
      addToCart(item.productId, item.qty, item.extras || [], item.notes || "");
    });
    return true;
  }

  function hasSeenSplash() {
    return Boolean(safeParse(KEYS.SEEN_SPLASH, false));
  }

  function markSplashSeen() {
    safeSave(KEYS.SEEN_SPLASH, true);
  }

  window.Store = {
    state,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    formatBRL,
    normalizeText,
    getItemById,
    isItemInMenuMode,
    pruneCartForMenuMode,
    repriceCart,
    addToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    getCartCount,
    getCartSubtotal,
    getDeliveryFee,
    toggleFavorite,
    isFavorite,
    updateProfile,
    createOrder,
    reorder,
    buildWhatsAppMessage,
    hasSeenSplash,
    markSplashSeen
  };
})();
