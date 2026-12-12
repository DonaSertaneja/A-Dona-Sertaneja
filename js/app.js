/* ==========================================================================
   A Dona Sertaneja — Controlador Principal da Interface (PWA)
   ========================================================================== */

(function () {
  const Store = window.Store;
  const CFG = window.STORE_CONFIG;
  const Cloud = window.DonaCloud;

  const initialLive = Cloud ? Cloud.getInitialConfig() : {
    activeMenu: CFG.defaultMenuMode || "feijoada",
    ordersOpen: true,
    weekendNote: "Pedidos limitados • Entrega fixa Praia de Pitangui R$ 5,00"
  };

  const ui = {
    activeTab: "home",
    activeCategory: "todos",
    activeMenuMode: initialLive.activeMenu || "feijoada",
    ordersOpen: initialLive.ordersOpen !== false,
    weekendNote: initialLive.weekendNote || "Pedidos limitados • Entrega fixa Praia de Pitangui R$ 5,00",
    pricesKey: JSON.stringify(initialLive.prices || {}),
    searchQuery: "",
    sortBy: "featured",
    maxPrice: 0,
    detailProduct: null,
    detailQty: 1,
    detailExtras: {},
    deferredPrompt: null,
    toastTimer: null
  };

  function getActiveModeMeta() {
    return (window.MENU_MODES && window.MENU_MODES[ui.activeMenuMode]) || window.MENU_MODES.feijoada;
  }

  function getActiveCategories() {
    return window.CATEGORIES.filter(
      (c) => !c.menus || ui.activeMenuMode === "ambos" || c.menus.includes(ui.activeMenuMode)
    );
  }

  function getActiveMenuItems() {
    return window.MENU_ITEMS.filter((item) => Store.isItemInMenuMode(item, ui.activeMenuMode));
  }

  function getActiveExtras() {
    return window.EXTRA_ADDONS.filter(
      (ex) => !ex.menus || ui.activeMenuMode === "ambos" || ex.menus.includes(ui.activeMenuMode)
    );
  }

  function applyLiveConfig(cfg, showPruneToast = false) {
    if (!cfg) return;
    ui.activeMenuMode = cfg.activeMenu || "feijoada";
    ui.ordersOpen = cfg.ordersOpen !== false;
    ui.weekendNote = cfg.weekendNote || "Pedidos limitados • Entrega fixa Praia de Pitangui R$ 5,00";
    ui.pricesKey = JSON.stringify(cfg.prices || {});

    const availCats = getActiveCategories();
    if (!availCats.some((c) => c.id === ui.activeCategory)) {
      ui.activeCategory = "todos";
    }

    const removed = Store.pruneCartForMenuMode(ui.activeMenuMode);
    if (removed > 0 && showPruneToast) {
      showToast("Atualizamos sua sacola para o cardápio deste fim de semana.");
    }

    /* Se a Dona mudou algum preço, a sacola passa a refletir os valores novos */
    const repriced = Store.repriceCart();
    if (repriced && showPruneToast) {
      showToast("Alguns preços foram atualizados na sua sacola.");
    }

    renderModeBranding();
    renderCategories();
    renderQuickTags();
    renderMenu();
    renderCartIndicators();
    if (ui.activeTab === "favorites") renderFavoritesTab();
  }

  function renderModeBranding() {
    const meta = getActiveModeMeta();
    const splashPills = $("splashHighlights");
    if (splashPills && meta.splashPills) {
      splashPills.innerHTML = meta.splashPills
        .map((p) => `<div class="splash-pill">${escapeHtml(p)}</div>`)
        .join("");
    }
    const searchEl = $("searchInput");
    if (searchEl) searchEl.placeholder = meta.searchPlaceholder || "Buscar no cardápio...";

    const bannerTitle = $("promoBannerTitle");
    const bannerNote = $("promoBannerNote");
    const bannerIcon = $("promoStripIcon");
    if (bannerTitle) bannerTitle.textContent = meta.bannerTitle;
    if (bannerNote) bannerNote.textContent = ui.weekendNote;
    if (bannerIcon) {
      bannerIcon.textContent =
        ui.activeMenuMode === "baiao" ? "🥘" : ui.activeMenuMode === "feijoada" ? "🍲" : "👑";
    }

    const closedEl = $("closedBanner");
    if (closedEl) closedEl.classList.toggle("hidden", ui.ordersOpen);

    const statusPill = document.querySelector(".status-open-pill");
    if (statusPill) {
      statusPill.textContent = ui.ordersOpen
        ? `● ${meta.badge}`
        : "● Encomendas encerradas no momento";
      statusPill.style.color = ui.ordersOpen ? "#6EE7B7" : "#FCA5A5";
      statusPill.style.background = ui.ordersOpen
        ? "rgba(52, 211, 153, 0.14)"
        : "rgba(240, 98, 98, 0.16)";
    }
  }

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => el.classList.add("hidden"), 2500);
  }

  function openModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.add("hidden");
    const anyOpen = document.querySelector(".sheet-overlay:not(.hidden)");
    if (!anyOpen) document.body.style.overflow = "";
  }

  /* ==================== SPLASH ==================== */
  function initSplash() {
    const splash = $("splashScreen");
    if (Store.hasSeenSplash()) {
      splash.classList.add("hidden");
      return;
    }
    $("btnEnterApp").addEventListener("click", () => {
      Store.markSplashSeen();
      splash.classList.add("fade-out");
      setTimeout(() => splash.classList.add("hidden"), 360);
    });
  }

  /* ==================== HEADER & DELIVERY MODE ==================== */
  function renderHeader() {
    const mode = Store.state.profile.deliveryMode || "entrega";
    const labelEl = $("headerDeliveryModeLabel");
    const valEl = $("headerLocationValue");
    if (mode === "retirada") {
      labelEl.textContent = "Retirada no local";
      valEl.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> Praia de Pitangui • Grátis`;
    } else {
      labelEl.textContent = "Entregar em";
      valEl.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> Praia de Pitangui • ${Store.formatBRL(CFG.deliveryFee)}`;
    }
  }

  /* ==================== CATEGORIES & QUICK TAGS ==================== */
  function renderCategories() {
    const strip = $("categoryStrip");
    const cats = getActiveCategories();
    strip.classList.toggle("cols-3", cats.length === 3);
    strip.innerHTML = cats.map((cat) => {
      const active = ui.activeCategory === cat.id ? "active" : "";
      return `
        <button class="cat-pill ${active}" data-cat="${cat.id}" type="button">
          <div class="cat-thumb-ring">
            <img src="${cat.icon}" alt="${escapeHtml(cat.name)}" class="cat-thumb" loading="lazy" />
          </div>
          <span class="cat-label">${escapeHtml(cat.name)}</span>
        </button>
      `;
    }).join("");

    strip.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.activeCategory = btn.dataset.cat;
        renderCategories();
        renderMenu();
      });
    });
  }

  function renderQuickTags() {
    const row = $("quickTagsRow");
    const tags = getActiveModeMeta().quickTags || window.QUICK_SEARCH_TAGS;
    row.innerHTML = tags.map((tag) => {
      const isAct = Store.normalizeText(ui.searchQuery) === Store.normalizeText(tag);
      return `<button class="quick-tag ${isAct ? "active" : ""}" data-qtag="${escapeHtml(tag)}" type="button">${escapeHtml(tag)}</button>`;
    }).join("");

    row.querySelectorAll(".quick-tag").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.qtag;
        if (Store.normalizeText(ui.searchQuery) === Store.normalizeText(val)) {
          ui.searchQuery = "";
        } else {
          ui.searchQuery = val;
          ui.activeCategory = "todos";
        }
        $("searchInput").value = ui.searchQuery;
        $("btnClearSearch").classList.toggle("hidden", !ui.searchQuery);
        renderCategories();
        renderQuickTags();
        renderMenu();
      });
    });
  }

  /* ==================== MENU GRID ==================== */
  function getFilteredItems() {
    const q = Store.normalizeText(ui.searchQuery);
    let list = getActiveMenuItems().filter((item) => {
      if (ui.activeCategory !== "todos" && item.category !== ui.activeCategory) {
        return false;
      }
      if (ui.maxPrice > 0 && item.price > ui.maxPrice) {
        return false;
      }
      if (q) {
        const hay = Store.normalizeText(
          `${item.name} ${item.portion} ${item.description} ${(item.includes || []).join(" ")} ${item.badge || ""}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (ui.sortBy === "price_asc") {
      list = list.slice().sort((a, b) => a.price - b.price);
    } else if (ui.sortBy === "price_desc") {
      list = list.slice().sort((a, b) => b.price - a.price);
    } else if (ui.sortBy === "rating") {
      list = list.slice().sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
    }
    return list;
  }

  function buildProductCardHtml(item) {
    const fav = Store.isFavorite(item.id);
    return `
      <article class="food-card" data-product-id="${item.id}">
        <div class="food-card-media">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />
          ${item.badge ? `<span class="card-badge">${escapeHtml(item.badge)}</span>` : ""}
          <button class="card-fav-btn ${fav ? "active" : ""}" data-fav-id="${item.id}" type="button" aria-label="Favoritar ${escapeHtml(item.name)}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
        </div>
        <div class="food-card-body">
          <div>
            <h3 class="food-card-title">${escapeHtml(item.shortName || item.name)}</h3>
            <p class="food-card-meta">${escapeHtml(item.portion)}</p>
          </div>
          <div class="food-card-bottom">
            <strong class="food-card-price">${Store.formatBRL(item.price)}</strong>
            <button class="quick-add-btn" data-quick-add="${item.id}" type="button" aria-label="Adicionar ${escapeHtml(item.name)}">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents(container) {
    container.querySelectorAll(".food-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        const favBtn = e.target.closest("[data-fav-id]");
        if (favBtn) {
          e.stopPropagation();
          const added = Store.toggleFavorite(favBtn.dataset.favId);
          showToast(added ? "Adicionado aos favoritos 💛" : "Removido dos favoritos");
          return;
        }
        const addBtn = e.target.closest("[data-quick-add]");
        if (addBtn) {
          e.stopPropagation();
          const prod = Store.getItemById(addBtn.dataset.quickAdd);
          if (prod) {
            Store.addToCart(prod.id, 1, [], "");
            showToast(`+1 ${prod.shortName || prod.name} na sacola!`);
          }
          return;
        }
        openProductDetail(card.dataset.productId);
      });
    });
  }

  function renderMenu() {
    const items = getFilteredItems();
    const grid = $("menuGrid");
    const empty = $("emptySearchState");
    const catObj = getActiveCategories().find((c) => c.id === ui.activeCategory);
    const meta = getActiveModeMeta();

    $("menuSectionTitle").textContent =
      ui.activeCategory === "todos" ? meta.sectionTitle : catObj ? catObj.name : "Cardápio";
    $("menuSectionSubtitle").textContent =
      ui.activeCategory === "todos"
        ? meta.sectionSubtitle
        : catObj
        ? catObj.subtitle
        : "";
    $("menuCountPill").textContent = `${items.length} ${items.length === 1 ? "item" : "itens"}`;

    const hasFilter = ui.sortBy !== "featured" || ui.maxPrice > 0;
    $("btnOpenFilter").classList.toggle("has-filter", hasFilter);

    if (!items.length) {
      grid.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }

    empty.classList.add("hidden");
    grid.innerHTML = items.map(buildProductCardHtml).join("");
    bindCardEvents(grid);
  }

  /* ==================== PRODUCT DETAIL MODAL ==================== */
  function openProductDetail(productId) {
    const prod = Store.getItemById(productId);
    if (!prod) return;

    ui.detailProduct = prod;
    ui.detailQty = 1;
    ui.detailExtras = {};

    $("pdImage").src = prod.image;
    $("pdImage").alt = prod.name;
    $("pdBadge").textContent = prod.badge || "A Dona Sertaneja";
    $("pdTitle").textContent = prod.name;
    $("pdPortion").textContent = prod.portion;
    $("pdPrice").textContent = Store.formatBRL(prod.price);
    $("pdRating").textContent = prod.rating.toFixed(1);
    $("pdReviewsCount").textContent = prod.reviewsCount;
    $("pdPrepTime").textContent = prod.prepTime;
    $("pdDescription").textContent = prod.description;
    $("pdNotes").value = "";

    const favBtn = $("pdFavBtn");
    favBtn.classList.toggle("active", Store.isFavorite(prod.id));

    $("pdIncludesList").innerHTML = (prod.includes || [])
      .map((inc) => `<li>${escapeHtml(inc)}</li>`)
      .join("");

    const extrasSec = $("pdExtrasSection");
    if (prod.allowExtras) {
      extrasSec.classList.remove("hidden");
      renderDetailExtras();
    } else {
      extrasSec.classList.add("hidden");
    }

    const revSec = $("pdReviewsSection");
    if (prod.reviews && prod.reviews.length) {
      revSec.classList.remove("hidden");
      $("pdReviewsList").innerHTML = prod.reviews
        .map(
          (r) => `
          <div class="review-card">
            <div class="review-head">
              <strong>${escapeHtml(r.author)}</strong>
              <span class="review-stars">${"★".repeat(r.rating)} • ${escapeHtml(r.date)}</span>
            </div>
            <p>${escapeHtml(r.text)}</p>
          </div>
        `
        )
        .join("");
    } else {
      revSec.classList.add("hidden");
    }

    updateDetailTotal();
    $("pdScrollBody").scrollTop = 0;
    openModal("productModal");
  }

  function renderDetailExtras() {
    const list = $("pdExtrasList");
    const extras = getActiveExtras();
    list.innerHTML = extras.map((ex) => {
      const q = ui.detailExtras[ex.id] || 0;
      return `
        <div class="extra-row ${q > 0 ? "selected" : ""}">
          <div class="extra-info">
            <strong>${escapeHtml(ex.name)}</strong>
            <span>+ ${Store.formatBRL(ex.price)}</span>
          </div>
          <div class="mini-stepper">
            <button type="button" data-ex-minus="${ex.id}" aria-label="Remover extra">−</button>
            <span>${q}</span>
            <button type="button" class="plus" data-ex-plus="${ex.id}" aria-label="Adicionar extra">+</button>
          </div>
        </div>
      `;
    }).join("");

    list.querySelectorAll("[data-ex-plus]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.exPlus;
        ui.detailExtras[id] = Math.min(5, (ui.detailExtras[id] || 0) + 1);
        renderDetailExtras();
        updateDetailTotal();
      });
    });

    list.querySelectorAll("[data-ex-minus]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.exMinus;
        ui.detailExtras[id] = Math.max(0, (ui.detailExtras[id] || 0) - 1);
        renderDetailExtras();
        updateDetailTotal();
      });
    });
  }

  function getSelectedDetailExtrasArray() {
    return getActiveExtras().filter((ex) => (ui.detailExtras[ex.id] || 0) > 0).map((ex) => ({
      id: ex.id,
      name: ex.name,
      price: ex.price,
      qty: ui.detailExtras[ex.id]
    }));
  }

  function updateDetailTotal() {
    if (!ui.detailProduct) return;
    const extrasSum = getSelectedDetailExtrasArray().reduce(
      (s, e) => s + e.price * e.qty,
      0
    );
    const total = (ui.detailProduct.price + extrasSum) * ui.detailQty;
    $("pdQtyValue").textContent = ui.detailQty;
    $("pdAddTotal").textContent = Store.formatBRL(total);
  }

  /* ==================== CART ==================== */
  function renderCartIndicators() {
    const count = Store.getCartCount();
    const subtotal = Store.getCartSubtotal();

    const topBadge = $("topCartBadge");
    topBadge.textContent = count;
    topBadge.classList.toggle("hidden", count === 0);

    const floatBar = $("floatingCartBar");
    floatBar.classList.toggle("hidden", count === 0);
    $("fcCount").textContent = count;
    $("fcTotal").textContent = Store.formatBRL(subtotal);
  }

  function renderCartModal() {
    const items = Store.state.cart;
    const list = $("cartItemsList");
    const empty = $("cartEmptyBox");
    const summary = $("cartSummaryBox");
    const footer = $("cartFooter");
    const upsell = $("cartUpsellBox");

    if (!items.length) {
      list.innerHTML = "";
      empty.classList.remove("hidden");
      summary.classList.add("hidden");
      footer.classList.add("hidden");
      upsell.classList.add("hidden");
      return;
    }

    empty.classList.add("hidden");
    summary.classList.remove("hidden");
    footer.classList.remove("hidden");
    upsell.classList.remove("hidden");

    list.innerHTML = items
      .map((item) => {
        const extrasText = (item.extras || [])
          .map((e) => `+ ${e.qty}x ${e.name}`)
          .join(" • ");
        return `
          <div class="cart-item-card">
            <img src="${item.image}" alt="${escapeHtml(item.name)}" class="cart-item-img" />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <span class="cart-item-title">${escapeHtml(item.shortName || item.name)}</span>
                <button class="cart-item-remove" data-rm-uid="${item.uid}" type="button" aria-label="Remover item">&times;</button>
              </div>
              ${extrasText ? `<div class="cart-item-extras">${escapeHtml(extrasText)}</div>` : ""}
              ${item.notes ? `<div class="cart-item-extras">📝 ${escapeHtml(item.notes)}</div>` : ""}
              <div class="cart-item-bottom">
                <strong class="cart-item-price">${Store.formatBRL(item.unitPrice * item.qty)}</strong>
                <div class="mini-stepper">
                  <button type="button" data-cart-minus="${item.uid}" aria-label="Diminuir">−</button>
                  <span>${item.qty}</span>
                  <button type="button" class="plus" data-cart-plus="${item.uid}" aria-label="Aumentar">+</button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll("[data-cart-plus]").forEach((b) =>
      b.addEventListener("click", () => Store.updateCartQty(b.dataset.cartPlus, 1))
    );
    list.querySelectorAll("[data-cart-minus]").forEach((b) =>
      b.addEventListener("click", () => Store.updateCartQty(b.dataset.cartMinus, -1))
    );
    list.querySelectorAll("[data-rm-uid]").forEach((b) =>
      b.addEventListener("click", () => Store.removeCartItem(b.dataset.rmUid))
    );

    // Upsell extras (filtrados pelo cardápio ativo do dia)
    const extraProducts = getActiveMenuItems().filter((m) => m.category === "extras");
    $("cartUpsellBox").classList.toggle("hidden", extraProducts.length === 0);
    $("cartUpsellScroll").innerHTML = extraProducts
      .map(
        (ex) => `
        <button class="upsell-chip" data-upsell-id="${ex.id}" type="button">
          <img src="${ex.image}" alt="${escapeHtml(ex.shortName)}" />
          <div>
            <strong>${escapeHtml(ex.shortName)}</strong>
            <span>+ ${Store.formatBRL(ex.price)}</span>
          </div>
        </button>
      `
      )
      .join("");

    $("cartUpsellScroll")
      .querySelectorAll("[data-upsell-id]")
      .forEach((b) =>
        b.addEventListener("click", () => {
          const prod = Store.getItemById(b.dataset.upsellId);
          if (prod) {
            Store.addToCart(prod.id, 1, [], "");
            showToast(`+1 ${prod.shortName} adicionado!`);
          }
        })
      );

    // Summary
    const mode = Store.state.profile.deliveryMode || "entrega";
    document.querySelectorAll("[data-cart-delivery]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cartDelivery === mode);
    });

    const sub = Store.getCartSubtotal();
    const fee = Store.getDeliveryFee(mode);
    const total = sub + fee;

    $("cartSubtotalVal").textContent = Store.formatBRL(sub);
    $("cartDeliveryLabel").textContent =
      mode === "entrega" ? "Taxa de entrega (Praia de Pitangui)" : "Retirada no local";
    $("cartDeliveryVal").textContent = fee === 0 ? "Grátis" : Store.formatBRL(fee);
    $("cartTotalVal").textContent = Store.formatBRL(total);
    $("btnGoCheckoutTotal").textContent = Store.formatBRL(total);
  }

  /* ==================== CHECKOUT ==================== */
  function openCheckout() {
    if (!ui.ordersOpen) {
      showToast("Encomendas encerradas no momento. Chame no WhatsApp para confirmar!");
      return;
    }
    if (!Store.state.cart.length) {
      showToast("Adicione um prato na sacola primeiro!");
      return;
    }
    const p = Store.state.profile;

    // Days
    const daysWrap = $("coDaysGroup");
    daysWrap.innerHTML = CFG.scheduleDays.map((d) => {
      const active = (p.scheduleDay || "sabado") === d.id ? "active" : "";
      return `
        <button type="button" class="day-card-btn ${active}" data-co-day="${d.id}">
          <strong>${escapeHtml(d.label)}</strong>
          <span>${escapeHtml(d.note)}</span>
        </button>
      `;
    }).join("");

    daysWrap.querySelectorAll("[data-co-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Store.updateProfile({ scheduleDay: btn.dataset.coDay });
        daysWrap
          .querySelectorAll("[data-co-day]")
          .forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    // Time slots
    const slotSel = $("coSlotSelect");
    slotSel.innerHTML = CFG.scheduleSlots
      .map(
        (s) =>
          `<option value="${escapeHtml(s)}" ${p.scheduleSlot === s ? "selected" : ""}>${escapeHtml(s)}</option>`
      )
      .join("");

    // Profile inputs
    $("coName").value = p.name || "";
    $("coPhone").value = p.phone || "";
    $("coAddress").value = p.address || "";
    $("coReference").value = p.reference || "";
    $("coChangeFor").value = p.changeFor || "";
    $("coGeneralNotes").value = "";

    // Payment methods
    renderCheckoutPayment(p.paymentMethod || "pix");
    renderCheckoutDeliveryUI(p.deliveryMode || "entrega");

    closeModal("cartModal");
    openModal("checkoutModal");
  }

  function renderCheckoutPayment(selectedId) {
    const wrap = $("coPaymentList");
    wrap.innerHTML = CFG.paymentMethods
      .map((pm) => {
        const act = pm.id === selectedId ? "active" : "";
        return `
          <button type="button" class="pay-option ${act}" data-pay-id="${pm.id}">
            <div>
              <strong>${escapeHtml(pm.label)}</strong>
              <span>${escapeHtml(pm.desc)}</span>
            </div>
            <span class="pay-radio"></span>
          </button>
        `;
      })
      .join("");

    $("coChangeWrap").classList.toggle("hidden", selectedId !== "dinheiro");

    wrap.querySelectorAll("[data-pay-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.payId;
        Store.updateProfile({ paymentMethod: id });
        renderCheckoutPayment(id);
      });
    });
  }

  function renderCheckoutDeliveryUI(mode) {
    document.querySelectorAll("[data-co-delivery]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.coDelivery === mode);
    });
    $("coDeliveryFields").classList.toggle("hidden", mode !== "entrega");
    $("coPickupNotice").classList.toggle("hidden", mode === "entrega");

    const sub = Store.getCartSubtotal();
    const fee = Store.getDeliveryFee(mode);
    const total = sub + fee;

    $("coItemsCount").textContent = Store.getCartCount();
    $("coSubtotal").textContent = Store.formatBRL(sub);
    $("coDeliveryLabel").textContent =
      mode === "entrega" ? "Entrega (Praia de Pitangui)" : "Retirada no local";
    $("coDeliveryFee").textContent = fee === 0 ? "Grátis" : Store.formatBRL(fee);
    $("coTotal").textContent = Store.formatBRL(total);
  }

  function submitOrder() {
    const p = Store.state.profile;
    const mode = p.deliveryMode || "entrega";
    const name = $("coName").value.trim();
    const phone = $("coPhone").value.trim();
    const address = $("coAddress").value.trim();
    const reference = $("coReference").value.trim();
    const scheduleSlot = $("coSlotSelect").value;
    const changeFor = $("coChangeFor").value.trim();
    const generalNotes = $("coGeneralNotes").value.trim();

    if (!name) {
      showToast("Por favor, informe seu nome.");
      $("coName").focus();
      return;
    }
    if (!phone) {
      showToast("Por favor, informe seu WhatsApp ou telefone.");
      $("coPhone").focus();
      return;
    }
    if (mode === "entrega" && !address) {
      showToast("Informe o endereço na Praia de Pitangui para entrega.");
      $("coAddress").focus();
      return;
    }

    const order = Store.createOrder({
      name,
      phone,
      address,
      reference,
      deliveryMode: mode,
      menuMode: ui.activeMenuMode,
      scheduleDay: p.scheduleDay || "sabado",
      scheduleSlot,
      paymentMethod: p.paymentMethod || "pix",
      changeFor,
      generalNotes
    });

    closeModal("checkoutModal");
    $("sucOrderCode").textContent = `#${order.code}`;
    $("sucWhatsAppLink").href = order.whatsappUrl;
    openModal("successModal");

    // Abre WhatsApp em nova aba
    window.open(order.whatsappUrl, "_blank", "noopener");
  }

  /* ==================== ORDERS TAB ==================== */
  function renderOrdersTab() {
    const wrap = $("ordersList");
    const orders = Store.state.orders;
    if (!orders.length) {
      wrap.innerHTML = `
        <div class="empty-state">
          <div class="empty-emoji">📋</div>
          <h3>Você ainda não fez pedidos</h3>
          <p>Suas encomendas de feijoada e baião aparecerão aqui para repetir em 1 toque.</p>
          <button class="btn-gold" data-go-tab="home" type="button">Ver Cardápio</button>
        </div>
      `;
      bindGoTabButtons(wrap);
      return;
    }

    wrap.innerHTML = orders
      .map((ord) => {
        const dt = new Date(ord.createdAt).toLocaleString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit"
        });
        const dayObj = CFG.scheduleDays.find((d) => d.id === ord.scheduleDay);
        const dayLabel = dayObj ? dayObj.label : ord.scheduleDay;
        const itemsHtml = ord.items
          .map((i) => `<li>• ${i.qty}x ${escapeHtml(i.shortName || i.name)}</li>`)
          .join("");
        return `
          <article class="order-card">
            <div class="order-card-head">
              <div>
                <div class="order-code">Encomenda #${ord.code}</div>
                <div class="order-date">${dt} • Para ${escapeHtml(dayLabel)} (${escapeHtml(ord.scheduleSlot)})</div>
              </div>
              <span class="order-status-pill">Enviado no WhatsApp</span>
            </div>
            <ul class="order-items-mini">${itemsHtml}</ul>
            <div class="order-card-footer">
              <strong class="order-total-val">${Store.formatBRL(ord.total)}</strong>
              <div class="order-actions">
                <a class="btn-sm-outline" href="${ord.whatsappUrl}" target="_blank" rel="noopener">WhatsApp</a>
                <button class="btn-sm-gold" data-reorder-id="${ord.id}" type="button">Pedir de novo</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-reorder-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Store.reorder(btn.dataset.reorderId);
        showToast("Itens adicionados novamente à sacola!");
        openModal("cartModal");
      });
    });
  }

  /* ==================== FAVORITES TAB ==================== */
  function renderFavoritesTab() {
    const grid = $("favoritesGrid");
    const empty = $("emptyFavsState");
    const favItems = getActiveMenuItems().filter((item) => Store.isFavorite(item.id));
    if (!favItems.length) {
      grid.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    grid.innerHTML = favItems.map(buildProductCardHtml).join("");
    bindCardEvents(grid);
  }

  /* ==================== PROFILE TAB ==================== */
  function renderProfileTab() {
    const p = Store.state.profile;
    $("profName").value = p.name || "";
    $("profPhone").value = p.phone || "";
    $("profAddress").value = p.address || "";
    $("profReference").value = p.reference || "";
  }

  /* ==================== TABS NAVIGATION ==================== */
  function switchTab(tabName) {
    ui.activeTab = tabName;
    document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
    const map = {
      home: "viewHome",
      orders: "viewOrders",
      favorites: "viewFavorites",
      profile: "viewProfile"
    };
    const target = $(map[tabName] || "viewHome");
    if (target) target.classList.add("active");

    document.querySelectorAll(".bottom-nav .nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    if (tabName === "orders") renderOrdersTab();
    if (tabName === "favorites") renderFavoritesTab();
    if (tabName === "profile") renderProfileTab();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bindGoTabButtons(root = document) {
    root.querySelectorAll("[data-go-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.goTab));
    });
  }

  /* ==================== PWA INSTALL ==================== */
  function initPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      ui.deferredPrompt = e;
      $("btnHeaderInstall").classList.remove("hidden");
      $("btnProfileInstall").classList.remove("hidden");
    });

    const triggerInstall = async () => {
      if (!ui.deferredPrompt) {
        showToast("Use o menu do navegador > Adicionar à tela inicial");
        return;
      }
      ui.deferredPrompt.prompt();
      const choice = await ui.deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        showToast("App A Dona Sertaneja instalado! 👑");
      }
      ui.deferredPrompt = null;
      $("btnHeaderInstall").classList.add("hidden");
      $("btnProfileInstall").classList.add("hidden");
    };

    $("btnHeaderInstall").addEventListener("click", triggerInstall);
    $("btnProfileInstall").addEventListener("click", triggerInstall);
  }

  /* ==================== WIRE EVENTS ==================== */
  function bindEvents() {
    // Bottom nav
    document.querySelectorAll(".bottom-nav .nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    bindGoTabButtons(document);

    // Modals close
    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => closeModal(el.dataset.closeModal));
    });

    // Header actions
    $("btnLocationHeader").addEventListener("click", () => {
      const next =
        (Store.state.profile.deliveryMode || "entrega") === "entrega"
          ? "retirada"
          : "entrega";
      Store.updateProfile({ deliveryMode: next });
      showToast(
        next === "retirada"
          ? "Modo alterado: Retirada no local (Grátis)"
          : "Modo alterado: Entrega em Praia de Pitangui (R$ 5,00)"
      );
    });

    $("btnOpenCartTop").addEventListener("click", () => {
      renderCartModal();
      openModal("cartModal");
    });

    $("btnFloatingCart").addEventListener("click", () => {
      renderCartModal();
      openModal("cartModal");
    });

    $("btnScheduleInfo").addEventListener("click", () => openModal("infoModal"));
    $("btnBannerReserve").addEventListener("click", () => openModal("infoModal"));

    // Search
    $("searchInput").addEventListener("input", (e) => {
      ui.searchQuery = e.target.value;
      $("btnClearSearch").classList.toggle("hidden", !ui.searchQuery);
      renderQuickTags();
      renderMenu();
    });

    $("btnClearSearch").addEventListener("click", () => {
      ui.searchQuery = "";
      $("searchInput").value = "";
      $("btnClearSearch").classList.add("hidden");
      renderQuickTags();
      renderMenu();
    });

    $("btnResetFilters").addEventListener("click", () => {
      ui.searchQuery = "";
      ui.activeCategory = "todos";
      ui.sortBy = "featured";
      ui.maxPrice = 0;
      $("searchInput").value = "";
      $("btnClearSearch").classList.add("hidden");
      syncFilterChips();
      renderCategories();
      renderQuickTags();
      renderMenu();
    });

    // Filter modal
    $("btnOpenFilter").addEventListener("click", () => {
      syncFilterChips();
      openModal("filterModal");
    });

    $("sortChips").querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        ui.sortBy = chip.dataset.sort;
        syncFilterChips();
      });
    });

    $("priceChips").querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        ui.maxPrice = Number(chip.dataset.maxPrice || 0);
        syncFilterChips();
      });
    });

    $("btnApplyFilter").addEventListener("click", () => {
      renderMenu();
      closeModal("filterModal");
    });

    // Product detail controls
    $("pdQtyMinus").addEventListener("click", () => {
      ui.detailQty = Math.max(1, ui.detailQty - 1);
      updateDetailTotal();
    });
    $("pdQtyPlus").addEventListener("click", () => {
      ui.detailQty = Math.min(20, ui.detailQty + 1);
      updateDetailTotal();
    });
    $("pdFavBtn").addEventListener("click", () => {
      if (!ui.detailProduct) return;
      const added = Store.toggleFavorite(ui.detailProduct.id);
      $("pdFavBtn").classList.toggle("active", added);
      showToast(added ? "Adicionado aos favoritos 💛" : "Removido dos favoritos");
    });
    $("pdAddBtn").addEventListener("click", () => {
      if (!ui.detailProduct) return;
      const extras = getSelectedDetailExtrasArray();
      const notes = $("pdNotes").value.trim();
      Store.addToCart(ui.detailProduct.id, ui.detailQty, extras, notes);
      closeModal("productModal");
      showToast(`${ui.detailQty}x ${ui.detailProduct.shortName} na sacola! 🍲`);
    });

    // Cart controls
    $("btnClearCart").addEventListener("click", () => {
      if (!Store.state.cart.length) return;
      Store.clearCart();
      showToast("Sacola limpa.");
    });

    document.querySelectorAll("[data-cart-delivery]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Store.updateProfile({ deliveryMode: btn.dataset.cartDelivery });
      });
    });

    $("btnGoCheckout").addEventListener("click", openCheckout);

    // Checkout controls
    $("btnBackToCart").addEventListener("click", () => {
      closeModal("checkoutModal");
      renderCartModal();
      openModal("cartModal");
    });

    document.querySelectorAll("[data-co-delivery]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.coDelivery;
        Store.updateProfile({ deliveryMode: mode });
        renderCheckoutDeliveryUI(mode);
      });
    });

    $("btnSubmitOrder").addEventListener("click", submitOrder);

    $("btnViewMyOrdersAfter").addEventListener("click", () => {
      closeModal("successModal");
      switchTab("orders");
    });

    // Profile form
    $("profileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      Store.updateProfile({
        name: $("profName").value.trim(),
        phone: $("profPhone").value.trim(),
        address: $("profAddress").value.trim(),
        reference: $("profReference").value.trim()
      });
      showToast("Seus dados foram salvos! ✓");
    });
  }

  function syncFilterChips() {
    $("sortChips")
      .querySelectorAll(".filter-chip")
      .forEach((c) => c.classList.toggle("active", c.dataset.sort === ui.sortBy));
    $("priceChips")
      .querySelectorAll(".filter-chip")
      .forEach((c) => c.classList.toggle("active", Number(c.dataset.maxPrice) === ui.maxPrice));
  }

  /* ==================== BOOT ==================== */
  Store.subscribe(() => {
    renderHeader();
    renderCartIndicators();
    renderMenu();
    if (!$("cartModal").classList.contains("hidden")) {
      renderCartModal();
    }
    if (ui.activeTab === "favorites") renderFavoritesTab();
    if (ui.activeTab === "orders") renderOrdersTab();
  });

  initSplash();
  bindEvents();
  renderHeader();
  applyLiveConfig(initialLive, false);
  renderProfileTab();
  initPWA();

  if (Cloud) {
    Cloud.fetchLiveConfig().then((liveCfg) => {
      if (
        liveCfg &&
        (liveCfg.activeMenu !== ui.activeMenuMode ||
          liveCfg.ordersOpen !== ui.ordersOpen ||
          liveCfg.weekendNote !== ui.weekendNote ||
          JSON.stringify(liveCfg.prices || {}) !== ui.pricesKey)
      ) {
        applyLiveConfig(liveCfg, true);
      }
    });
  }
})();
