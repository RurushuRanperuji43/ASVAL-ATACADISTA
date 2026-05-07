const CATALOG_KEY = "asval-catalog-v2";
const CART_KEY = "asval-cart-v2";
const CATALOG_ENDPOINT = "/api/catalog";
const ASSETS_ENDPOINT = "/api/assets";
const STATIC_CATALOG_PATH = "catalog.json";

const defaultCatalog = {
  settings: {
    location: "Sao Paulo",
    minOrder: 250,
    whatsapp: "",
    heroEyebrow: "Atacado e varejo",
    heroTitle: "Asval Atacadista",
    heroDescription:
      "Produtos para abastecer sua casa, empresa ou comercio com preco de atacado, atendimento direto e pedido rapido.",
    heroHighlights: "Preco de atacado; Entrega combinada; Pedido pelo WhatsApp",
    heroInterval: 5,
    heroHeight: 330,
    heroImageZoom: 100,
  },
  categories: [
    { name: "Limpeza", icon: "L" },
    { name: "Descartaveis", icon: "D" },
    { name: "Alimentos", icon: "A" },
    { name: "Bebidas", icon: "B" },
    { name: "Casa e Cozinha", icon: "C" },
    { name: "Eletronicos", icon: "E" },
    { name: "Ferramentas", icon: "F" },
    { name: "Papelaria", icon: "P" },
  ],
  products: [],
};

let catalog = loadCatalog();
let heroTimer = null;

const state = {
  search: "",
  category: "Todos",
  minPrice: "",
  maxPrice: "",
  sort: "relevance",
  cart: loadCart(),
  heroIndex: 0,
};

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const nodes = {
  headerLocation: document.querySelector("#headerLocation"),
  categoryNav: document.querySelector("#categoryNav"),
  sidebarCategories: document.querySelector("#sidebarCategories"),
  mobileCategorySelect: document.querySelector("#mobileCategorySelect"),
  categoryGrid: document.querySelector("#categoryGrid"),
  featuredGrid: document.querySelector("#featuredGrid"),
  offerText: document.querySelector("#offerText"),
  heroSlide: document.querySelector("#heroSlide"),
  heroDots: document.querySelector("#heroDots"),
  heroEyebrow: document.querySelector("#heroEyebrow"),
  heroTitle: document.querySelector("#heroTitle"),
  heroDescription: document.querySelector("#heroDescription"),
  heroHighlights: document.querySelector("#heroHighlights"),
  productGrid: document.querySelector("#productGrid"),
  resultsCount: document.querySelector("#resultsCount"),
  emptyState: document.querySelector("#emptyState"),
  activeFilterLabel: document.querySelector("#activeFilterLabel"),
  minimumOrderText: document.querySelector("#minimumOrderText"),
  searchForm: document.querySelector("#searchForm"),
  searchInput: document.querySelector("#searchInput"),
  minPrice: document.querySelector("#minPrice"),
  maxPrice: document.querySelector("#maxPrice"),
  sortSelect: document.querySelector("#sortSelect"),
  resetFilters: document.querySelector("#resetFilters"),
  cartButton: document.querySelector("#cartButton"),
  cartCount: document.querySelector("#cartCount"),
  cartDrawer: document.querySelector("#cartDrawer"),
  cartOverlay: document.querySelector("#cartOverlay"),
  closeCart: document.querySelector("#closeCart"),
  cartItems: document.querySelector("#cartItems"),
  cartSubtotal: document.querySelector("#cartSubtotal"),
  cartSavings: document.querySelector("#cartSavings"),
  cartTotal: document.querySelector("#cartTotal"),
  shippingMessage: document.querySelector("#shippingMessage"),
  shippingHint: document.querySelector("#shippingHint"),
  shippingProgress: document.querySelector("#shippingProgress"),
  clearCart: document.querySelector("#clearCart"),
  checkoutButton: document.querySelector("#checkoutButton"),
  buyerName: document.querySelector("#buyerName"),
  buyerPhone: document.querySelector("#buyerPhone"),
  quickView: document.querySelector("#quickView"),
  quickViewOverlay: document.querySelector("#quickViewOverlay"),
  quickViewContent: document.querySelector("#quickViewContent"),
  closeQuickView: document.querySelector("#closeQuickView"),
  closeDev: document.querySelector("#closeDev"),
  devDrawer: document.querySelector("#devDrawer"),
  devProductCount: document.querySelector("#devProductCount"),
  devCategoryCount: document.querySelector("#devCategoryCount"),
  devFeaturedCount: document.querySelector("#devFeaturedCount"),
  productForm: document.querySelector("#productForm"),
  productFormTitle: document.querySelector("#productFormTitle"),
  productId: document.querySelector("#productId"),
  productName: document.querySelector("#productName"),
  productCategory: document.querySelector("#productCategory"),
  productNewCategory: document.querySelector("#productNewCategory"),
  productPrice: document.querySelector("#productPrice"),
  productOldPrice: document.querySelector("#productOldPrice"),
  productStock: document.querySelector("#productStock"),
  productUnit: document.querySelector("#productUnit"),
  productMinQty: document.querySelector("#productMinQty"),
  productTag: document.querySelector("#productTag"),
  productImageLinks: document.querySelector("#productImageLinks"),
  productImageFile: document.querySelector("#productImageFile"),
  productImageList: document.querySelector("#productImageList"),
  productDescription: document.querySelector("#productDescription"),
  productFeatured: document.querySelector("#productFeatured"),
  cancelEdit: document.querySelector("#cancelEdit"),
  categoryForm: document.querySelector("#categoryForm"),
  categoryName: document.querySelector("#categoryName"),
  categoryIcon: document.querySelector("#categoryIcon"),
  categoryAdminList: document.querySelector("#categoryAdminList"),
  settingsForm: document.querySelector("#settingsForm"),
  settingHeroEyebrow: document.querySelector("#settingHeroEyebrow"),
  settingHeroTitle: document.querySelector("#settingHeroTitle"),
  settingHeroDescription: document.querySelector("#settingHeroDescription"),
  settingHeroHighlights: document.querySelector("#settingHeroHighlights"),
  settingHeroInterval: document.querySelector("#settingHeroInterval"),
  settingHeroHeight: document.querySelector("#settingHeroHeight"),
  settingHeroImageZoom: document.querySelector("#settingHeroImageZoom"),
  settingLocation: document.querySelector("#settingLocation"),
  settingMinOrder: document.querySelector("#settingMinOrder"),
  settingWhatsapp: document.querySelector("#settingWhatsapp"),
  exportCatalog: document.querySelector("#exportCatalog"),
  importCatalog: document.querySelector("#importCatalog"),
  clearProducts: document.querySelector("#clearProducts"),
  adminProducts: document.querySelector("#adminProducts"),
  toast: document.querySelector("#toast"),
};

init();

function init() {
  cleanCart();
  renderAll();
  bindEvents();
  hydrateCatalogFromServer();
}

function bindEvents() {
  nodes.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.search = nodes.searchInput.value.trim();
    renderProducts();
    document.querySelector("#produtos").scrollIntoView({ behavior: "smooth" });
  });

  nodes.searchInput.addEventListener("input", () => {
    state.search = nodes.searchInput.value.trim();
    renderProducts();
  });

  nodes.mobileCategorySelect.addEventListener("change", (event) => {
    setCategory(event.target.value);
  });

  nodes.sortSelect.addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderProducts();
  });

  nodes.minPrice.addEventListener("input", (event) => {
    state.minPrice = event.target.value;
    renderProducts();
  });

  nodes.maxPrice.addEventListener("input", (event) => {
    state.maxPrice = event.target.value;
    renderProducts();
  });

  nodes.resetFilters.addEventListener("click", () => {
    state.search = "";
    state.category = "Todos";
    state.minPrice = "";
    state.maxPrice = "";
    state.sort = "relevance";
    nodes.searchInput.value = "";
    nodes.minPrice.value = "";
    nodes.maxPrice.value = "";
    nodes.sortSelect.value = "relevance";
    renderProducts();
  });

  nodes.cartButton.addEventListener("click", openCart);
  nodes.closeCart.addEventListener("click", closeCart);
  nodes.cartOverlay.addEventListener("click", closeCart);
  nodes.closeDev.addEventListener("click", closeDev);
  nodes.quickViewOverlay.addEventListener("click", closeQuickView);
  nodes.closeQuickView.addEventListener("click", closeQuickView);
  nodes.productForm.addEventListener("submit", saveProductFromForm);
  nodes.cancelEdit.addEventListener("click", resetProductForm);
  nodes.categoryForm.addEventListener("submit", saveCategoryFromForm);
  nodes.settingsForm.addEventListener("submit", saveSettingsFromForm);
  nodes.productImageFile.addEventListener("change", handleProductImageFile);
  nodes.productImageLinks.addEventListener("input", renderProductImageList);
  nodes.exportCatalog.addEventListener("click", exportCatalog);
  nodes.importCatalog.addEventListener("change", importCatalog);

  nodes.clearCart.addEventListener("click", () => {
    if (!cartItems().length) {
      showToast("O carrinho ja esta vazio.");
      return;
    }
    if (confirm("Esvaziar o carrinho?")) {
      state.cart = {};
      saveCart();
      renderCart();
    }
  });

  nodes.clearProducts.addEventListener("click", () => {
    if (!catalog.products.length) {
      showToast("Nao ha produtos cadastrados.");
      return;
    }
    if (confirm("Remover todos os produtos cadastrados?")) {
      catalog.products = [];
      state.cart = {};
      saveCatalog();
      saveCart();
      renderAll();
      showToast("Produtos removidos.");
    }
  });

  nodes.checkoutButton.addEventListener("click", generateOrder);

  document.addEventListener("click", (event) => {
    const heroDot = event.target.closest("[data-hero-slide]");
    if (heroDot) {
      state.heroIndex = Number(heroDot.dataset.heroSlide) || 0;
      renderHero();
      startHeroRotation();
      return;
    }

    const filter = event.target.closest("[data-filter]");
    if (filter) {
      setCategory(filter.dataset.filter);
      document.querySelector("#produtos").scrollIntoView({ behavior: "smooth" });
      return;
    }

    const add = event.target.closest("[data-add]");
    if (add) {
      addToCart(add.dataset.add);
      return;
    }

    const buy = event.target.closest("[data-buy-now]");
    if (buy) {
      addToCart(buy.dataset.buyNow);
      closeQuickView();
      openCart();
      return;
    }

    const view = event.target.closest("[data-view]");
    if (view) {
      openQuickView(view.dataset.view);
      return;
    }

    const previewImage = event.target.closest("[data-preview-image]");
    if (previewImage) {
      previewQuickImage(previewImage);
      return;
    }

    const removeFormImage = event.target.closest("[data-remove-form-image]");
    if (removeFormImage) {
      removeProductFormImage(Number(removeFormImage.dataset.removeFormImage));
      return;
    }

    const qty = event.target.closest("[data-qty]");
    if (qty) {
      updateCartQty(qty.dataset.qty, Number(qty.dataset.delta));
      return;
    }

    const remove = event.target.closest("[data-remove]");
    if (remove) {
      removeFromCart(remove.dataset.remove);
      return;
    }

    const edit = event.target.closest("[data-edit-product]");
    if (edit) {
      fillProductForm(edit.dataset.editProduct);
      return;
    }

    const duplicate = event.target.closest("[data-duplicate-product]");
    if (duplicate) {
      duplicateProduct(duplicate.dataset.duplicateProduct);
      return;
    }

    const deleteProductButton = event.target.closest("[data-delete-product]");
    if (deleteProductButton) {
      deleteProduct(deleteProductButton.dataset.deleteProduct);
      return;
    }

    const saveIconButton = event.target.closest("[data-save-category-icon]");
    if (saveIconButton) {
      saveCategoryIcon(saveIconButton.dataset.saveCategoryIcon, saveIconButton);
      return;
    }

    const deleteCategoryButton = event.target.closest("[data-delete-category]");
    if (deleteCategoryButton) {
      deleteCategory(deleteCategoryButton.dataset.deleteCategory);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      (event.key === "Enter" || event.key === " ") &&
      document.activeElement === nodes.heroSlide &&
      nodes.heroSlide.dataset.view
    ) {
      event.preventDefault();
      openQuickView(nodes.heroSlide.dataset.view);
      return;
    }

    if (event.key === "F2") {
      event.preventDefault();
      nodes.devDrawer.classList.contains("open") ? closeDev() : openDev();
      return;
    }

    if (event.key === "Escape") {
      closeQuickView();
      closeCart();
      closeDev();
    }
  });
}

function renderAll() {
  renderHeaderMeta();
  renderNavigation();
  renderCategoryCards();
  renderFeatured();
  renderHero();
  renderProducts();
  renderCart();
  renderDevPanel();
}

function renderHeaderMeta() {
  const productCount = catalog.products.length;
  const categoryCount = catalog.categories.length;
  const featuredCount = catalog.products.filter((product) => product.featured).length;
  const minOrder = toNumber(catalog.settings.minOrder, 250);

  nodes.headerLocation.textContent = catalog.settings.location || "Sao Paulo";
  nodes.heroEyebrow.textContent = catalog.settings.heroEyebrow || "Atacado e varejo";
  nodes.heroTitle.textContent = catalog.settings.heroTitle || "Asval Atacadista";
  nodes.heroDescription.textContent =
    catalog.settings.heroDescription || defaultCatalog.settings.heroDescription;
  nodes.heroHighlights.innerHTML = heroHighlights()
    .map((item) => `<span>${escapeHtml(item)}</span>`)
    .join("");
  document.documentElement.style.setProperty(
    "--hero-showcase-height",
    `${clamp(toNumber(catalog.settings.heroHeight, 330), 240, 620)}px`,
  );
  document.documentElement.style.setProperty(
    "--hero-image-scale",
    String(clamp(toNumber(catalog.settings.heroImageZoom, 100), 50, 180) / 100),
  );
  nodes.minimumOrderText.textContent = `${money.format(minOrder)} para melhores condicoes.`;
  nodes.shippingHint.textContent = `Frete combinado acima de ${money.format(minOrder)}`;
  nodes.devProductCount.textContent = productCount;
  nodes.devCategoryCount.textContent = categoryCount;
  nodes.devFeaturedCount.textContent = featuredCount;
}

function renderHero() {
  const slides = heroSlides();
  if (!slides.length) return;

  if (state.heroIndex >= slides.length) state.heroIndex = 0;
  const slide = slides[state.heroIndex];

  if (slide.id) {
    nodes.heroSlide.dataset.view = slide.id;
    nodes.heroSlide.classList.add("clickable");
    nodes.heroSlide.setAttribute("role", "button");
    nodes.heroSlide.setAttribute("tabindex", "0");
  } else {
    delete nodes.heroSlide.dataset.view;
    nodes.heroSlide.classList.remove("clickable");
    nodes.heroSlide.removeAttribute("role");
    nodes.heroSlide.removeAttribute("tabindex");
  }

  nodes.heroSlide.innerHTML = `
    <div class="hero-slide-media ${slide.fit === "cover" ? "cover" : ""}">
      <img src="${escapeAttr(slide.image)}" alt="${escapeAttr(slide.title)}" />
    </div>
    <div class="hero-slide-copy">
      <span class="hero-slide-meta">${escapeHtml(slide.meta)}</span>
      <strong>${escapeHtml(slide.title)}</strong>
      <span class="hero-slide-price">${escapeHtml(slide.priceText)}</span>
    </div>
  `;

  nodes.heroDots.innerHTML =
    slides.length > 1
      ? slides
          .map(
            (_, index) =>
              `<button class="hero-dot ${index === state.heroIndex ? "active" : ""}" type="button" data-hero-slide="${index}" aria-label="Ver destaque ${index + 1}"></button>`,
          )
          .join("")
      : "";

  startHeroRotation();
}

function heroSlides() {
  const featured = catalog.products.filter((product) => product.featured);
  const source = (featured.length ? featured : catalog.products)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 4);

  if (!source.length) {
    return [
      {
        title: "Asval Atacadista",
        meta: "Produtos para atacado e varejo",
        priceText: "Monte seu pedido no catalogo",
        image: "assets/hero-asval.png",
        id: "",
        fit: "cover",
      },
    ];
  }

  return source.map((product) => ({
    id: product.id,
    title: product.name,
    meta: product.category,
    priceText: money.format(product.price),
    image: resolveImage(product),
    fit: "contain",
  }));
}

function startHeroRotation() {
  clearInterval(heroTimer);
  const slides = heroSlides();
  if (slides.length <= 1) return;
  const interval = Math.max(2, toNumber(catalog.settings.heroInterval, 5)) * 1000;

  heroTimer = setInterval(() => {
    state.heroIndex = (state.heroIndex + 1) % slides.length;
    renderHero();
  }, interval);
}

function renderNavigation() {
  const categories = allCategories();
  if (!categories.includes(state.category)) {
    state.category = "Todos";
  }

  nodes.categoryNav.innerHTML = categories
    .map(
      (category) =>
        `<button type="button" class="${category === state.category ? "active" : ""}" data-filter="${escapeAttr(category)}">${escapeHtml(category)}</button>`,
    )
    .join("");

  nodes.sidebarCategories.innerHTML = categories
    .map((category) => {
      const total = countProducts(category);
      return `<button type="button" class="${category === state.category ? "active" : ""}" data-filter="${escapeAttr(category)}">${escapeHtml(category)} <span>(${total})</span></button>`;
    })
    .join("");

  nodes.mobileCategorySelect.innerHTML = categories
    .map(
      (category) =>
        `<option value="${escapeAttr(category)}" ${category === state.category ? "selected" : ""}>${escapeHtml(category)}</option>`,
    )
    .join("");
}

function renderCategoryCards() {
  if (!catalog.categories.length) {
    nodes.categoryGrid.innerHTML = `
      <div class="section-empty">
        <div>
          <strong>Categorias em breve</strong>
          <p>Os setores da loja aparecerao aqui.</p>
        </div>
      </div>
    `;
    return;
  }

  nodes.categoryGrid.innerHTML = catalog.categories
    .map((category) => {
      const total = countProducts(category.name);
      const categoryProducts = catalog.products.filter(
        (product) => product.category === category.name,
      );
      const from = categoryProducts.length
        ? `a partir de ${money.format(Math.min(...categoryProducts.map((product) => product.price)))}`
        : "em breve";
      return `
        <button class="category-card" type="button" data-filter="${escapeAttr(category.name)}">
          <span class="category-mark">${categoryIconMarkup(category.name)}</span>
          <span>
            <strong>${escapeHtml(category.name)}</strong>
            <span>${total} produto${total === 1 ? "" : "s"} ${escapeHtml(from)}</span>
          </span>
        </button>
      `;
    })
    .join("");
}

function renderFeatured() {
  const featured = catalog.products
    .filter((product) => product.featured)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 4);

  nodes.offerText.textContent = featured.length
    ? "Confira os itens selecionados da Asval Atacadista."
    : "Novas ofertas aparecerao aqui em breve.";

  if (!featured.length) {
    nodes.featuredGrid.innerHTML = `
      <div class="section-empty">
        <div>
          <strong>Destaques em breve</strong>
          <p>A Asval Atacadista esta preparando novas ofertas.</p>
        </div>
      </div>
    `;
    return;
  }

  nodes.featuredGrid.innerHTML = featured
    .map(
      (product) => `
        <button class="featured-item" type="button" data-view="${escapeAttr(product.id)}">
          <img src="${escapeAttr(resolveImage(product))}" alt="${escapeAttr(product.name)}" />
          <span>
            <strong>${escapeHtml(product.name)}</strong>
            <span>${money.format(product.price)}</span>
          </span>
        </button>
      `,
    )
    .join("");
}

function renderProducts() {
  const list = filteredProducts();
  nodes.productGrid.innerHTML = list.map(productCard).join("");
  nodes.emptyState.hidden = list.length !== 0;
  nodes.resultsCount.textContent =
    list.length === 1 ? "1 produto encontrado" : `${list.length} produtos encontrados`;
  nodes.activeFilterLabel.textContent =
    state.category === "Todos" ? "Todos os produtos" : state.category;
  renderNavigation();
}

function filteredProducts() {
  const query = normalize(state.search);
  const min = toNumber(state.minPrice, 0);
  const max = state.maxPrice === "" ? Number.POSITIVE_INFINITY : toNumber(state.maxPrice, 0);

  const list = catalog.products.filter((product) => {
    const matchesCategory =
      state.category === "Todos" || product.category === state.category;
    const matchesSearch =
      !query ||
      normalize(`${product.name} ${product.category} ${product.description} ${product.tag}`).includes(
        query,
      );
    const matchesPrice = product.price >= min && product.price <= max;
    return matchesCategory && matchesSearch && matchesPrice;
  });

  return list.sort((a, b) => {
    if (state.sort === "lowest") return a.price - b.price;
    if (state.sort === "highest") return b.price - a.price;
    if (state.sort === "discount") return discountPercent(b) - discountPercent(a);
    if (state.sort === "name") return a.name.localeCompare(b.name, "pt-BR");
    return b.createdAt - a.createdAt;
  });
}

function productCard(product) {
  const minText =
    product.minQty > 1
      ? `Compra minima: ${product.minQty} ${product.unit}s`
      : "Pronta entrega";
  const discount = discountPercent(product);
  const oldPrice =
    product.oldPrice > product.price
      ? `<span class="old-price">${money.format(product.oldPrice)}</span>`
      : "";
  const saving = discount
    ? `<span class="installment">${discount}% de economia</span>`
    : `<span class="installment">Preco de atacado</span>`;

  return `
    <article class="product-card">
      <div class="product-media">
        <img src="${escapeAttr(resolveImage(product))}" alt="${escapeAttr(product.name)}" loading="lazy" />
        ${product.tag ? `<span class="badge">${escapeHtml(product.tag)}</span>` : ""}
      </div>
      <div class="product-info">
        <span class="meta">${escapeHtml(product.category)} | ${escapeHtml(product.unit)}</span>
        <h3>${escapeHtml(product.name)}</h3>
        <div class="price-row">
          <strong class="price">${money.format(product.price)}</strong>
          ${oldPrice}
        </div>
        ${saving}
        <div class="stock-row">
          <span>${escapeHtml(minText)}</span>
          <span>${product.stock} em estoque</span>
        </div>
        <span class="meta">${escapeHtml(product.description || "Produto disponivel na Asval.")}</span>
        <div class="card-actions">
          <button class="add-button" type="button" data-add="${escapeAttr(product.id)}">Adicionar</button>
          <button class="detail-button" type="button" data-view="${escapeAttr(product.id)}" aria-label="Ver detalhes de ${escapeAttr(product.name)}">Ver</button>
        </div>
      </div>
    </article>
  `;
}

function renderCart() {
  cleanCart();
  const items = cartItems();
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const savings = items.reduce(
    (sum, item) => sum + Math.max(0, item.product.oldPrice - item.product.price) * item.qty,
    0,
  );
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const minOrder = toNumber(catalog.settings.minOrder, 250);

  nodes.cartCount.textContent = count;
  nodes.cartSubtotal.textContent = money.format(subtotal);
  nodes.cartSavings.textContent = money.format(savings);
  nodes.cartTotal.textContent = money.format(subtotal);

  const progress = minOrder > 0 ? Math.min(100, (subtotal / minOrder) * 100) : 100;
  nodes.shippingProgress.style.width = `${progress}%`;
  nodes.shippingMessage.textContent =
    subtotal >= minOrder
      ? "Pedido elegivel para frete combinado"
      : `Faltam ${money.format(Math.max(0, minOrder - subtotal))}`;

  if (!items.length) {
    nodes.cartItems.innerHTML = `
      <div class="cart-empty">
        <div>
          <strong>Seu carrinho esta vazio</strong>
          <p>Adicione produtos para montar o pedido.</p>
        </div>
      </div>
    `;
    return;
  }

  nodes.cartItems.innerHTML = items
    .map(
      ({ product, qty }) => `
        <article class="cart-line">
          <img src="${escapeAttr(resolveImage(product))}" alt="${escapeAttr(product.name)}" />
          <div class="line-info">
            <strong>${escapeHtml(product.name)}</strong>
            <span class="line-meta">${money.format(product.price)} por ${escapeHtml(product.unit)}</span>
            <div class="line-controls">
              <div class="qty-control" aria-label="Quantidade">
                <button class="qty-button" type="button" data-qty="${escapeAttr(product.id)}" data-delta="-1">-</button>
                <span>${qty}</span>
                <button class="qty-button" type="button" data-qty="${escapeAttr(product.id)}" data-delta="1">+</button>
              </div>
              <button class="line-remove" type="button" data-remove="${escapeAttr(product.id)}">Remover</button>
            </div>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderDevPanel() {
  const selectedCategory = nodes.productCategory.value;
  const names = categoryNames();
  nodes.productCategory.innerHTML = names.length
    ? names
        .map(
          (category) =>
            `<option value="${escapeAttr(category)}">${escapeHtml(category)}</option>`,
        )
        .join("")
    : `<option value="">Sem categoria</option>`;
  if (names.includes(selectedCategory)) {
    nodes.productCategory.value = selectedCategory;
  }

  nodes.settingLocation.value = catalog.settings.location || "";
  nodes.settingMinOrder.value = toNumber(catalog.settings.minOrder, 250);
  nodes.settingWhatsapp.value = catalog.settings.whatsapp || "";
  nodes.settingHeroEyebrow.value = catalog.settings.heroEyebrow || "";
  nodes.settingHeroTitle.value = catalog.settings.heroTitle || "";
  nodes.settingHeroDescription.value = catalog.settings.heroDescription || "";
  nodes.settingHeroHighlights.value =
    catalog.settings.heroHighlights || defaultCatalog.settings.heroHighlights;
  nodes.settingHeroInterval.value = Math.max(2, toNumber(catalog.settings.heroInterval, 5));
  nodes.settingHeroHeight.value = clamp(toNumber(catalog.settings.heroHeight, 330), 240, 620);
  nodes.settingHeroImageZoom.value = clamp(
    toNumber(catalog.settings.heroImageZoom, 100),
    50,
    180,
  );

  nodes.categoryAdminList.innerHTML = catalog.categories.length
    ? catalog.categories
        .map((category) => {
          const total = countProducts(category.name);
          return `
            <article class="category-admin">
              <div class="category-admin-main">
                <span class="category-mark">${categoryIconMarkup(category.name)}</span>
                <div>
                  <strong>${escapeHtml(category.name)}</strong>
                  <span>${total} produto${total === 1 ? "" : "s"}</span>
                </div>
              </div>
              <div class="category-admin-edit">
                <input data-category-icon-input value="${escapeAttr(category.icon)}" placeholder="Icone, letra ou link" />
                <button type="button" data-save-category-icon="${escapeAttr(category.name)}">Salvar icone</button>
                <button type="button" data-delete-category="${escapeAttr(category.name)}">Excluir</button>
              </div>
            </article>
          `;
        })
        .join("")
    : `<div class="section-empty"><strong>Nenhuma categoria cadastrada</strong></div>`;

  nodes.adminProducts.innerHTML = catalog.products.length
    ? [...catalog.products]
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(
          (product) => `
            <article class="admin-product">
              <div>
                <strong>${escapeHtml(product.name)}</strong>
                <span>${escapeHtml(product.category)} | ${money.format(product.price)} | ${product.stock} em estoque</span>
              </div>
              <div class="admin-actions">
                <button type="button" data-edit-product="${escapeAttr(product.id)}">Editar</button>
                <button type="button" data-duplicate-product="${escapeAttr(product.id)}">Duplicar</button>
                <button type="button" data-delete-product="${escapeAttr(product.id)}">Excluir</button>
              </div>
            </article>
          `,
        )
        .join("")
    : `<div class="section-empty"><strong>Nenhum produto cadastrado</strong></div>`;

  renderProductImageList();
}

function saveProductFromForm(event) {
  event.preventDefault();

  const existing = catalog.products.find((product) => product.id === nodes.productId.value);
  const newCategory = cleanName(nodes.productNewCategory.value);
  const selectedCategory = cleanName(nodes.productCategory.value);
  const category = newCategory || selectedCategory || "Sem categoria";
  const name = cleanName(nodes.productName.value);
  const price = toNumber(nodes.productPrice.value, 0);
  const images = productFormImages();

  if (!name) {
    showToast("Informe o nome do produto.");
    nodes.productName.focus();
    return;
  }

  if (price <= 0) {
    showToast("Informe um preco maior que zero.");
    nodes.productPrice.focus();
    return;
  }

  ensureCategory(category);

  const product = {
    id: existing ? existing.id : createId(),
    name,
    category,
    image: images[0] || "",
    images,
    price,
    oldPrice: toNumber(nodes.productOldPrice.value, 0),
    unit: cleanName(nodes.productUnit.value) || "unidade",
    minQty: Math.max(1, Math.floor(toNumber(nodes.productMinQty.value, 1))),
    stock: Math.max(0, Math.floor(toNumber(nodes.productStock.value, 0))),
    tag: cleanName(nodes.productTag.value),
    featured: nodes.productFeatured.checked,
    description: cleanName(nodes.productDescription.value),
    createdAt: existing ? existing.createdAt : Date.now(),
  };

  if (existing) {
    catalog.products = catalog.products.map((item) =>
      item.id === existing.id ? product : item,
    );
    showToast("Produto atualizado.");
  } else {
    catalog.products.push(product);
    showToast("Produto cadastrado.");
  }

  resetProductForm();
  saveCatalog();
  renderAll();
}

function fillProductForm(id) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  openDev();
  nodes.productId.value = product.id;
  nodes.productName.value = product.name;
  nodes.productCategory.value = product.category;
  nodes.productNewCategory.value = "";
  nodes.productPrice.value = product.price;
  nodes.productOldPrice.value = product.oldPrice || "";
  nodes.productStock.value = product.stock;
  nodes.productUnit.value = product.unit;
  nodes.productMinQty.value = product.minQty;
  nodes.productTag.value = product.tag || "";
  nodes.productImageLinks.value = productImages(product).join("\n");
  nodes.productImageFile.value = "";
  renderProductImageList();
  nodes.productDescription.value = product.description || "";
  nodes.productFeatured.checked = Boolean(product.featured);
  nodes.productFormTitle.textContent = "Editar item";
  nodes.cancelEdit.hidden = false;
  nodes.productName.focus();
}

function resetProductForm() {
  nodes.productForm.reset();
  nodes.productId.value = "";
  nodes.productUnit.value = "unidade";
  nodes.productMinQty.value = "1";
  nodes.productStock.value = "1";
  nodes.productFormTitle.textContent = "Adicionar item";
  nodes.cancelEdit.hidden = true;
  nodes.productImageLinks.value = "";
  renderProductImageList();
  const names = categoryNames();
  if (names.length) {
    nodes.productCategory.value = names[0];
  }
}

function duplicateProduct(id) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  catalog.products.push({
    ...product,
    id: createId(),
    name: `${product.name} copia`,
    featured: false,
    createdAt: Date.now(),
  });
  saveCatalog();
  renderAll();
  showToast("Produto duplicado.");
}

function deleteProduct(id) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  if (confirm(`Excluir "${product.name}"?`)) {
    catalog.products = catalog.products.filter((item) => item.id !== id);
    delete state.cart[id];
    saveCatalog();
    saveCart();
    renderAll();
    showToast("Produto excluido.");
  }
}

function saveCategoryFromForm(event) {
  event.preventDefault();
  const category = cleanName(nodes.categoryName.value);
  const icon = cleanName(nodes.categoryIcon.value);
  if (!category) {
    showToast("Informe o nome da categoria.");
    return;
  }

  if (!ensureCategory(category, icon)) {
    showToast("Essa categoria ja existe.");
    return;
  }

  nodes.categoryName.value = "";
  nodes.categoryIcon.value = "";
  saveCatalog();
  renderAll();
  showToast("Categoria adicionada.");
}

function saveCategoryIcon(categoryName, button) {
  const category = categoryByName(categoryName);
  if (!category) return;

  const input = button.closest(".category-admin").querySelector("[data-category-icon-input]");
  category.icon = cleanName(input.value) || categoryInitial(category.name);
  saveCatalog();
  renderAll();
  showToast("Icone da categoria atualizado.");
}

function deleteCategory(category) {
  const total = countProducts(category);
  const message = total
    ? `Excluir "${category}"? Os produtos dessa categoria vao para "Sem categoria".`
    : `Excluir "${category}"?`;
  if (!confirm(message)) return;

  catalog.categories = catalog.categories.filter((item) => item.name !== category);
  if (total) {
    ensureCategory("Sem categoria", "S");
    catalog.products = catalog.products.map((product) =>
      product.category === category ? { ...product, category: "Sem categoria" } : product,
    );
  }

  if (state.category === category) {
    state.category = "Todos";
  }
  saveCatalog();
  renderAll();
  showToast("Categoria removida.");
}

function saveSettingsFromForm(event) {
  event.preventDefault();
  catalog.settings.heroEyebrow =
    cleanName(nodes.settingHeroEyebrow.value) || defaultCatalog.settings.heroEyebrow;
  catalog.settings.heroTitle =
    cleanName(nodes.settingHeroTitle.value) || defaultCatalog.settings.heroTitle;
  catalog.settings.heroDescription =
    cleanMultiline(nodes.settingHeroDescription.value) ||
    defaultCatalog.settings.heroDescription;
  catalog.settings.heroHighlights =
    cleanName(nodes.settingHeroHighlights.value) || defaultCatalog.settings.heroHighlights;
  catalog.settings.heroInterval = Math.max(2, toNumber(nodes.settingHeroInterval.value, 5));
  catalog.settings.heroHeight = clamp(toNumber(nodes.settingHeroHeight.value, 330), 240, 620);
  catalog.settings.heroImageZoom = clamp(
    toNumber(nodes.settingHeroImageZoom.value, 100),
    50,
    180,
  );
  catalog.settings.location = cleanName(nodes.settingLocation.value) || "Sao Paulo";
  catalog.settings.minOrder = toNumber(nodes.settingMinOrder.value, 250);
  catalog.settings.whatsapp = cleanName(nodes.settingWhatsapp.value).replace(/\D/g, "");
  saveCatalog();
  renderAll();
  showToast("Configuracoes salvas.");
}

async function handleProductImageFile(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;

  try {
    showToast("Copiando imagens para assets...");
    const images = await uploadProductImages(files);
    appendProductFormImages(images);
    showToast(images.length === 1 ? "Imagem adicionada." : `${images.length} imagens adicionadas.`);
  } catch {
    showToast("Nao foi possivel copiar as imagens.");
  } finally {
    event.target.value = "";
  }
}

function productFormImages() {
  return normalizeImages(cleanMultiline(nodes.productImageLinks.value).split(/\n+/));
}

function appendProductFormImages(images) {
  const merged = normalizeImages([...productFormImages(), ...images]);
  nodes.productImageLinks.value = merged.join("\n");
  renderProductImageList();
}

function removeProductFormImage(index) {
  const images = productFormImages();
  if (index < 0 || index >= images.length) return;
  images.splice(index, 1);
  nodes.productImageLinks.value = images.join("\n");
  renderProductImageList();
}

function renderProductImageList() {
  const images = productFormImages();
  nodes.productImageList.innerHTML = images.length
    ? images
        .map(
          (image, index) => `
            <div class="image-admin-item">
              <img src="${escapeAttr(image)}" alt="" />
              <span>${escapeHtml(shortImageLabel(image))}</span>
              <button type="button" data-remove-form-image="${index}">Remover</button>
            </div>
          `,
        )
        .join("")
    : `<span class="image-admin-empty">Nenhuma imagem adicionada.</span>`;
}

async function uploadProductImages(files) {
  const prepared = [];

  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    prepared.push({
      name: file.name || "produto.jpg",
      type: "image/jpeg",
      data: await resizeImage(file),
    });
  }

  if (!prepared.length) {
    throw new Error("Nenhuma imagem valida.");
  }

  if (!hasLocalBackend()) {
    return prepared.map((file) => file.data);
  }

  const response = await fetch(ASSETS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ files: prepared }),
  });

  if (!response.ok) {
    throw new Error("Falha ao salvar assets.");
  }

  const payload = await response.json();
  const saved = Array.isArray(payload.files)
    ? payload.files.map((file) => cleanName(file.path)).filter(Boolean)
    : [];

  if (!saved.length) {
    throw new Error("Nenhuma imagem foi salva.");
  }

  return saved;
}

function shortImageLabel(image) {
  if (image.startsWith("data:image/")) return "Imagem local";
  const parts = image.split(/[\\/]/).filter(Boolean);
  return parts[parts.length - 1] || image;
}

function addToCart(id) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  if (product.stock <= 0) {
    showToast("Produto sem estoque.");
    return;
  }

  const current = state.cart[id] || 0;
  const next = current === 0 ? product.minQty : current + 1;
  state.cart[id] = Math.min(next, product.stock);
  saveCart();
  renderCart();
  showToast(`${product.name} adicionado ao carrinho.`);
}

function updateCartQty(id, delta) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  const next = (state.cart[id] || product.minQty) + delta;
  if (next < product.minQty) {
    removeFromCart(id);
    return;
  }

  state.cart[id] = Math.min(next, product.stock);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete state.cart[id];
  saveCart();
  renderCart();
}

function cartItems() {
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const product = catalog.products.find((item) => item.id === id);
      return product ? { product, qty } : null;
    })
    .filter(Boolean);
}

function cleanCart() {
  let changed = false;
  Object.keys(state.cart).forEach((id) => {
    const product = catalog.products.find((item) => item.id === id);
    if (!product || product.stock <= 0) {
      delete state.cart[id];
      changed = true;
      return;
    }
    const nextQty = Math.min(Math.max(product.minQty, state.cart[id]), product.stock);
    if (nextQty !== state.cart[id]) {
      state.cart[id] = nextQty;
      changed = true;
    }
  });
  if (changed) saveCart();
}

function openCart() {
  nodes.cartOverlay.hidden = false;
  nodes.cartDrawer.classList.add("open");
  nodes.cartDrawer.setAttribute("aria-hidden", "false");
  updateBodyLock();
}

function closeCart() {
  nodes.cartDrawer.classList.remove("open");
  nodes.cartDrawer.setAttribute("aria-hidden", "true");
  nodes.cartOverlay.hidden = true;
  updateBodyLock();
}

function openDev() {
  closeCart();
  closeQuickView();
  renderDevPanel();
  nodes.devDrawer.classList.add("open");
  nodes.devDrawer.setAttribute("aria-hidden", "false");
  updateBodyLock();
}

function closeDev() {
  nodes.devDrawer.classList.remove("open");
  nodes.devDrawer.setAttribute("aria-hidden", "true");
  updateBodyLock();
}

function openQuickView(id) {
  const product = catalog.products.find((item) => item.id === id);
  if (!product) return;

  const discount = discountPercent(product);
  const galleryImages = productImages(product);
  const visibleImages = galleryImages.length
    ? galleryImages
    : [placeholderImage(product.name, product.category)];
  const oldPrice =
    product.oldPrice > product.price
      ? `<span class="old-price">${money.format(product.oldPrice)}</span>`
      : "";

  nodes.quickViewContent.innerHTML = `
    <div class="quick-layout">
      <div class="quick-gallery">
        <img id="quickMainImage" class="quick-main-image" src="${escapeAttr(visibleImages[0])}" alt="${escapeAttr(product.name)}" />
        ${
          visibleImages.length > 1
            ? `<div class="quick-thumbs" aria-label="Imagens do produto">
                ${visibleImages
                  .map(
                    (image, index) => `
                      <button class="quick-thumb ${index === 0 ? "active" : ""}" type="button" data-preview-image="${escapeAttr(image)}" aria-label="Ver imagem ${index + 1}">
                        <img src="${escapeAttr(image)}" alt="" />
                      </button>
                    `,
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
      <div class="quick-copy">
        <span class="section-kicker">${escapeHtml(product.category)}</span>
        <h2>${escapeHtml(product.name)}</h2>
        <div class="price-row">
          <strong class="price">${money.format(product.price)}</strong>
          ${oldPrice}
        </div>
        <span class="installment">${discount ? `${discount}% de economia` : "Preco de atacado"}</span>
        <p>${escapeHtml(product.description || "Produto disponivel na Asval Atacadista.")}</p>
        <div class="quick-facts">
          <div><span>Unidade</span><strong>${escapeHtml(product.unit)}</strong></div>
          <div><span>Compra minima</span><strong>${product.minQty}</strong></div>
          <div><span>Estoque</span><strong>${product.stock} disponiveis</strong></div>
          <div><span>Categoria</span><strong>${escapeHtml(product.category)}</strong></div>
        </div>
        <button class="add-button" type="button" data-add="${escapeAttr(product.id)}">Adicionar ao carrinho</button>
        <button class="primary-action full" type="button" data-buy-now="${escapeAttr(product.id)}">Comprar agora</button>
      </div>
    </div>
  `;

  nodes.quickViewOverlay.hidden = false;
  nodes.quickView.classList.add("open");
  nodes.quickView.setAttribute("aria-hidden", "false");
  updateBodyLock();
}

function previewQuickImage(button) {
  const image = cleanName(button.dataset.previewImage);
  const target = document.querySelector("#quickMainImage");
  if (!image || !target) return;

  target.src = image;
  document
    .querySelectorAll("[data-preview-image]")
    .forEach((thumb) => thumb.classList.toggle("active", thumb === button));
}

function closeQuickView() {
  nodes.quickView.classList.remove("open");
  nodes.quickView.setAttribute("aria-hidden", "true");
  nodes.quickViewOverlay.hidden = true;
  updateBodyLock();
}

function updateBodyLock() {
  const locked =
    nodes.cartDrawer.classList.contains("open") ||
    nodes.devDrawer.classList.contains("open") ||
    nodes.quickView.classList.contains("open");
  document.body.classList.toggle("no-scroll", locked);
}

function generateOrder() {
  const items = cartItems();
  if (!items.length) {
    showToast("Adicione produtos antes de gerar o pedido.");
    return;
  }

  const name = cleanName(nodes.buyerName.value);
  if (!name) {
    showToast("Informe seu nome para contato.");
    nodes.buyerName.focus();
    return;
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const lines = items.map(
    ({ product, qty }) =>
      `- ${qty}x ${product.name} (${product.unit}) - ${money.format(product.price * qty)}`,
  );

  const message = [
    "Pedido Asval Atacadista",
    `Cliente: ${name}`,
    cleanName(nodes.buyerPhone.value) ? `Telefone: ${cleanName(nodes.buyerPhone.value)}` : "",
    "",
    "Itens:",
    ...lines,
    "",
    `Total estimado: ${money.format(subtotal)}`,
    "Gostaria de confirmar disponibilidade, entrega e pagamento.",
  ]
    .filter(Boolean)
    .join("\n");

  const phone = catalog.settings.whatsapp ? catalog.settings.whatsapp : "";
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  showToast("Pedido gerado para envio pelo WhatsApp.");
}

function exportCatalog() {
  const data = JSON.stringify(catalog, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `asval-catalogo-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Catalogo exportado.");
}

function importCatalog(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      catalog = normalizeCatalog(Array.isArray(parsed) ? { products: parsed } : parsed);
      state.cart = {};
      saveCatalog();
      saveCart();
      renderAll();
      showToast("Catalogo importado.");
    } catch {
      showToast("Arquivo JSON invalido.");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function setCategory(category) {
  state.category = category;
  renderProducts();
}

function categoryNames() {
  return catalog.categories.map((category) => category.name);
}

function allCategories() {
  return ["Todos", ...categoryNames()];
}

function countProducts(category) {
  if (category === "Todos") return catalog.products.length;
  return catalog.products.filter((product) => product.category === category).length;
}

function categoryByName(name) {
  return catalog.categories.find((category) => normalize(category.name) === normalize(name));
}

function ensureCategory(category, icon = "") {
  const normalized = cleanName(category);
  if (!normalized) return false;
  const exists = categoryByName(normalized);
  if (exists) return false;
  catalog.categories.push({
    name: normalized,
    icon: cleanName(icon) || categoryInitial(normalized),
  });
  return true;
}

function categoryIconMarkup(categoryName) {
  const category = categoryByName(categoryName);
  const icon = cleanName(category?.icon) || categoryInitial(categoryName);
  if (/^(https?:|data:image\/|file:|assets\/|\.\/)/i.test(icon)) {
    return `<img src="${escapeAttr(icon)}" alt="" />`;
  }
  return escapeHtml(icon.slice(0, 4));
}

function discountPercent(product) {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0;
  return Math.max(0, Math.round((1 - product.price / product.oldPrice) * 100));
}

function resolveImage(product) {
  const image = productImages(product)[0] || "";
  if (/^(https?:|data:image\/|file:|assets\/|\.\/)/i.test(image)) {
    return image;
  }
  return placeholderImage(product.name, product.category);
}

function productImages(product = {}) {
  return normalizeImages(product.images, product.image);
}

function normalizeImages(values, fallback = "") {
  const source = Array.isArray(values) ? values : String(values ?? "").split(/\n+/);
  const images = [];

  [fallback, ...source].forEach((value) => {
    if (Array.isArray(value)) {
      images.push(...normalizeImages(value));
      return;
    }

    const image = cleanName(value);
    if (image && !images.includes(image)) {
      images.push(image);
    }
  });

  return images;
}

function placeholderImage(name, category) {
  const title = escapeSvg(name || "Produto").slice(0, 32);
  const subtitle = escapeSvg(category || "Asval").slice(0, 22);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="640" viewBox="0 0 900 640">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0a5fa8"/>
          <stop offset="0.62" stop-color="#1f7fbf"/>
          <stop offset="1" stop-color="#cf1635"/>
        </linearGradient>
      </defs>
      <rect width="900" height="640" fill="url(#g)"/>
      <rect x="170" y="142" width="560" height="356" rx="34" fill="rgba(255,255,255,0.92)"/>
      <text x="450" y="238" text-anchor="middle" font-family="Arial, sans-serif" font-size="54" font-weight="700" fill="#0a5fa8">AS<tspan fill="#cf1635">VAL</tspan></text>
      <text x="450" y="326" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#111827">${title}</text>
      <text x="450" y="378" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#647084">${subtitle}</text>
      <text x="450" y="452" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#111827">PRECO DE ATACADO</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const maxSide = 900;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function loadCatalog() {
  try {
    const saved = JSON.parse(localStorage.getItem(CATALOG_KEY));
    return normalizeCatalog(saved);
  } catch {
    return normalizeCatalog(defaultCatalog);
  }
}

async function hydrateCatalogFromServer() {
  if (!canReadCatalogFile()) return;

  try {
    const response = await fetch(catalogReadEndpoint(), { cache: "no-store" });
    if (!response.ok) {
      if (hasLocalBackend()) saveCatalog();
      return;
    }

    const data = await response.json();
    if (data && Object.keys(data).length) {
      catalog = normalizeCatalog(data);
      localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
      cleanCart();
      renderAll();
      return;
    }

    saveCatalog();
  } catch (error) {
    console.warn("Nao foi possivel carregar catalog.json.", error);
  }
}

function normalizeCatalog(data = {}) {
  const base = clone(defaultCatalog);
  const settings = {
    ...base.settings,
    ...(typeof data.settings === "object" && data.settings ? data.settings : {}),
  };

  const categoriesSource = Array.isArray(data.categories)
    ? data.categories
    : base.categories;
  const categories = normalizeCategories(categoriesSource);
  const products = Array.isArray(data.products) ? data.products : [];

  const normalized = {
    settings: {
      location: cleanName(settings.location) || "Sao Paulo",
      minOrder: toNumber(settings.minOrder, 250),
      whatsapp: cleanName(settings.whatsapp).replace(/\D/g, ""),
      heroEyebrow: cleanName(settings.heroEyebrow) || base.settings.heroEyebrow,
      heroTitle: cleanName(settings.heroTitle) || base.settings.heroTitle,
      heroDescription:
        cleanMultiline(settings.heroDescription) || base.settings.heroDescription,
      heroHighlights: cleanName(settings.heroHighlights) || base.settings.heroHighlights,
      heroInterval: Math.max(2, toNumber(settings.heroInterval, 5)),
      heroHeight: clamp(toNumber(settings.heroHeight, 330), 240, 620),
      heroImageZoom: clamp(toNumber(settings.heroImageZoom, 100), 50, 180),
    },
    categories,
    products: [],
  };

  normalized.products = products
    .map((product) => normalizeProduct(product))
    .filter((product) => product.name && product.price > 0);

  normalized.products.forEach((product) => {
    if (
      product.category &&
      !normalized.categories.some(
        (category) => normalize(category.name) === normalize(product.category),
      )
    ) {
      normalized.categories.push({
        name: product.category,
        icon: categoryInitial(product.category),
      });
    }
  });

  return normalized;
}

function normalizeCategories(values) {
  const seen = new Set();
  return values
    .map((value) => {
      if (typeof value === "object" && value) {
        return {
          name: cleanName(value.name),
          icon: cleanName(value.icon),
        };
      }
      const name = cleanName(value);
      return {
        name,
        icon: categoryInitial(name),
      };
    })
    .filter((category) => {
      const key = normalize(category.name);
      if (!category.name || key === "todos" || seen.has(key)) return false;
      seen.add(key);
      if (!category.icon) category.icon = categoryInitial(category.name);
      return true;
    });
}

function normalizeProduct(product = {}) {
  const images = normalizeImages(product.images, product.image);
  return {
    id: cleanName(product.id) || createId(),
    name: cleanName(product.name),
    category: cleanName(product.category) || "Sem categoria",
    image: images[0] || "",
    images,
    price: toNumber(product.price, 0),
    oldPrice: toNumber(product.oldPrice, 0),
    unit: cleanName(product.unit) || "unidade",
    minQty: Math.max(1, Math.floor(toNumber(product.minQty, 1))),
    stock: Math.max(0, Math.floor(toNumber(product.stock, 1))),
    tag: cleanName(product.tag),
    featured: Boolean(product.featured),
    description: cleanName(product.description),
    createdAt: Number(product.createdAt) || Date.now(),
  };
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch {
    return {};
  }
}

function saveCatalog() {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
  queueCatalogSave();
}

function queueCatalogSave() {
  if (!hasLocalBackend()) return;
  persistCatalogToServer();
}

async function persistCatalogToServer() {
  try {
    const response = await fetch(CATALOG_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catalog),
    });

    if (!response.ok) {
      throw new Error("Falha ao gravar catalog.json.");
    }
  } catch (error) {
    console.warn("Nao foi possivel salvar catalog.json.", error);
  }
}

function hasLocalBackend() {
  return (
    ["http:", "https:"].includes(window.location.protocol) &&
    ["127.0.0.1", "localhost"].includes(window.location.hostname)
  );
}

function canReadCatalogFile() {
  return ["http:", "https:"].includes(window.location.protocol);
}

function catalogReadEndpoint() {
  return hasLocalBackend() ? CATALOG_ENDPOINT : STATIC_CATALOG_PATH;
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
}

function createId() {
  return `produto-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function categoryInitial(category) {
  return cleanName(category).slice(0, 1).toUpperCase() || "A";
}

function heroHighlights() {
  const raw = catalog.settings.heroHighlights || defaultCatalog.settings.heroHighlights;
  const items = raw
    .split(/[;,]/)
    .map((item) => cleanName(item))
    .filter(Boolean);
  return items.length ? items.slice(0, 5) : ["Preco de atacado", "Entrega combinada"];
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function toNumber(value, fallback = 0) {
  const parsed = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function cleanName(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

function cleanMultiline(value) {
  return String(value ?? "")
    .trim()
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");
}

function normalize(value) {
  return cleanName(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function escapeSvg(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function showToast(message) {
  nodes.toast.textContent = message;
  nodes.toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => {
    nodes.toast.classList.remove("show");
  }, 2600);
}
