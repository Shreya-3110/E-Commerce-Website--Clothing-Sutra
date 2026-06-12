// =========================================================================
//   SUTRA E-COMMERCE LOGIC & INTERACTIVE SUITE
// =========================================================================

// 1. PRODUCT DATABASE
const products = [
  {
    id: "clay-kurti",
    name: "Clay Asymmetric Kurti",
    category: "Tops",
    price: 1899.00,
    type: "top",
    image: "assets/clay_kurti.png",
    description: "A minimal, asymmetry-cut short kurti crafted in hand-spun beige linen, styled for organic comfort.",
    sizes: ["34", "36", "38", "40", "42"]
  },
  {
    id: "ivory-top",
    name: "Ivory Strappy Top",
    category: "Tops",
    price: 1499.00,
    type: "top",
    image: "assets/ivory_top.png",
    description: "Breathable cotton-silk crop top detailed with delicate, tonal hand-embroidered threads.",
    sizes: ["34", "36", "38", "40"]
  },
  {
    id: "sage-overlay",
    name: "Sage Open Shrug",
    category: "Tops",
    price: 2299.00,
    type: "top",
    image: "assets/sage_overlay.png",
    description: "Muted sage-green overlay shrug with front-open tie-ups, made of fluid cotton linen.",
    sizes: ["34", "36", "38", "40", "42"]
  },
  {
    id: "charcoal-dhoti",
    name: "Charcoal Dhoti Pants",
    category: "Bottoms",
    price: 1699.00,
    type: "bottom",
    image: "assets/charcoal_dhoti.png",
    description: "Pleated cowl dhoti pants in washed charcoal cotton, featuring a soft elastic waist and hidden pockets.",
    sizes: ["34", "36", "38", "40", "42"]
  },
  {
    id: "terracotta-palazzo",
    name: "Terracotta Trousers",
    category: "Bottoms",
    price: 1799.00,
    type: "bottom",
    image: "assets/terracotta_palazzo.png",
    description: "Flowing wide-leg palazzo trousers dyed in warm earthy terracotta clay tones.",
    sizes: ["34", "36", "38", "40", "42"]
  },
  {
    id: "sand-skirt",
    name: "Sand Utility Skirt",
    category: "Bottoms",
    price: 1999.00,
    type: "bottom",
    image: "assets/sand_skirt.png",
    description: "Mid-length utility skirt with traditional tie-up details, built from heavy-drape sand linen.",
    sizes: ["34", "36", "38", "40"]
  }
];

// 2. STATE & CACHE
let cart = JSON.parse(localStorage.getItem("sutra_cart")) || [];
let selectedSizes = {}; // Maps product.id to selected size

// Mix & Match visualizer selections
let activeTop = products.find(p => p.type === "top");
let activeBottom = products.find(p => p.type === "bottom");
let visualizerMode = "ethnic"; // "ethnic" or "streetwear"

const streetwearBottoms = [
  {
    id: "my-denim",
    name: "My Classic Denim",
    category: "Streetwear",
    price: 0,
    type: "bottom",
    image: "assets/my_indigo_denim.png",
    description: "Style with your own favorite blue jeans.",
    sizes: ["34", "36", "38", "40", "42"]
  },
  {
    id: "my-cargos",
    name: "My Utility Cargos",
    category: "Streetwear",
    price: 0,
    type: "bottom",
    image: "assets/my_olive_cargos.png",
    description: "Style with your own green cargo pants.",
    sizes: ["34", "36", "38", "40", "42"]
  }
];

// Size Finder Quiz State
let quizAnswers = {
  height: "",
  drape: "",
  standardSize: ""
};

// Denim Matchmaker Wizard State
let matchmakerAnswers = { fit: "", color: "" };
let recommendedTopsList = [];
let customDenimBottom = null;

const stylingRules = {
  fits: {
    "bell-bottoms": {
      recommended: ["clay-kurti", "ivory-top"],
      tip: "Bell Bottoms flare dramatically. We recommend pairing them with shorter, asymmetric, or close-fitted tops (like our Clay Asymmetric Kurti or Ivory Strappy Top) to keep your silhouette perfectly balanced."
    },
    "wide-leg": {
      recommended: ["ivory-top"],
      tip: "Wide-leg pants have lots of volume. A shorter, strappy crop like our Ivory Top provides the perfect structured contrast for an elegant daily drape."
    },
    "straight-fit": {
      recommended: ["clay-kurti", "sage-overlay"],
      tip: "Straight-fit jeans are a clean, structured classic. They pair beautifully with asymmetric cuts (Clay Kurti) or open flowing overlays (Sage Open Shrug) for a layered streetwear vibe."
    },
    "skinny": {
      recommended: ["sage-overlay", "clay-kurti"],
      tip: "Skinny jeans offer a slim line. Balance this with flowing volume on top, such as our open Sage Shrug or asymmetrical draped linen kurtis."
    }
  },
  washes: {
    "light-blue": {
      label: "Light Blue"
    },
    "dark-indigo": {
      label: "Dark Indigo"
    },
    "black": {
      label: "Charcoal Black"
    },
    "white": {
      label: "Summer White"
    }
  }
};

// 3. INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
  renderCatalog();
  renderMixMatchSelectors();
  updateMixMatchVisualizer();
  renderCareSteps("wash"); // Care Lab default
  updateCartUI();
  setupEventListeners();
  
  // Header scroll class toggle
  window.addEventListener("scroll", () => {
    const header = document.getElementById("mainHeader");
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
});

// 4. RENDERING FUNCTIONS

// Render main store catalog
function renderCatalog(filter = "all") {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const filtered = products.filter(p => {
    if (filter === "all") return true;
    return p.type === filter;
  });

  filtered.forEach(product => {
    // Default size selection is 36 (Indian Medium) if available, otherwise first size
    const defaultSize = product.sizes.includes("36") ? "36" : product.sizes[0];
    if (!selectedSizes[product.id]) {
      selectedSizes[product.id] = defaultSize;
    }

    const card = document.createElement("article");
    card.className = "product-card";
    
    // Generate quick sizes buttons
    let sizesHTML = "";
    product.sizes.forEach(size => {
      const activeClass = selectedSizes[product.id] === size ? "selected" : "";
      sizesHTML += `<button class="quick-size-btn ${activeClass}" onclick="selectProductSize('${product.id}', '${size}')">${size}</button>`;
    });

    card.innerHTML = `
      <div class="product-img-box">
        <img src="${product.image}" alt="${product.name}">
        <span class="product-badge">${product.category}</span>
      </div>
      <div class="product-card-info">
        <div class="product-category">${product.type} Wear</div>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-price">₹${product.price.toLocaleString('en-IN')}</p>
        
        <div class="product-sizing-drawer">
          <div class="size-title-row">
            <span>Select Size:</span>
            <span>Organic Drape</span>
          </div>
          <div class="quick-sizes">
            ${sizesHTML}
          </div>
        </div>

        <button class="add-cart-btn" onclick="handleAddToCart('${product.id}')">
          <i class="fa-solid fa-plus icon-margin"></i> Add To Bag
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Select size in the catalog
window.selectProductSize = function(productId, size) {
  selectedSizes[productId] = size;
  renderCatalog(document.querySelector(".filter-btn.active").dataset.filter);
};

// Populate selection choices in the Mix & Match sidebar
function renderMixMatchSelectors() {
  const topsGrid = document.getElementById("topOptionsGrid");
  const bottomsGrid = document.getElementById("bottomOptionsGrid");
  
  if (!topsGrid || !bottomsGrid) return;
  
  topsGrid.innerHTML = "";
  bottomsGrid.innerHTML = "";

  // Render Tops with Denim Matchmaker Recommendations
  products.filter(p => p.type === "top").forEach(product => {
    const option = document.createElement("div");
    const isActive = activeTop.id === product.id ? "active" : "";
    
    // Check matchmaker recommendations
    const isRecommended = recommendedTopsList.includes(product.id);
    const recBadge = isRecommended ? `<span class="stylist-badge"><i class="fa-solid fa-wand-magic-sparkles"></i> Stylist Pick</span>` : "";
    const recClass = isRecommended ? "stylist-recommended" : "";

    option.className = `option-card ${isActive} ${recClass}`;
    option.innerHTML = `
      ${recBadge}
      <div class="option-img-box"><img src="${product.image}" alt="${product.name}"></div>
      <div class="option-name">${product.name}</div>
      <div class="option-price">₹${product.price.toLocaleString('en-IN')}</div>
    `;
    option.addEventListener("click", () => {
      activeTop = product;
      renderMixMatchSelectors();
      updateMixMatchVisualizer();
    });
    topsGrid.appendChild(option);
  });

  // Render Bottoms based on Mode
  let activeBottomChoices = [];
  if (visualizerMode === "ethnic") {
    activeBottomChoices = products.filter(p => p.type === "bottom");
  } else {
    activeBottomChoices = customDenimBottom ? [customDenimBottom, ...streetwearBottoms] : streetwearBottoms;
  }

  activeBottomChoices.forEach(product => {
    const option = document.createElement("div");
    const isActive = activeBottom.id === product.id ? "active" : "";
    option.className = `option-card ${isActive}`;
    const priceText = product.price === 0 ? "My Closet" : `₹${product.price.toLocaleString('en-IN')}`;
    option.innerHTML = `
      <div class="option-img-box"><img src="${product.image}" alt="${product.name}"></div>
      <div class="option-name">${product.name}</div>
      <div class="option-price">${priceText}</div>
    `;
    option.addEventListener("click", () => {
      activeBottom = product;
      renderMixMatchSelectors();
      updateMixMatchVisualizer();
    });
    bottomsGrid.appendChild(option);
  });
}

// Update images & calculation in the Mix & Match canvas
function updateMixMatchVisualizer() {
  const topImg = document.getElementById("visualizerTopImg");
  const bottomImg = document.getElementById("visualizerBottomImg");
  
  const topName = document.getElementById("comboTopName");
  const topPrice = document.getElementById("comboTopPrice");
  const bottomName = document.getElementById("comboBottomName");
  const bottomPrice = document.getElementById("comboBottomPrice");
  
  const totalPrice = document.getElementById("comboTotalPrice");

  if (!topImg || !bottomImg) return;

  // Add swap fade animation effect
  const canvasTop = document.getElementById("canvasTopPanel");
  const canvasBottom = document.getElementById("canvasBottomPanel");
  
  canvasTop.style.opacity = 0.5;
  canvasBottom.style.opacity = 0.5;

  setTimeout(() => {
    topImg.src = activeTop.image;
    bottomImg.src = activeBottom.image;
    
    topName.textContent = activeTop.name;
    topPrice.textContent = `₹${activeTop.price.toLocaleString('en-IN')}`;
    
    bottomName.textContent = activeBottom.name;
    if (activeBottom.price === 0) {
      bottomPrice.textContent = "My Closet (₹0)";
    } else {
      bottomPrice.textContent = `₹${activeBottom.price.toLocaleString('en-IN')}`;
    }
    
    const sum = activeTop.price + activeBottom.price;
    totalPrice.textContent = `₹${sum.toLocaleString('en-IN')}`;
    
    canvasTop.style.opacity = 1;
    canvasBottom.style.opacity = 1;
  }, 150);
}

// 5. SHOPPING CART CORE LOGIC

function saveCartToStorage() {
  localStorage.setItem("sutra_cart", JSON.stringify(cart));
}

function handleAddToCart(productId) {
  const product = products.find(p => p.id === productId);
  const size = selectedSizes[productId] || "M";
  addToCart(product, size);
}

function addToCart(product, size, qty = 1) {
  const existing = cart.find(item => item.product.id === product.id && item.size === size);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ product, size, quantity: qty });
  }
  
  saveCartToStorage();
  updateCartUI();
  toggleCartDrawer(true);
}

function updateCartQuantity(productId, size, change) {
  const item = cart.find(item => item.product.id === productId && item.size === size);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    cart = cart.filter(i => !(i.product.id === productId && i.size === size));
  }
  
  saveCartToStorage();
  updateCartUI();
}

function removeFromCart(productId, size) {
  cart = cart.filter(item => !(item.product.id === productId && item.size === size));
  saveCartToStorage();
  updateCartUI();
}

function calculateSubtotal() {
  return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
}

// Refresh the cart UI and header notifications
function updateCartUI() {
  const badge = document.getElementById("cartBadgeCount");
  const headerCount = document.getElementById("cartCountHeader");
  const emptyState = document.getElementById("cartEmptyState");
  const itemsContainer = document.getElementById("cartItemsContainer");
  const subtotalEl = document.getElementById("cartSubtotal");
  const footerEl = document.getElementById("cartDrawerFooter");

  // Sum total items
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = totalItemsCount;
  headerCount.textContent = totalItemsCount;

  if (cart.length === 0) {
    emptyState.style.display = "flex";
    itemsContainer.style.display = "none";
    footerEl.style.display = "none";
  } else {
    emptyState.style.display = "none";
    itemsContainer.style.display = "flex";
    footerEl.style.display = "flex";

    itemsContainer.innerHTML = "";
    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-img">
          <img src="${item.product.image}" alt="${item.product.name}">
        </div>
        <div class="cart-item-info">
          <span class="cart-item-name">${item.product.name}</span>
          <span class="cart-item-meta">Size: ${item.size} • ${item.product.category}</span>
          <span class="cart-item-price">₹${(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
          <div class="cart-qty-selector">
            <button class="qty-btn" onclick="updateCartQuantity('${item.product.id}', '${item.size}', -1)"><i class="fa-solid fa-minus"></i></button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn" onclick="updateCartQuantity('${item.product.id}', '${item.size}', 1)"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart('${item.product.id}', '${item.size}')">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      `;
      itemsContainer.appendChild(row);
    });

    // Subtotals
    const subtotal = calculateSubtotal();
    subtotalEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;

    // Free Shipping Progress
    const shippingThreshold = 2999.00;
    const progressFill = document.getElementById("shippingProgressFill");
    const progressText = document.getElementById("shippingMeterText");
    const shippingCostEl = document.getElementById("cartShipping");

    if (subtotal >= shippingThreshold) {
      progressFill.style.width = "100%";
      progressText.innerHTML = "🎉 Your order qualifies for <strong>Free Shipping!</strong>";
      shippingCostEl.textContent = "FREE";
    } else {
      const remaining = shippingThreshold - subtotal;
      const pct = (subtotal / shippingThreshold) * 100;
      progressFill.style.width = `${pct}%`;
      progressText.innerHTML = `Spend <strong>₹${remaining.toLocaleString('en-IN')}</strong> more for Free Shipping`;
      shippingCostEl.textContent = "₹150";
    }
  }
}

// Open / Close Drawer
function toggleCartDrawer(open) {
  const drawer = document.getElementById("cartDrawerWrapper");
  if (!drawer) return;
  if (open) {
    drawer.classList.add("active");
    document.body.style.overflow = "hidden"; // Lock page scroll
  } else {
    drawer.classList.remove("active");
    document.body.style.overflow = "auto";
  }
}

// 6. POPUPS & INTERACTIVE DIALOGS

// Sizing Assistant Quiz logic
function showSizeModal(show) {
  const modal = document.getElementById("sizeGuideModal");
  if (!modal) return;
  if (show) {
    modal.classList.add("active");
    resetSizeQuiz();
  } else {
    modal.classList.remove("active");
  }
}

function resetSizeQuiz() {
  document.querySelectorAll(".size-quiz-step").forEach(step => {
    step.classList.remove("active");
  });
  document.getElementById("quizStep1").classList.add("active");
  quizAnswers = { height: "", drape: "", standardSize: "" };
}

function handleQuizSelection(stepIndex, val) {
  if (stepIndex === 1) {
    quizAnswers.height = val;
    document.getElementById("quizStep1").classList.remove("active");
    document.getElementById("quizStep2").classList.add("active");
  } else if (stepIndex === 2) {
    quizAnswers.drape = val;
    document.getElementById("quizStep2").classList.remove("active");
    document.getElementById("quizStep3").classList.add("active");
  } else if (stepIndex === 3) {
    quizAnswers.standardSize = val;
    computeQuizResult();
  }
}

function computeQuizResult() {
  // Simple algorithm to recommend size based on input
  let baseSize = quizAnswers.standardSize; // e.g. "36"
  let recommendation = baseSize;
  let explanation = "";

  const sizesArr = ["32", "34", "36", "38", "40", "42"];
  let index = sizesArr.indexOf(baseSize);

  if (quizAnswers.drape === "oversized") {
    // Recommend one size up if not already XL
    if (index < sizesArr.length - 1) {
      recommendation = sizesArr[index + 1];
      explanation = `Since you prefer a street-style oversized drape, we recommend sizing up to **${recommendation}** for extra volume.`;
    } else {
      explanation = `Sutra's sizing is naturally relaxed; size **XL** will give you that breezy, dramatic drape.`;
    }
  } else if (quizAnswers.drape === "tailored") {
    // Tailored fits might want to size down if they are petite
    if (quizAnswers.height === "petite" && index > 0) {
      recommendation = sizesArr[index - 1];
      explanation = `For a closer, tailored structure on a petite height frame, we recommend sizing down to **${recommendation}**.`;
    } else {
      explanation = `We recommend your standard size **${recommendation}** for a neat, classic look.`;
    }
  } else {
    // Relaxed standard fit
    explanation = `Your standard size **${recommendation}** is perfect for our airy, comfortable signature ethnic drape.`;
  }

  document.getElementById("recommendedSizeBadge").textContent = recommendation;
  document.getElementById("recommendedSizeDesc").innerHTML = explanation;
  
  // Transition to results step
  document.getElementById("quizStep3").classList.remove("active");
  document.getElementById("quizResultStep").classList.add("active");
  
  // Save recommended size locally
  localStorage.setItem("sutra_saved_size", recommendation);
}

// 7. EVENT LISTENERS SETUP
function setupEventListeners() {
  // Navigation filters in Catalog
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      filterBtns.forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      renderCatalog(e.target.dataset.filter);
    });
  });

  // Header Actions
  document.getElementById("cartBtn").addEventListener("click", () => toggleCartDrawer(true));
  document.getElementById("cartCloseBtn").addEventListener("click", () => toggleCartDrawer(false));
  document.getElementById("cartDrawerBackdrop").addEventListener("click", () => toggleCartDrawer(false));
  document.getElementById("shopNowCartBtn").addEventListener("click", () => toggleCartDrawer(false));

  // Sizing Assistant Buttons
  const openSizeBtn = document.getElementById("sizeGuideBtn");
  const footerSizeBtn = document.getElementById("footerSizeBtn");
  const closeSizeBtn = document.getElementById("sizeModalClose");
  const sizeBackdrop = document.getElementById("sizeGuideBackdrop");

  if (openSizeBtn) openSizeBtn.addEventListener("click", () => showSizeModal(true));
  if (footerSizeBtn) footerSizeBtn.addEventListener("click", (e) => { e.preventDefault(); showSizeModal(true); });
  if (closeSizeBtn) closeSizeBtn.addEventListener("click", () => showSizeModal(false));
  if (sizeBackdrop) sizeBackdrop.addEventListener("click", () => showSizeModal(false));

  // Sizing quiz options
  document.querySelectorAll("#quizStep1 .quiz-option-btn").forEach(btn => {
    btn.addEventListener("click", () => handleQuizSelection(1, btn.dataset.value));
  });
  document.querySelectorAll("#quizStep2 .quiz-option-btn").forEach(btn => {
    btn.addEventListener("click", () => handleQuizSelection(2, btn.dataset.value));
  });
  document.querySelectorAll("#quizStep3 .quiz-option-btn").forEach(btn => {
    btn.addEventListener("click", () => handleQuizSelection(3, btn.dataset.value));
  });

  // Apply recommended size
  const applySizeBtn = document.getElementById("applySizeBtn");
  if (applySizeBtn) {
    applySizeBtn.addEventListener("click", () => {
      const rec = document.getElementById("recommendedSizeBadge").textContent;
      // Propagate size selection to all catalog products
      products.forEach(p => {
        if (p.sizes.includes(rec)) {
          selectedSizes[p.id] = rec;
        }
      });
      // Set Mix & Match selector dropdown size defaults
      const bundleTopSel = document.getElementById("bundleTopSize");
      const bundleBottomSel = document.getElementById("bundleBottomSize");
      if (bundleTopSel && bundleTopSel.querySelector(`option[value="${rec}"]`)) bundleTopSel.value = rec;
      if (bundleBottomSel && bundleBottomSel.querySelector(`option[value="${rec}"]`)) bundleBottomSel.value = rec;

      showSizeModal(false);
      renderCatalog(document.querySelector(".filter-btn.active").dataset.filter);
    });
  }

  // Mix & Match Bundle Addition
  const addBundleBtn = document.getElementById("addBundleToCartBtn");
  if (addBundleBtn) {
    addBundleBtn.addEventListener("click", () => {
      const topSize = document.getElementById("bundleTopSize").value;
      const bottomSize = document.getElementById("bundleBottomSize").value;
      
      // Add Top to cart
      addToCart(activeTop, topSize, 1);
      
      // Add Bottom ONLY if it's not a closet item (price > 0)
      if (activeBottom.price > 0) {
        setTimeout(() => {
          addToCart(activeBottom, bottomSize, 1);
        }, 200);
      }
    });
  }

  // Checkout Dialog triggers
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutModal = document.getElementById("checkoutModal");
  const checkoutCloseBtn = document.getElementById("successCloseBtn");

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const subtotal = calculateSubtotal();
      const shipping = subtotal >= 2999 ? 0 : 150;
      const total = subtotal + shipping;
      
      document.getElementById("checkoutTotalVal").textContent = `₹${total.toLocaleString('en-IN')}`;
      document.getElementById("checkoutOrderRef").textContent = `#SUT-${Math.floor(10000 + Math.random() * 90000)}-2026`;
      
      // Show confirmation popup
      toggleCartDrawer(false);
      checkoutModal.classList.add("active");
      
      // Clear cart
      cart = [];
      saveCartToStorage();
      updateCartUI();
    });
  }

  if (checkoutCloseBtn) {
    checkoutCloseBtn.addEventListener("click", () => {
      checkoutModal.classList.remove("active");
    });
  }

  // Mobile navigation drawer toggle
  const mobileToggle = document.getElementById("mobileNavToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileClose = document.getElementById("mobileMenuClose");

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => mobileMenu.classList.add("active"));
  }
  if (mobileClose && mobileMenu) {
    mobileClose.addEventListener("click", () => mobileMenu.classList.remove("active"));
  }
  document.querySelectorAll(".mobile-link").forEach(link => {
    link.addEventListener("click", () => {
      if (mobileMenu) mobileMenu.classList.remove("active");
    });
  });

  // Search Button functionality
  const searchBtn = document.getElementById("searchBtn");
  const searchOverlay = document.getElementById("searchOverlay");
  const searchClose = document.getElementById("searchCloseBtn");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");

  if (searchBtn && searchOverlay) {
    searchBtn.addEventListener("click", () => {
      searchOverlay.classList.add("active");
      setTimeout(() => searchInput.focus(), 200);
    });
  }
  if (searchClose && searchOverlay) {
    searchClose.addEventListener("click", () => {
      searchOverlay.classList.remove("active");
      searchInput.value = "";
      searchResults.innerHTML = "";
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase().trim();
      searchResults.innerHTML = "";
      if (query.length < 2) return;

      const matches = products.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );

      if (matches.length === 0) {
        searchResults.innerHTML = `<div class="empty-text">No matches found for "${query}"</div>`;
      } else {
        matches.forEach(product => {
          const item = document.createElement("div");
          item.className = "search-result-item";
          item.innerHTML = `
            <div class="search-result-img"><img src="${product.image}" alt="${product.name}"></div>
            <div class="search-result-info">
              <span class="search-result-name">${product.name}</span>
              <span class="search-result-cat">${product.category}</span>
            </div>
            <div class="search-result-price">₹${product.price.toLocaleString('en-IN')}</div>
          `;
          item.addEventListener("click", () => {
            // Focus and scroll to product in grid
            searchOverlay.classList.remove("active");
            searchInput.value = "";
            searchResults.innerHTML = "";
            
            // Navigate to catalog
            const catFilter = product.type;
            const filterBtn = document.querySelector(`.filter-btn[data-filter="${catFilter}"]`);
            if (filterBtn) filterBtn.click();
            
            setTimeout(() => {
              const elements = document.getElementsByClassName("product-card");
              for (let el of elements) {
                if (el.innerHTML.includes(product.name)) {
                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                  el.style.borderColor = "var(--accent-terracotta)";
                  setTimeout(() => el.style.borderColor = "var(--border-color)", 2000);
                  break;
                }
              }
            }, 300);
          });
          searchResults.appendChild(item);
        });
      }
    });
  }

  // Newsletter Form submission
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterSuccess = document.getElementById("newsletterSuccess");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      newsletterForm.style.display = "none";
      newsletterSuccess.style.display = "block";
    });
  }

  // Lookbook Shop-The-Look handler
  document.querySelectorAll(".lookbook-shop-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const topId = btn.dataset.top;
      const bottomId = btn.dataset.bottom;

      const topProd = products.find(p => p.id === topId);
      const bottomProd = products.find(p => p.id === bottomId);

      if (topProd) activeTop = topProd;
      if (bottomProd) activeBottom = bottomProd;

      renderMixMatchSelectors();
      updateMixMatchVisualizer();

      // Smooth scroll down to the visualizer section
      const targetSec = document.getElementById("mix-match");
      if (targetSec) {
        targetSec.scrollIntoView({ behavior: "smooth", block: "center" });
        // Flash canvas border to highlight
        const canvas = document.querySelector(".visualizer-canvas");
        if (canvas) {
          canvas.style.borderColor = "var(--accent-terracotta)";
          setTimeout(() => {
            canvas.style.borderColor = "var(--text-primary)";
          }, 1500);
        }
      }
    });
  });

  // Drag-scroll for lookbook track
  const track = document.querySelector(".lookbook-track");
  let isDown = false;
  let startX;
  let scrollLeft;

  if (track) {
    track.addEventListener("mousedown", (e) => {
      isDown = true;
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });
    track.addEventListener("mouseleave", () => {
      isDown = false;
    });
    track.addEventListener("mouseup", () => {
      isDown = false;
    });
    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.5; // Scroll speed multiplier
      track.scrollLeft = scrollLeft - walk;
    });
  }

  // Streetwear / Closet visualizer mode toggles
  const modeEthnicBtn = document.getElementById("modeEthnicBtn");
  const modeStreetBtn = document.getElementById("modeStreetBtn");

  if (modeEthnicBtn && modeStreetBtn) {
    modeEthnicBtn.addEventListener("click", () => {
      modeEthnicBtn.classList.add("active");
      modeStreetBtn.classList.remove("active");
      visualizerMode = "ethnic";
      activeBottom = products.find(p => p.type === "bottom");
      
      // Hide Matchmaker wizard trigger & stylist tips
      const wizardTrigger = document.getElementById("closetWizardTriggerBox");
      if (wizardTrigger) wizardTrigger.style.display = "none";
      const tipsBox = document.getElementById("matchmakerTipsBox");
      if (tipsBox) tipsBox.style.display = "none";
      
      // Reset recommendations highlighting
      recommendedTopsList = [];

      renderMixMatchSelectors();
      updateMixMatchVisualizer();
    });

    modeStreetBtn.addEventListener("click", () => {
      modeStreetBtn.classList.add("active");
      modeEthnicBtn.classList.remove("active");
      visualizerMode = "streetwear";
      activeBottom = customDenimBottom || streetwearBottoms[0];
      
      // Show Matchmaker wizard trigger
      const wizardTrigger = document.getElementById("closetWizardTriggerBox");
      if (wizardTrigger) wizardTrigger.style.display = "block";
      
      // Show stylist tips box if custom denim is active
      const tipsBox = document.getElementById("matchmakerTipsBox");
      if (tipsBox && customDenimBottom) tipsBox.style.display = "block";

      renderMixMatchSelectors();
      updateMixMatchVisualizer();
    });
  }

  // Denim Matchmaker Wizard Modal
  const openMatchmakerBtn = document.getElementById("openMatchmakerBtn");
  const matchmakerModal = document.getElementById("denimMatchmakerModal");
  const closeMatchmakerBtn = document.getElementById("matchmakerModalClose");
  const matchmakerBackdrop = document.getElementById("matchmakerBackdrop");
  
  if (openMatchmakerBtn && matchmakerModal) {
    openMatchmakerBtn.addEventListener("click", () => {
      matchmakerModal.classList.add("active");
      resetMatchmakerWizard();
    });
  }
  
  if (closeMatchmakerBtn) {
    closeMatchmakerBtn.addEventListener("click", () => {
      matchmakerModal.classList.remove("active");
    });
  }
  
  if (matchmakerBackdrop) {
    matchmakerBackdrop.addEventListener("click", () => {
      matchmakerModal.classList.remove("active");
    });
  }
  
  // Step 1: Fit selection
  const fitBtns = document.querySelectorAll(".fit-select-btn");
  fitBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      fitBtns.forEach(b => b.style.borderColor = "var(--border-color)");
      btn.style.borderColor = "var(--accent-terracotta)";
      matchmakerAnswers.fit = btn.dataset.fit;
      
      // Transition to Step 2
      document.getElementById("matchmakerStep1").style.display = "none";
      document.getElementById("matchmakerStep2").style.display = "block";
    });
  });
  
  // Back from Step 2 to Step 1
  const prevBtn = document.getElementById("matchmakerPrevBtn");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      document.getElementById("matchmakerStep2").style.display = "none";
      document.getElementById("matchmakerStep1").style.display = "block";
    });
  }
  
  // Step 2: Wash selection
  const colorBtns = document.querySelectorAll(".color-select-btn");
  colorBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      colorBtns.forEach(b => b.style.borderColor = "var(--border-color)");
      btn.style.borderColor = "var(--accent-terracotta)";
      matchmakerAnswers.color = btn.dataset.color;
      
      // Transition to Step 3 (Summary)
      document.getElementById("matchmakerStep2").style.display = "none";
      document.getElementById("matchmakerResultStep").style.display = "block";
      
      // Update result descriptive text
      const fitLabel = getFitLabel(matchmakerAnswers.fit);
      const colorLabel = getColorLabel(matchmakerAnswers.color);
      document.getElementById("matchmakerResultDesc").innerHTML = `You have configured your jeans profile: <strong>${colorLabel} ${fitLabel}</strong>. Click below to generate your personalized styling tips and recommended SUTRA tops!`;
    });
  });
  
  // Step 3: Apply styling matches
  const applyMatchmakerBtn = document.getElementById("applyMatchmakerBtn");
  if (applyMatchmakerBtn) {
    applyMatchmakerBtn.addEventListener("click", () => {
      applyMatchmakerStyling();
      matchmakerModal.classList.remove("active");
    });
  }

  // Care Lab tabs selection
  const careTabs = document.querySelectorAll(".care-tab-btn");
  careTabs.forEach(tab => {
    tab.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      careTabs.forEach(t => t.classList.remove("active"));
      btn.classList.add("active");
      renderCareSteps(btn.dataset.challenge);
    });
  });
}

// 8. FABRIC CARE ASSISTANT DATABASE & RENDER
const careData = {
  wash: {
    title: "First Wash Routine",
    subtitle: "Setting natural organic dyes & preventing shrinkage",
    steps: [
      { num: "01", title: "Cold Water Soak", desc: "Soak the garment in cold water mixed with a tablespoon of rock salt for 10 minutes. This naturally locks hand-block dyes." },
      { num: "02", title: "Gentle Liquid Detergent", desc: "Use a mild, pH-neutral liquid detergent (like wool wash or baby shampoo). Avoid standard harsh powders." },
      { num: "03", title: "Do Not Wring", desc: "Squeeze water out gently. Wringing breaks raw cotton threads and causes permanent crease lines." },
      { num: "04", title: "Dry in Shade", desc: "Hang to dry in a shaded area. Direct Indian sunlight can bleach natural vegetal colorings." }
    ]
  },
  stain: {
    title: "Removing Tea/Oil Stains",
    subtitle: "Safely removing spills without bleaching natural cotton fibers",
    steps: [
      { num: "01", title: "Blot, Don't Rub", desc: "Blot the liquid immediately with a clean cotton towel. Rubbing pushes the stain deeper into the linen weave." },
      { num: "02", title: "Talcum Powder for Oil", desc: "If it is an oil/curry spill, sprinkle talcum powder or cornstarch immediately. Let it sit for 30 minutes to absorb the grease." },
      { num: "03", title: "Mild Vinegar Spot Wash", desc: "Dab a mix of white vinegar and water (1:1 ratio) gently on the stain. Let it rest, then rinse with cold water." },
      { num: "04", title: "Lemon Juice for Tea", desc: "Dab lemon juice on stubborn tea/coffee spots, place in soft sun for 10 minutes, then wash immediately." }
    ]
  },
  wrinkles: {
    title: "Smoothing Linen & Khadi Creases",
    subtitle: "Achieving the classic, soft organic drape with zero damage",
    steps: [
      { num: "01", title: "Iron While Damp", desc: "Linen irons best when slightly wet. Spritz water generously or iron immediately after spin drying." },
      { num: "02", title: "High Heat + Steam", desc: "Use the cotton/linen setting on your iron. High steam helps relax tight natural linen fibers instantly." },
      { num: "03", title: "Iron on Reverse", desc: "Always iron block-printed kurtis inside out to avoid fading the print pattern over time." },
      { num: "04", title: "Embrace the Slubs", desc: "Small wrinkles are part of pure linen's charm. They define the raw, Gen-Z streetwear aesthetic!" }
    ]
  },
  silk: {
    title: "Storing Silk & Organza",
    subtitle: "Preserving delicate fabrics and preventing fiber damage",
    steps: [
      { num: "01", title: "Padded Hangers", desc: "Hang silk kurtas on cotton-padded or wooden hangers. Wire hangers can stretch the shoulders permanently." },
      { num: "02", title: "Muslin Wraps", desc: "Wrap heavy embroidered organza overlays in soft white muslin cotton cloth to let them breathe and prevent dampness." },
      { num: "03", title: "Natural Repellents", desc: "Place dried neem leaves or cloves in your wardrobe instead of naphthalene balls to repel silverfish without leaving chemicals." },
      { num: "04", title: "Refold Regularly", desc: "Avoid keeping silks folded in the same crease for months. Refold them every 3 months to avoid thread tearing." }
    ]
  }
};

function renderCareSteps(challenge = "wash") {
  const display = document.getElementById("careStepsDisplay");
  if (!display) return;
  const data = careData[challenge];

  let stepsHTML = "";
  data.steps.forEach(step => {
    stepsHTML += `
      <div class="care-step-row">
        <span class="care-step-num">${step.num}</span>
        <div class="care-step-body">
          <h4 class="care-step-title">${step.title}</h4>
          <p class="care-step-desc">${step.desc}</p>
        </div>
      </div>
    `;
  });

  display.innerHTML = `
    <div class="care-card-content">
      <h3 class="care-display-title">${data.title}</h3>
      <p class="care-display-subtitle">${data.subtitle}</p>
      <div class="care-steps-list">
        ${stepsHTML}
      </div>
    </div>
  `;
}

// 9. DENIM MATCHMAKER WIZARD HELPERS
function resetMatchmakerWizard() {
  document.getElementById("matchmakerStep1").style.display = "block";
  document.getElementById("matchmakerStep2").style.display = "none";
  document.getElementById("matchmakerResultStep").style.display = "none";
  
  document.querySelectorAll(".fit-select-btn").forEach(b => b.style.borderColor = "var(--border-color)");
  document.querySelectorAll(".color-select-btn").forEach(b => b.style.borderColor = "var(--border-color)");
  matchmakerAnswers = { fit: "", color: "" };
}

function getFitLabel(fit) {
  const labels = {
    "bell-bottoms": "Bell Bottoms",
    "wide-leg": "Wide Leg",
    "straight-fit": "Straight Fit",
    "skinny": "Skinny Jeans"
  };
  return labels[fit] || fit;
}

function getColorLabel(color) {
  const labels = {
    "light-blue": "Light Blue",
    "dark-indigo": "Dark Indigo",
    "black": "Charcoal Black",
    "white": "Summer White"
  };
  return labels[color] || color;
}

function applyMatchmakerStyling() {
  const fit = matchmakerAnswers.fit;
  const color = matchmakerAnswers.color;
  if (!fit || !color) return;

  const fitLabel = getFitLabel(fit);
  const colorLabel = getColorLabel(color);

  // Styling rules analysis
  const fitRule = stylingRules.fits[fit];
  const colorRule = stylingRules.washes[color];

  recommendedTopsList = fitRule.recommended;

  // Generate dynamic bottom item
  let denimImg = "assets/my_indigo_denim.png";
  if (fit === "bell-bottoms") denimImg = "assets/denim_bell_bottoms.png";
  else if (fit === "wide-leg") denimImg = "assets/denim_wide_leg.png";
  else if (fit === "straight-fit") denimImg = "assets/denim_straight_fit.png";
  else if (fit === "skinny") denimImg = "assets/denim_skinny.png";

  customDenimBottom = {
    id: "custom-denim",
    name: `My ${colorLabel} ${fit.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}`,
    category: "Streetwear",
    price: 0,
    type: "bottom",
    image: denimImg,
    description: `Stylist matched look for your ${fitLabel}.`,
    sizes: ["34", "36", "38", "40", "42"]
  };

  activeBottom = customDenimBottom;

  // Update styling tip box text
  const tipsBox = document.getElementById("matchmakerTipsBox");
  const tipText = document.getElementById("matchmakerTipText");
  if (tipsBox && tipText) {
    tipsBox.style.display = "block";
    tipText.innerHTML = `<strong>Fit Stylist Tip:</strong> ${fitRule.tip}<br><br><strong>Color Palette Tip:</strong> Dark indigo & black jeans pair well with rich earth tones (like Clay). Light blue & white jeans contrast beautifully with fresh shades (like Sage).`;
  }

  // Refresh Mix & Match Visualizer
  renderMixMatchSelectors();
  updateMixMatchVisualizer();
}
