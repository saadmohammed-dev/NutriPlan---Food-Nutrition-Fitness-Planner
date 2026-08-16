// !======================= 1. Global Variables  =======================
var searchFiltersSection = document.getElementById("search-filters-section");
var mealCategoriesSection = document.getElementById("meal-categories-section");
var allRecipesSection = document.getElementById("all-recipes-section");
var mealDetails = document.getElementById("meal-details");
var productsSection = document.getElementById("products-section");
var foodlogSection = document.getElementById("foodlog-section");
var categoriesGrid = document.getElementById("categories-grid");
var areaFilters = document.getElementById("area-filters");
var recipesGrid = document.getElementById("recipes-grid");
var recipesCount = document.getElementById("recipes-count");
var searchInput = document.getElementById("search-input");
var gridViewBtn = document.getElementById("grid-view-btn");
var listViewBtn = document.getElementById("list-view-btn");

// Global Data Arrays & View State
var allMeals = [];
var allCategories = [];
var allAreas = [];
var currentViewMode = "grid";

var categoryMeta = {
  Beef: "fa-drumstick-bite",
  Chicken: "fa-drumstick-bite",
  Dessert: "fa-cake-candles",
  Lamb: "fa-drumstick-bite",
  Miscellaneous: "fa-bowl-rice",
  Pasta: "fa-bowl-food",
  Pork: "fa-bacon",
  Seafood: "fa-fish",
  Side: "fa-bowl-rice",
  Starter: "fa-utensils",
  Vegan: "fa-leaf",
  Vegetarian: "fa-seedling",
  Breakfast: "fa-mug-hot",
  Goat: "fa-cheese"
};

// !======================= 2. Navigation & Sidebar =======================
// ================= SPA Page Navigation =================
function navigateTo(pageName) {
  // Hide all sections
  searchFiltersSection.classList.add("hidden");
  mealCategoriesSection.classList.add("hidden");
  allRecipesSection.classList.add("hidden");
  mealDetails.classList.add("hidden");
  productsSection.classList.add("hidden");
  foodlogSection.classList.add("hidden");

  // Get navigation links
  var navMeals = document.getElementById("nav-meals");
  var navScanner = document.getElementById("nav-scanner");
  var navFoodlog = document.getElementById("nav-foodlog");

  // Reset active classes
  if (navMeals) navMeals.classList.remove("active");
  if (navScanner) navScanner.classList.remove("active");
  if (navFoodlog) navFoodlog.classList.remove("active");

  // Show only relevant sections
  var h1Title = document.querySelector("#header h1");
  var pSub = document.querySelector("#header p");

  if (pageName === "meals") {
    searchFiltersSection.classList.remove("hidden");
    mealCategoriesSection.classList.remove("hidden");
    allRecipesSection.classList.remove("hidden");
    if (h1Title) h1Title.textContent = "Meals & Recipes";
    if (pSub) pSub.textContent = "Discover delicious and nutritious recipes tailored for you";
    if (navMeals) navMeals.classList.add("active");
    location.hash = "home";
  } else if (pageName === "details") {
    mealDetails.classList.remove("hidden");
    if (h1Title) h1Title.textContent = "Recipe Details";
    if (pSub) pSub.textContent = "View full recipe information and nutrition facts";
    if (navMeals) navMeals.classList.add("active");
  } else if (pageName === "scanner") {
    productsSection.classList.remove("hidden");
    if (h1Title) h1Title.textContent = "Product Scanner";
    if (pSub) pSub.textContent = "Search packaged foods by name or barcode";
    if (navScanner) navScanner.classList.add("active");
    location.hash = "product";
  } else if (pageName === "foodlog") {
    foodlogSection.classList.remove("hidden");
    if (h1Title) h1Title.textContent = "Food Log";
    if (pSub) pSub.textContent = "Track and monitor your daily nutrition intake";
    if (navFoodlog) navFoodlog.classList.add("active");
    location.hash = "foodlog";
    renderFoodLog();
  }
}

// Bind Navigation Clicks
var navMealsBtn = document.getElementById("nav-meals");
var navScannerBtn = document.getElementById("nav-scanner");
var navFoodlogBtn = document.getElementById("nav-foodlog");

if (navMealsBtn) {
  navMealsBtn.addEventListener("click", function (e) {
    e.preventDefault();
    navigateTo("meals");
  });
}
if (navScannerBtn) {
  navScannerBtn.addEventListener("click", function (e) {
    e.preventDefault();
    navigateTo("scanner");
  });
}
if (navFoodlogBtn) {
  navFoodlogBtn.addEventListener("click", function (e) {
    e.preventDefault();
    navigateTo("foodlog");
  });
}

// Mobile Sidebar Drawer Toggle
function toggleSidebar() {
  var sidebarEl = document.getElementById("sidebar");
  var overlayEl = document.getElementById("sidebar-overlay");
  if (sidebarEl) sidebarEl.classList.toggle("active");
  if (overlayEl) overlayEl.classList.toggle("active");
}

var menuToggleBtn = document.getElementById("header-menu-btn");
var sidebarCloseBtn = document.getElementById("sidebar-close-btn");
var sidebarOverlayEl = document.getElementById("sidebar-overlay");

if (menuToggleBtn) menuToggleBtn.addEventListener("click", toggleSidebar);
if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", toggleSidebar);
if (sidebarOverlayEl) sidebarOverlayEl.addEventListener("click", toggleSidebar);

// !======================= 3. Meals Section =======================
// ================= Fetching Categories & Areas =================
async function getCategories() {
  try {
    var res = await fetch("https://nutriplan-api.vercel.app/api/meals/categories");
    var data = await res.json();
    allCategories = data.results || [];
    displayCategories();
  } catch (error) {
    console.log("Error loading categories:", error);
  }
}

function displayCategories() {
  var cartona = "";
  var limit = Math.min(allCategories.length, 12);
  for (var i = 0; i < limit; i++) {
    var cat = allCategories[i];
    var iconClass = categoryMeta[cat.name] || "fa-utensils";
    var catNameLower = cat.name.toLowerCase();

    cartona += `
      <div class="category-card rounded-xl p-3 border hover:shadow-md cursor-pointer transition-all group"
           data-category="${cat.name}"
           data-category-id="${catNameLower}">
        <div class="flex items-center gap-2.5">
          <div class="category-icon-wrapper text-white w-9 h-9 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
            <i class="fa-solid ${iconClass}"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-gray-900">${cat.name}</h3>
          </div>
        </div>
      </div>
    `;
  }
  categoriesGrid.innerHTML = cartona;

  // Add click filter
  var cards = categoriesGrid.querySelectorAll(".category-card");
  for (var j = 0; j < cards.length; j++) {
    cards[j].addEventListener("click", function () {
      var catName = this.getAttribute("data-category");

      // Reset area filter buttons
      var areaBtns = areaFilters.querySelectorAll(".area-btn");
      for (var k = 0; k < areaBtns.length; k++) {
        areaBtns[k].classList.remove("active");
      }

      // Clear search
      searchInput.value = "";

      getMeals(catName, "", "");
    });
  }
}

async function getAreas() {
  try {
    var res = await fetch("https://nutriplan-api.vercel.app/api/meals/areas");
    var data = await res.json();
    allAreas = data.results || [];
    displayAreas();
  } catch (error) {
    console.log("Error loading areas:", error);
  }
}

function displayAreas() {
  var cartona = `
    <button class="area-btn active px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all" data-area="">
      All Cuisines
    </button>
  `;
  var limit = Math.min(allAreas.length, 10);
  for (var i = 0; i < limit; i++) {
    var area = allAreas[i];
    cartona += `
      <button class="area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all" data-area="${area.name}">
        ${area.name}
      </button>
    `;
  }
  areaFilters.innerHTML = cartona;

  // Add click filter events to area buttons
  var btns = areaFilters.querySelectorAll(".area-btn");
  for (var j = 0; j < btns.length; j++) {
    btns[j].addEventListener("click", function () {
      var areaName = this.getAttribute("data-area");

      // Reset all area buttons active class
      var allBtns = areaFilters.querySelectorAll(".area-btn");
      for (var k = 0; k < allBtns.length; k++) {
        allBtns[k].classList.remove("active");
      }
      this.classList.add("active");

      // Clear search
      searchInput.value = "";

      getMeals("", areaName, "");
    });
  }
}

// ================= Fetching & Displaying Recipes =================
async function getMeals(category = "", area = "", query = "") {
  try {
    var url = "";
    //==> عرض الوجبات ف البيدج من ال api ولو فتحت الصفحه يبقي علي وجبات الفراخ
    if (query) {
      url = `https://nutriplan-api.vercel.app/api/meals/search?q=${query}&page=1&limit=20`;
    } else if (category) {
      url = `https://nutriplan-api.vercel.app/api/meals/filter?category=${category}&page=1&limit=20`;
    } else if (area) {
      url = `https://nutriplan-api.vercel.app/api/meals/filter?area=${area}&page=1&limit=20`;
    } else {
      url = `https://nutriplan-api.vercel.app/api/meals/search?q=chicken&page=1&limit=20`;
    }

    recipesGrid.innerHTML = `
      <div class="col-span-full flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    `;

    var res = await fetch(url);
    var data = await res.json();
    allMeals = data.results || [];
    displayMeals();
  } catch (error) {
    console.log("Error loading meals:", error);
    recipesGrid.innerHTML = `
      <div class="col-span-full text-center py-12 text-red-500">
          <i class="fa-solid fa-circle-exclamation text-4xl mb-2"></i>
          <p>Failed to load recipes. Please try again.</p>
      </div>
    `;
  }
}

function displayMeals() {
  if (allMeals.length === 0) {
    recipesCount.textContent = "No recipes found";
    recipesGrid.className = "grid grid-cols-1 gap-5";
    recipesGrid.innerHTML = `
      <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i class="fa-solid fa-magnifying-glass text-gray-400 text-2xl"></i>
          </div>
          <p class="text-gray-500 text-lg">No recipes found</p>
          <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
      </div>
    `;
    return;
  }

  recipesCount.textContent = "Showing " + allMeals.length + " recipes";

  var cartona = "";

  if (currentViewMode === "grid") {
    recipesGrid.className = "grid grid-cols-4 gap-5";

    for (var i = 0; i < allMeals.length; i++) {
      var meal = allMeals[i];
      var instructionSnippet = (meal.instructions && meal.instructions.length > 0) ? meal.instructions[0] : "Delicious recipe to try!";

      cartona += `
        <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group border border-gray-100" data-meal-id="${meal.id}">
          <div class="relative h-48 overflow-hidden bg-gray-50">
            <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
            <div class="absolute bottom-3 left-3 flex gap-2">
              ${meal.category ? `<span class="px-2 py-1 bg-gray-100 text-[10px] font-semibold rounded-full text-gray-800 flex items-center gap-1 shadow-sm"><i class="fa-solid fa-tag text-emerald-600"></i> ${meal.category}</span>` : ""}
              ${meal.area ? `<span class="px-2 py-1 bg-gray-100 text-[10px] font-semibold rounded-full text-gray-800 flex items-center gap-1 shadow-sm"><i class="fa-solid fa-globe text-blue-500"></i> ${meal.area}</span>` : ""}
            </div>
          </div>
          <div class="p-4 flex flex-col justify-between h-32">
            <div>
              <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
              <p class="text-xs text-gray-500 line-clamp-2 mb-2">${instructionSnippet}</p>
            </div>
            <div class="flex items-center justify-between text-xs pt-2">
              <span class="font-semibold text-gray-900 flex items-center gap-1">
                <i class="fa-solid fa-utensils text-emerald-600"></i> ${meal.category || "Meal"}
              </span>
              <span class="font-semibold text-gray-500 flex items-center gap-1">
                <i class="fa-solid fa-globe text-blue-500"></i> ${meal.area || "International"}
              </span>
            </div>
          </div>
        </div>
      `;
    }
  } else {
    recipesGrid.className = "grid grid-cols-2 gap-5";

    for (var i = 0; i < allMeals.length; i++) {
      var meal = allMeals[i];
      var instructionSnippet = (meal.instructions && meal.instructions.length > 0) ? meal.instructions.join(" ") : "Delicious recipe to try!";

      cartona += `
        <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex h-40 border border-gray-100" data-meal-id="${meal.id}">
          <div class="relative w-40 shrink-0 overflow-hidden bg-gray-50">
            <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
            <div class="absolute bottom-2 left-2 flex flex-col gap-1">
              ${meal.category ? `<span class="px-1.5 py-0.5 bg-gray-100 text-[8px] font-semibold rounded-full text-gray-800 flex items-center gap-0.5 self-start shadow-sm"><i class="fa-solid fa-tag text-emerald-600"></i> ${meal.category}</span>` : ""}
              ${meal.area ? `<span class="px-1.5 py-0.5 bg-gray-100 text-[8px] font-semibold rounded-full text-gray-800 flex items-center gap-0.5 self-start shadow-sm"><i class="fa-solid fa-globe text-blue-500"></i> ${meal.area}</span>` : ""}
            </div>
          </div>
          <div class="p-4 flex-1 flex flex-col justify-start gap-3 overflow-hidden">
            <div>
              <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
              <p class="text-xs text-gray-500 line-clamp-2">${instructionSnippet}</p>
            </div>
            <div class="flex items-center justify-between text-xs pt-2">
              <span class="font-semibold text-gray-900 flex items-center gap-1"><i class="fa-solid fa-utensils text-emerald-600"></i> ${meal.category || "Meal"}</span>
              <span class="font-semibold text-gray-500 flex items-center gap-1"><i class="fa-solid fa-globe text-blue-500"></i> ${meal.area || "International"}</span>
            </div>
          </div>
        </div>
      `;
    }
  }

  recipesGrid.innerHTML = cartona;
}

// Bind Recipe Grid Click Event delegation to open detail view
if (recipesGrid) {
  recipesGrid.addEventListener("click", function (e) {
    var card = e.target.closest(".recipe-card");
    if (card) {
      var mealId = card.getAttribute("data-meal-id");
      getMealDetails(mealId);
    }
  });
}

// Grid & List View Mode Selectors
if (gridViewBtn && listViewBtn) {
  gridViewBtn.addEventListener("click", function () {
    if (currentViewMode !== "grid") {
      currentViewMode = "grid";
      gridViewBtn.classList.add("active");
      listViewBtn.classList.remove("active");
      displayMeals();
    }
  });

  listViewBtn.addEventListener("click", function () {
    if (currentViewMode !== "list") {
      currentViewMode = "list";
      listViewBtn.classList.add("active");
      gridViewBtn.classList.remove("active");
      displayMeals();
    }
  });
}

// Search Function
function search() {
  var text = searchInput.value;
  var cartona = "";

  for (var i = 0; i < allMeals.length; i++) {
    if (allMeals[i].name.toLowerCase().includes(text.toLowerCase())) {
      var meal = allMeals[i];
      var instructionSnippet = (meal.instructions && meal.instructions.length > 0) ? meal.instructions[0] : "Delicious recipe to try!";

      if (currentViewMode === "grid") {
        cartona += `
          <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group border border-gray-100" data-meal-id="${meal.id}">
            <div class="relative h-48 overflow-hidden bg-gray-50">
              <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
              <div class="absolute bottom-3 left-3 flex gap-2">
                ${meal.category ? `<span class="px-2 py-1 bg-gray-100 text-[10px] font-semibold rounded-full text-gray-800 flex items-center gap-1 shadow-sm"><i class="fa-solid fa-tag text-emerald-600"></i> ${meal.category}</span>` : ""}
                ${meal.area ? `<span class="px-2 py-1 bg-gray-100 text-[10px] font-semibold rounded-full text-gray-800 flex items-center gap-1 shadow-sm"><i class="fa-solid fa-globe text-blue-500"></i> ${meal.area}</span>` : ""}
              </div>
            </div>
            <div class="p-4 flex flex-col justify-between h-32">
              <div>
                <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
                <p class="text-xs text-gray-500 line-clamp-2 mb-2">${instructionSnippet}</p>
              </div>
              <div class="flex items-center justify-between text-xs pt-2">
                <span class="font-semibold text-gray-900 flex items-center gap-1">
                  <i class="fa-solid fa-utensils text-emerald-600"></i> ${meal.category || "Meal"}
                </span>
                <span class="font-semibold text-gray-500 flex items-center gap-1">
                  <i class="fa-solid fa-globe text-blue-500"></i> ${meal.area || "International"}
                </span>
              </div>
            </div>
          </div>
        `;
      } else {
        var instructionSnippetList = (meal.instructions && meal.instructions.length > 0) ? meal.instructions.join(" ") : "Delicious recipe to try!";
        cartona += `
          <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex h-40 border border-gray-100" data-meal-id="${meal.id}">
            <div class="relative w-40 shrink-0 overflow-hidden bg-gray-50">
              <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
              <div class="absolute bottom-2 left-2 flex flex-col gap-1">
                ${meal.category ? `<span class="px-1.5 py-0.5 bg-gray-100 text-[8px] font-semibold rounded-full text-gray-800 flex items-center gap-0.5 self-start shadow-sm"><i class="fa-solid fa-tag text-emerald-600"></i> ${meal.category}</span>` : ""}
                ${meal.area ? `<span class="px-1.5 py-0.5 bg-gray-100 text-[8px] font-semibold rounded-full text-gray-800 flex items-center gap-0.5 self-start shadow-sm"><i class="fa-solid fa-globe text-blue-500"></i> ${meal.area}</span>` : ""}
              </div>
            </div>
            <div class="p-4 flex-1 flex flex-col justify-start gap-3 overflow-hidden">
              <div>
                <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
                <p class="text-xs text-gray-500 line-clamp-2">${instructionSnippetList}</p>
              </div>
              <div class="flex items-center justify-between text-xs pt-2">
                <span class="font-semibold text-gray-900 flex items-center gap-1"><i class="fa-solid fa-utensils text-emerald-600"></i> ${meal.category || "Meal"}</span>
                <span class="font-semibold text-gray-500 flex items-center gap-1"><i class="fa-solid fa-globe text-blue-500"></i> ${meal.area || "International"}</span>
              </div>
            </div>
          </div>
        `;
      }
    }
  }

  recipesGrid.innerHTML = cartona;
}

// Search Input Listener
if (searchInput) {
  searchInput.addEventListener("input", function () {
    var areaBtns = areaFilters.querySelectorAll(".area-btn");
    for (var i = 0; i < areaBtns.length; i++) {
      if (i === 0) {
        areaBtns[i].classList.add("active");
      } else {
        areaBtns[i].classList.remove("active");
      }
    }
    search();
  });
}

// ================= Meal Details =================
async function getMealDetails(id) {
  try {
    navigateTo("details");

    mealDetails.innerHTML = `
      <div class="max-w-7xl mx-auto flex items-center justify-center py-24">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    `;

    var res = await fetch(`https://nutriplan-api.vercel.app/api/meals/${id}`);
    var data = await res.json();
    var meal = data.result;

    if (!meal) throw new Error("Meal not found");

    renderMealDetails(meal);
    analyzeNutrition(meal);

  } catch (error) {
    console.log("Error loading meal details:", error);
    mealDetails.innerHTML = `
      <div class="max-w-7xl mx-auto text-center py-24 text-red-500">
        <button id="back-to-meals-btn-error" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
          <i class="fa-solid fa-arrow-left"></i>
          <span>Back to Recipes</span>
        </button>
        <i class="fa-solid fa-circle-exclamation text-4xl mb-2"></i>
        <p>Failed to load recipe details. Please try again.</p>
      </div>
    `;
    var errBackBtn = document.getElementById("back-to-meals-btn-error");
    if (errBackBtn) {
      errBackBtn.addEventListener("click", function () {
        navigateTo("meals");
      });
    }
  }
}

function renderMealDetails(meal) {
  // Render Ingredients
  var ingredientsHtml = "";
  for (var i = 0; i < meal.ingredients.length; i++) {
    var ing = meal.ingredients[i];
    ingredientsHtml += `
      <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
        <input type="checkbox" id="ing-${i}" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
        <label for="ing-${i}" class="text-gray-700 cursor-pointer select-none">
          <span class="font-medium text-gray-900">${ing.measure}</span> ${ing.ingredient}
        </label>
      </div>
    `;
  }

  // Render Instructions
  var instructionsHtml = "";
  for (var i = 0; i < meal.instructions.length; i++) {
    var step = meal.instructions[i];
    instructionsHtml += `
      <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
        <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
          ${i + 1}
        </div>
        <p class="text-gray-700 leading-relaxed pt-2">
          ${step}
        </p>
      </div>
    `;
  }

  // Render Video
//==> video el youtube
  var videoHtml = "";
  if (meal.youtube) {
    var videoId = meal.youtube.split("v=")[1];
    if (videoId) {
      videoId = videoId.split("&")[0];
      var embedUrl = "https://www.youtube.com/embed/" + videoId;
      videoHtml = `
        <div class="bg-white rounded-2xl shadow-lg p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i class="fa-brands fa-youtube text-red-500"></i>
            Video Tutorial
          </h2>
          <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:12px;">
            <iframe
              src="${embedUrl}"
              style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen>
            </iframe>
          </div>
        </div>
      `;
    }
  }


  // Tags
  var tagsHtml = "";
  if (meal.category) {
    tagsHtml += `<span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category}</span>`;
  }
  if (meal.area) {
    tagsHtml += `<span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area}</span>`;
  }
  if (meal.tags && meal.tags.length > 0) {
    for (var i = 0; i < meal.tags.length; i++) {
      var tag = meal.tags[i];
      tagsHtml += `<span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">${tag}</span>`;
    }
  }

  mealDetails.innerHTML = `
    <div class="max-w-7xl mx-auto">
      <!-- Back Button -->
      <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
        <i class="fa-solid fa-arrow-left"></i>
        <span>Back to Recipes</span>
      </button>

      <!-- Hero Section -->
      <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div class="relative h-80 md:h-96">
          <img src="${meal.thumbnail}" alt="${meal.name}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div class="absolute bottom-0 left-0 right-0 p-8">
            <div class="flex items-center gap-3 mb-3">
              ${tagsHtml}
            </div>
            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
              ${meal.name}
            </h1>
            <div class="flex items-center gap-6 text-white/90">
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-clock"></i>
                <span>30 min</span>
              </span>
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-utensils"></i>
                <span id="hero-servings">Calculating servings...</span>
              </span>
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-fire"></i>
                <span id="hero-calories">Calculating calories...</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap gap-3 mb-8">
        <button id="log-meal-btn" class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all cursor-not-allowed opacity-50" disabled>
          <i class="fa-solid fa-clipboard-list"></i>
          <span id="log-meal-btn-text">Calculating Nutrition...</span>
        </button>
      </div>

      <!-- Main Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Left Column - Ingredients & Instructions -->
        <div class="lg:col-span-2 space-y-8">
          <!-- Ingredients -->
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-list-check text-emerald-600"></i>
              Ingredients
              <span class="text-sm font-normal text-gray-500 ml-auto">${meal.ingredients.length} items</span>
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${ingredientsHtml}
            </div>
          </div>

          <!-- Instructions -->
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
              Instructions
            </h2>
            <div class="space-y-4">
              ${instructionsHtml}
            </div>
          </div>

          <!-- Video Section -->
          ${videoHtml}
        </div>

        <!-- Right Column - Nutrition -->
        <div class="space-y-6">
          <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-chart-pie text-emerald-600"></i>
              Nutrition Facts
            </h2>
            <div id="nutrition-facts-container">
              <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind Back Button
  var backBtn = document.getElementById("back-to-meals-btn");
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      navigateTo("meals");
    });
  }
}

async function analyzeNutrition(meal) {
  // Format the ingredients array for the POST API body
  var ingredientsArray = [];
  for (var i = 0; i < meal.ingredients.length; i++) {
    ingredientsArray.push(meal.ingredients[i].measure + " " + meal.ingredients[i].ingredient);
  }

  try {
    var res = await fetch("https://nutriplan-api.vercel.app/api/nutrition/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "xRGnhxcXrKuX8hJpeeQE5Rac9b7dyQDpaMs5fWFL"
      },
      body: JSON.stringify({
        recipeName: meal.name,
        ingredients: ingredientsArray
      })
    });

    if (!res.ok) throw new Error("API analysis failed");

    var data = await res.json();
    displayNutrition(data.data, meal);

  } catch (error) {
    console.log("Nutrition analysis failed:", error);
    var container = document.getElementById("nutrition-facts-container");
    if (container) {
      container.innerHTML = `
        <div class="text-center py-6 text-red-500">
          <i class="fa-solid fa-circle-exclamation text-3xl mb-2"></i>
          <p class="text-sm font-semibold">Failed to load nutrition data.</p>
        </div>
      `;
    }
  }
}

// ================= Nutrition Display =================
function displayNutrition(nutrition, meal) {
  var servings = nutrition.servings || 4;
  var p = nutrition.perServing;
  var t = nutrition.totals;

  // Update hero details
  var heroServings = document.getElementById("hero-servings");
  var heroCalories = document.getElementById("hero-calories");
  if (heroServings) heroServings.textContent = servings + " servings";
  if (heroCalories) heroCalories.textContent = Math.round(p.calories) + " cal/serving";

  // Update Log Meal Button
  var logBtn = document.getElementById("log-meal-btn");
  var logBtnText = document.getElementById("log-meal-btn-text");
  if (logBtn && logBtnText) {
    logBtn.classList.remove("opacity-50", "cursor-not-allowed");
    logBtn.disabled = false;
    logBtnText.textContent = "Log This Meal";

    logBtn.addEventListener("click", function () {
      openLogModal(meal, p);
    });
  }

  // Calculate percentages based
  //==> search
  var protPct = Math.min(100, Math.round((p.protein / 50) * 100)) || 0;
  var carbPct = Math.min(100, Math.round((p.carbs / 250) * 100)) || 0;
  var fatPct = Math.min(100, Math.round((p.fat / 65) * 100)) || 0;
  var fibPct = Math.min(100, Math.round((p.fiber / 25) * 100)) || 0;
  var sugPct = Math.min(100, Math.round((p.sugar / 50) * 100)) || 0;

  var factsContainer = document.getElementById("nutrition-facts-container");
  if (!factsContainer) return;

  factsContainer.innerHTML = `
    <p class="text-sm text-gray-500 mb-4">Per serving</p>

    <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
      <p class="text-sm text-gray-600">Calories per serving</p>
      <p class="text-4xl font-bold text-emerald-600">${Math.round(p.calories)}</p>
      <p class="text-xs text-gray-500 mt-1">Total: ${Math.round(t.calories)} cal</p>
    </div>

    <div class="space-y-4">
      <!-- Protein -->
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span class="text-gray-700">Protein</span>
          </div>
          <span class="font-bold text-gray-900">${Math.round(p.protein)}g</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
          <div class="bg-emerald-500 h-2 rounded-full" style="width: ${protPct}%"></div>
        </div>
      </div>

      <!-- Carbs -->
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-blue-500"></div>
            <span class="text-gray-700">Carbs</span>
          </div>
          <span class="font-bold text-gray-900">${Math.round(p.carbs)}g</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
          <div class="bg-blue-500 h-2 rounded-full" style="width: ${carbPct}%"></div>
        </div>
      </div>

      <!-- Fat -->
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-purple-500"></div>
            <span class="text-gray-700">Fat</span>
          </div>
          <span class="font-bold text-gray-900">${Math.round(p.fat)}g</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
          <div class="bg-purple-500 h-2 rounded-full" style="width: ${fatPct}%"></div>
        </div>
      </div>

      <!-- Fiber -->
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-orange-500"></div>
            <span class="text-gray-700">Fiber</span>
          </div>
          <span class="font-bold text-gray-900">${Math.round(p.fiber)}g</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
          <div class="bg-orange-500 h-2 rounded-full" style="width: ${fibPct}%"></div>
        </div>
      </div>

      <!-- Sugar -->
      <div>
        <div class="flex items-center justify-between text-sm mb-1">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-pink-500"></div>
            <span class="text-gray-700">Sugar</span>
          </div>
          <span class="font-bold text-gray-900">${Math.round(p.sugar)}g</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
          <div class="bg-pink-500 h-2 rounded-full" style="width: ${sugPct}%"></div>
        </div>
      </div>
    </div>

    <!-- Vitamins & Minerals -->
    <div class="mt-6 pt-6 border-t border-gray-100">
      <h3 class="text-sm font-semibold text-gray-900 mb-3">
        Vitamins &amp; Minerals (% Daily Value)
      </h3>
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div class="flex justify-between">
          <span class="text-gray-600">Vitamin A</span>
          <span class="font-medium">${p.vitaminA || 0}%</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-600">Vitamin C</span>
          <span class="font-medium">${p.vitaminC || 0}%</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-600">Calcium</span>
          <span class="font-medium">${p.calcium || 0}%</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-600">Iron</span>
          <span class="font-medium">${p.iron || 0}%</span>
        </div>
      </div>
    </div>
  `;
}

// !======================= 4. Food Log Section =======================
// ================= Log Meal Modal =================
// Load foodLog from localStorage
var foodLog = [];
try {
  var savedLog = localStorage.getItem("nutriplan_foodlog");
  if (savedLog) foodLog = JSON.parse(savedLog);
} catch(e) {
  foodLog = [];
}

function openLogModal(meal, perServing) {
  // Create modal overlay
  var overlay = document.createElement("div");
  overlay.id = "log-modal-overlay";

  var servings = 1;

  overlay.innerHTML = `
    <div class="log-modal-box">

      <!-- Header: Image + Name -->
      <div class="log-modal-header">
        <img class="log-modal-thumb" src="${meal.thumbnail}" alt="${meal.name}" />
        <div>
          <h3 class="log-modal-title">Log This Meal</h3>
          <p class="log-modal-mealname">${meal.name}</p>
        </div>
      </div>

      <!-- Servings Counter -->
      <div class="log-modal-counter-section">
        <p class="log-modal-counter-label">Number of Servings</p>
        <div class="log-modal-counter-wrapper">
          <button id="modal-minus-btn" class="log-modal-counter-btn">−</button>
          <input id="modal-servings-input" class="log-modal-counter-input" type="number" value="1" min="0.5" step="0.5" />
          <button id="modal-plus-btn" class="log-modal-counter-btn">+</button>
        </div>
      </div>

      <!-- Nutrition Preview -->
      <div class="log-modal-preview-box">
        <p class="log-modal-preview-label">Estimated nutrition per serving:</p>
        <div class="log-modal-preview-grid">
          <div class="log-modal-preview-item">
            <p id="modal-cal" class="log-modal-preview-val-cal">${Math.round(perServing.calories)}</p>
            <p class="log-modal-preview-sub">Calories</p>
          </div>
          <div class="log-modal-preview-item">
            <p id="modal-prot" class="log-modal-preview-val-prot">${Math.round(perServing.protein)}g</p>
            <p class="log-modal-preview-sub">Protein</p>
          </div>
          <div class="log-modal-preview-item">
            <p id="modal-carbs" class="log-modal-preview-val-carbs">${Math.round(perServing.carbs)}g</p>
            <p class="log-modal-preview-sub">Carbs</p>
          </div>
          <div class="log-modal-preview-item">
            <p id="modal-fat" class="log-modal-preview-val-fat">${Math.round(perServing.fat)}g</p>
            <p class="log-modal-preview-sub">Fat</p>
          </div>
        </div>
      </div>

      <!-- Buttons -->
      <div class="log-modal-actions">
        <button id="modal-cancel-btn" class="log-modal-btn-cancel">Cancel</button>
        <button id="modal-log-btn" class="log-modal-btn-log">
          <i class="fa-solid fa-clipboard-list"></i> Log Meal
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  // Servings counter logic
  var minusBtn = document.getElementById("modal-minus-btn");
  var plusBtn = document.getElementById("modal-plus-btn");
  var servingsInput = document.getElementById("modal-servings-input");

  function updateNutritionPreview() {
    var s = parseFloat(servingsInput.value) || 1;
    document.getElementById("modal-cal").textContent = Math.round(perServing.calories * s);
    document.getElementById("modal-prot").textContent = Math.round(perServing.protein * s) + "g";
    document.getElementById("modal-carbs").textContent = Math.round(perServing.carbs * s) + "g";
    document.getElementById("modal-fat").textContent = Math.round(perServing.fat * s) + "g";
  }

  minusBtn.addEventListener("click", function () {
    var current = parseFloat(servingsInput.value) || 1;
    if (current > 0.5) {
      servingsInput.value = Math.round((current - 0.5) * 10) / 10;
      updateNutritionPreview();
    }
  });

  plusBtn.addEventListener("click", function () {
    var current = parseFloat(servingsInput.value) || 1;
    servingsInput.value = Math.round((current + 0.5) * 10) / 10;
    updateNutritionPreview();
  });

  servingsInput.addEventListener("input", function () {
    updateNutritionPreview();
  });

  // Cancel button
  document.getElementById("modal-cancel-btn").addEventListener("click", function () {
    document.body.removeChild(overlay);
  });

  // Close on overlay click
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) {
      document.body.removeChild(overlay);
    }
  });

  // Log Meal button
  document.getElementById("modal-log-btn").addEventListener("click", function () {
    var loggedServings = parseFloat(servingsInput.value) || 1;
    var totalCal = Math.round(perServing.calories * loggedServings);
    document.body.removeChild(overlay);

    logMealToFoodLog(meal, perServing, loggedServings);

    // Show SweetAlert2
    Swal.fire({
      icon: "success",
      title: "Meal Logged!",
      html: `
        <p style="color:#6B7280; margin:0 0 8px 0;">${meal.name} (${loggedServings} serving${loggedServings !== 1 ? "s" : ""}) has been added to your daily log.</p>
        <p style="font-size:18px; font-weight:700; color:#059669;">+${totalCal} calories</p>
      `,
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: false,
      backdrop: "rgba(0,0,0,0.5)"
    });
  });
}

// ================= Add to Food Log =================
function logMealToFoodLog(meal, perServing, servings) {
  // Save to array
  foodLog.push({
    meal: meal,
    servings: servings,
    calories: Math.round(perServing.calories * servings),
    protein: Math.round(perServing.protein * servings),
    carbs: Math.round(perServing.carbs * servings),
    fat: Math.round(perServing.fat * servings),
    time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  });

  // Save to localStorage
  localStorage.setItem("nutriplan_foodlog", JSON.stringify(foodLog));

  renderFoodLog();

  // Navigate to food log section
  navigateTo("foodlog");
}

function renderFoodLog() {
  var listEl = document.getElementById("logged-items-list");
  var clearBtn = document.getElementById("clear-foodlog");
  if (!listEl) return;

  // Set current date
  var dateEl = document.getElementById("foodlog-date");
  if (dateEl) {
    var options = { weekday: 'long', month: 'short', day: 'numeric' };
    var todayStr = new Date().toLocaleDateString('en-US', options);
    dateEl.textContent = todayStr;
  }

  // Calculate totals
  var totalCal = 0, totalProt = 0, totalCarbs = 0, totalFat = 0;
  for (var i = 0; i < foodLog.length; i++) {
    totalCal += foodLog[i].calories;
    totalProt += foodLog[i].protein;
    totalCarbs += foodLog[i].carbs;
    totalFat += foodLog[i].fat;
  }

  // Update progress  (turn red if over target)
  function updateBar(barId, pctId, currentId, value, target, unit) {
    var bar = document.getElementById(barId);
    var pct = document.getElementById(pctId);
    var current = document.getElementById(currentId);
    if (!bar || !pct || !current) return;
    var percent = (value / target) * 100;
    var isOver = value > target;
    bar.style.width = Math.min(100, percent) + "%";

    if (isOver) {
      bar.classList.add("progress-bar-over-limit");
      pct.classList.add("progress-over-limit");
      current.classList.add("progress-over-limit");
    } else {
      bar.classList.remove("progress-bar-over-limit");
      pct.classList.remove("progress-over-limit");
      current.classList.remove("progress-over-limit");
    }

    // Top-right  percentage
    pct.textContent = (isOver ? "100%" : Math.round(percent) + "%");

    // Bottom-left  current value
    current.textContent = value + " " + unit;
  }

  updateBar("cal-bar",   "cal-pct",   "cal-current",   totalCal,   2000, "kcal");
  updateBar("prot-bar",  "prot-pct",  "prot-current",  totalProt,  50,   "g");
  updateBar("carbs-bar", "carbs-pct", "carbs-current", totalCarbs, 250,  "g");
  updateBar("fat-bar",   "fat-pct",   "fat-current",   totalFat,   65,   "g");

  if (foodLog.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-28 text-gray-500">
        <div class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
          <i class="fa-solid fa-utensils text-2xl text-gray-400"></i>
        </div>
        <p class="font-semibold text-lg text-gray-800 mb-2">No food logged today</p>
        <p class="text-sm text-gray-400 mb-8">
          Start tracking your nutrition by logging meals or scanning products
        </p>
        <div class="flex justify-center gap-4">
          <button data-nav="meals" class="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-sm">
            <i class="fa-solid fa-plus"></i> Browse Recipes
          </button>
          <button data-nav="scanner" class="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-sm">
            <i class="fa-solid fa-barcode"></i> Scan Product
          </button>
        </div>
      </div>
    `;
    if (clearBtn) clearBtn.classList.add("hidden");
    var countEl = document.querySelector("#foodlog-today-section h4");
    if (countEl) countEl.textContent = "Logged Items (0)";

    // Bind empty-state nav buttons
    var navBtns = listEl.querySelectorAll("[data-nav]");
    for (var n = 0; n < navBtns.length; n++) {
       navBtns[n].addEventListener("click", function () {
        navigateTo(this.getAttribute("data-nav"));
      });
    }

    renderWeeklyOverview();
    return;
  }

  if (clearBtn) clearBtn.classList.remove("hidden");

  // Update logged items count
  var countEl = document.querySelector("#foodlog-today-section h4");
  if (countEl) countEl.textContent = "Logged Items (" + foodLog.length + ")";

  // Render logged items list
  var cartona = "";
  for (var i = 0; i < foodLog.length; i++) {
    var item = foodLog[i];
    cartona += `
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 20px; background-color: #f8fafc; border-radius: 16px; border: 1px solid rgba(241, 245, 249, 0.8);">
        <!-- Left info -->
        <div style="display: flex; align-items: center; gap: 16px;">
          <img src="${item.meal.thumbnail}" alt="${item.meal.name}" style="width: 56px; height: 56px; border-radius: 12px; object-fit: cover; flex-shrink: 0;" />
          <div style="display: flex; flex-direction: column;">
            <h5 style="font-weight: 700; color: #1e293b; font-size: 15px; margin: 0 0 4px 0; font-family: inherit;">${item.meal.name}</h5>
            <p style="font-size: 13px; color: #64748b; margin: 0; display: flex; align-items: center; gap: 6px; font-family: inherit;">
              <span>${item.servings} serving${item.servings !== 1 ? "s" : ""}</span>
              <span style="color: #cbd5e1;">•</span>
              <span style="color: #059669; font-weight: 600;">Recipe</span>
            </p>
            <p style="font-size: 11px; color: #94a3b8; margin: 4px 0 0 0; font-family: inherit;">${item.time}</p>
          </div>
        </div>

        <!-- Right stats -->
        <div style="display: flex; align-items: center; gap: 16px;">
          <!-- Calories -->
          <div style="text-align: center; min-w: 56px;">
            <span style="font-size: 18px; font-weight: 700; color: #059669; display: block; line-height: 1.1; font-family: inherit;">${item.calories}</span>
            <span style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 600; font-family: inherit;">kcal</span>
          </div>

          <!-- Macros Pills -->
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="background-color: #eff6ff; color: #475569; padding: 4px 10px; font-size: 12px; font-weight: 500; border-radius: 8px; font-family: inherit; white-space: nowrap;">${item.protein}g P</span>
            <span style="background-color: #fffbeb; color: #475569; padding: 4px 10px; font-size: 12px; font-weight: 500; border-radius: 8px; font-family: inherit; white-space: nowrap;">${item.carbs}g C</span>
            <span style="background-color: #faf5ff; color: #475569; padding: 4px 10px; font-size: 12px; font-weight: 500; border-radius: 8px; font-family: inherit; white-space: nowrap;">${item.fat}g F</span>
          </div>

          <!-- Trash icon button (plain gray icon, no background box) -->
          <button class="food-log-delete-btn" data-index="${i}"
                  style="background: none; border: none; padding: 6px; cursor: pointer; color: #94a3b8; font-size: 16px; transition: color 0.2s;">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }
  listEl.innerHTML = cartona;

  // Bind delete buttons via addEventListener
  var deleteBtns = listEl.querySelectorAll(".food-log-delete-btn");
  for (var d = 0; d < deleteBtns.length; d++) {
    deleteBtns[d].addEventListener("click", function () {
      var idx = parseInt(this.getAttribute("data-index"));
      removeFoodLogItem(idx);
    });
  }

  // Update weekly overview
  renderWeeklyOverview();
}

function renderWeeklyOverview() {
  var daysGrid = document.getElementById("weekly-days-grid");
  if (!daysGrid) return;

  var dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var today = new Date();
  var todayDay = today.getDay(); //

  // Get start of current week
  var weekStart = new Date(today);
  weekStart.setDate(today.getDate() - todayDay);

  var totalCalsWeek = 0;
  var totalItemsWeek = foodLog.length;
  var daysOnGoal = 0;
  var dailyCalTarget = 2000;

  // Build 7 days
  var gridHtml = "";
  for (var d = 0; d < 7; d++) {
    var day = new Date(weekStart);
    day.setDate(weekStart.getDate() + d);
    var isToday = (d === todayDay);

    // Calculate calories (today = foodLog total)
    var dayCals = 0;
    var dayItems = 0;
    if (isToday) {
      for (var i = 0; i < foodLog.length; i++) {
        dayCals += foodLog[i].calories;
        dayItems++;
      }
    }

    totalCalsWeek += dayCals;
    if (dayCals >= dailyCalTarget) daysOnGoal++;

    var calText = dayCals > 0 ? `<p style="font-size:13px; font-weight:700; color:#059669; margin:0;">${dayCals}</p><p style="font-size:10px; color:#6B7280; margin:0;">kcal</p>` : `<p style="font-size:13px; color:#9CA3AF; margin:0;">0</p><p style="font-size:10px; color:#D1D5DB; margin:0;">kcal</p>`;

    if (dayItems > 0 && !isToday) dayItems = 0; // only today

    gridHtml += `
      <div style="text-align:center; padding:12px 4px; border-radius:12px; ${isToday ? "background:#EEF2FF;" : ""}">
        <p style="font-size:12px; color:${isToday ? "#4F46E5" : "#6B7280"}; font-weight:${isToday ? "700" : "400"}; margin:0 0 6px 0;">${dayNames[day.getDay()]}</p>
        <p style="font-size:16px; font-weight:700; color:${isToday ? "#4F46E5" : "#374151"}; margin:0 0 6px 0;">${day.getDate()}</p>
        ${calText}
        ${dayItems > 0 ? `<p style="font-size:10px; color:#6B7280; margin:4px 0 0 0;">${dayItems} items</p>` : ""}
      </div>
    `;
  }

  daysGrid.innerHTML = gridHtml;

  // Update stats
  var avgEl = document.getElementById("weekly-avg");
  var itemsEl = document.getElementById("weekly-items");
  var goalEl = document.getElementById("weekly-goal");

  if (avgEl) avgEl.textContent = Math.round(totalCalsWeek / 7) + " kcal";
  if (itemsEl) itemsEl.textContent = totalItemsWeek + " items";
  if (goalEl) goalEl.textContent = daysOnGoal + " / 7";
}

function removeFoodLogItem(index) {
  foodLog.splice(index, 1);
  localStorage.setItem("nutriplan_foodlog", JSON.stringify(foodLog));
  renderFoodLog();

  Swal.fire({
    toast: true,
    position: "bottom-end",
    showConfirmButton: false,
    timer: 2000,
    title: "Item removed from log",
    background: "#2563eb",
    color: "#fff",
    customClass: { popup: "custom-toast-slide-up" }
  });
}

// Clear all food log
var clearFoodLogBtn = document.getElementById("clear-foodlog");
if (clearFoodLogBtn) {
  clearFoodLogBtn.addEventListener("click", function () {
    Swal.fire({
      title: "Clear Today's Log?",
      text: "This will remove all logged food items for today.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444", // red
      cancelButtonColor: "#64748b", // slate gray
      confirmButtonText: "Yes, clear it!",
      cancelButtonText: "Cancel",
      customClass: {
        popup: 'rounded-2xl',
        confirmButton: 'rounded-xl font-semibold',
        cancelButton: 'rounded-xl font-semibold'
      }
    }).then(function (result) {
      if (result.isConfirmed) {
        foodLog = [];
        localStorage.setItem("nutriplan_foodlog", JSON.stringify(foodLog));
        renderFoodLog();

        Swal.fire({
          title: "Cleared!",
          text: "Your food log has been cleared.",
          icon: "success",
          showConfirmButton: false,
          timer: 1500,
          customClass: {
            popup: 'rounded-2xl'
          }
        });
      }
    });
  });
}


// ======================= 5. App Initialization =======================
//==>
async function initApp() {
  // Check URL hash to determine starting page
  var hash = location.hash.replace("#", "");
  if (hash === "product") {
    navigateTo("scanner");
  } else if (hash === "foodlog") {
    navigateTo("foodlog");
  } else {
    navigateTo("meals");
  }

  // food log from localStorage
  renderFoodLog();

  // Load all
  getCategories();
  getAreas();
  getMeals("", "", "");
  bindProductCategoryListeners();

  // Fade out loader overlay
  var loader = document.getElementById("app-loading-overlay");
  if (loader) {
    loader.classList.add("opacity-0");
    setTimeout(function () {
      loader.classList.add("hidden");
    }, 500);
  }
}

// Fire on script load
initApp();

// forward button
//==> url ==> هنا كده بيقولي اللوكيشن لما اقف علي المكان اللي انا فيه
window.addEventListener("hashchange", function () {
  var hash = location.hash.replace("#", "");
  if (hash === "product") {
    navigateTo("scanner");
  } else if (hash === "foodlog") {
    navigateTo("foodlog");
  } else {
    navigateTo("meals");
  }
});

// !======================= 6. Product Scanner Section =======================

var productSearchInput = document.getElementById("product-search-input");
var searchProductBtn = document.getElementById("search-product-btn");
var barcodeInput = document.getElementById("barcode-input");
var lookupBarcodeBtn = document.getElementById("lookup-barcode-btn");
var productsGrid = document.getElementById("products-grid");
var productsCount = document.getElementById("products-count");
var productsEmptyState = document.getElementById("products-empty-state");

function showProductsGrid() {
  if (productsGrid) productsGrid.classList.remove("hidden");
  if (productsEmptyState) productsEmptyState.style.display = "none";
}

function showProductsEmptyState() {
  if (productsGrid) productsGrid.classList.add("hidden");
  if (productsEmptyState) productsEmptyState.style.display = "flex";
}

var allProducts = [];

// ================= Fetch Products by Search =================
async function getProducts(query) {
  try {
    showProductsGrid();
    productsGrid.innerHTML = `
      <div class="col-span-full flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    `;

    var res = await fetch("https://nutriplan-api.vercel.app/api/products/search?q=" + query + "&page=1&limit=24");
    var data = await res.json();
    allProducts = data.results || [];
    resetNutriScoreFilter();
    displayProducts();
  } catch (error) {
    console.log("Error loading products:", error);
    showProductsGrid();
    productsGrid.innerHTML = `
      <div class="col-span-full text-center py-12 text-red-500">
        <i class="fa-solid fa-circle-exclamation text-4xl mb-2"></i>
        <p>Failed to load products. Please try again.</p>
      </div>
    `;
  }
}

// ================= Bind Product Category =================
function bindProductCategoryListeners() {
  var container = document.getElementById("product-categories");
  if (!container) return;

  var btns = container.querySelectorAll(".product-category-btn");
  for (var j = 0; j < btns.length; j++) {
    btns[j].addEventListener("click", function () {
      var catId = this.getAttribute("data-category-id");
      var catName = this.textContent.trim();
      if (productSearchInput) {
        productSearchInput.value = catName;
      }
      getProductsByCategory(catId);
    });
  }
}

// ================= Fetch Products by Category =================
async function getProductsByCategory(categoryId) {
  try {
    showProductsGrid();
    productsGrid.innerHTML = `
      <div class="col-span-full flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    `;

    var res = await fetch("https://nutriplan-api.vercel.app/api/products/category/" + categoryId + "?page=1&limit=24");
    var data = await res.json();
    allProducts = data.results || [];
    resetNutriScoreFilter();
    displayProducts();
  } catch (error) {
    console.log("Error loading products by category:", error);
    showProductsGrid();
    productsGrid.innerHTML = `
      <div class="col-span-full text-center py-12 text-red-500">
        <i class="fa-solid fa-circle-exclamation text-4xl mb-2"></i>
        <p>Failed to load products. Please try again.</p>
      </div>
    `;
  }
}

// ================= Fetch Product by Barcode =================
async function getProductByBarcode(barcode) {
  try {
    // ==> هنا كده الكود بياخد وقت عشان كده عملت الاويت
    productsGrid.innerHTML = `
      <div class="col-span-full flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    `;

    var res = await fetch("https://nutriplan-api.vercel.app/api/products/barcode/" + barcode);
    var data = await res.json();

    if (data.result) {
      allProducts = [data.result];
    } else {
      allProducts = [];
    }
    resetNutriScoreFilter();
    displayProducts();
  } catch (error) {
    console.log("Error looking up barcode:", error);
    productsGrid.innerHTML = `
      <div class="col-span-full text-center py-12 text-red-500">
        <i class="fa-solid fa-circle-exclamation text-4xl mb-2"></i>
        <p>Product not found. Check the barcode and try again.</p>
      </div>
    `;
  }
}

// ================= Display Products =================
function displayProducts() {
  if (allProducts.length === 0) {
    var searchVal = (productSearchInput ? productSearchInput.value.trim() : "").toLowerCase();
    productsCount.textContent = "No products found in " + (searchVal || "search");
    showProductsEmptyState();
    if (productsEmptyState) {
      productsEmptyState.innerHTML = `
        <div class="w-20 h-20 rounded-full flex items-center justify-center mb-6" style="background-color: #f1f5f9;">
          <i class="fa-solid fa-magnifying-glass text-3xl" style="color: #94a3b8;"></i>
        </div>
        <p class="text-xl font-medium mb-2" style="color: #64748b;">No products found</p>
        <p class="text-sm" style="color: #94a3b8;">Try searching for something else</p>
      `;
    }
    return;
  }

  showProductsGrid();
  productsCount.textContent = "Showing " + allProducts.length + " products";

  var cartona = "";
  for (var i = 0; i < allProducts.length; i++) {
    var product = allProducts[i];
    var grade = product.nutritionGrade || "unknown";
    var nova = product.novaGroup || "unknown";
    var n = product.nutrients || {};

    cartona += `
      <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${product.barcode}">
        <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
          ${product.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${product.image}" alt="${product.name}" loading="lazy" />` : `<i class="fa-solid fa-box-open text-gray-300 text-4xl"></i>`}
          <div class="absolute top-2 left-2 nutri-score-${grade} text-white text-xs font-bold px-2 py-1 rounded uppercase">
            Nutri-Score ${grade.toUpperCase()}
          </div>
          ${nova !== "unknown" && nova > 0 ? `<div class="absolute top-2 right-2 nova-group-${nova} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${nova}">${nova}</div>` : ""}
        </div>
        <div class="p-4">
          <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${product.brand || "Unknown Brand"}</p>
          <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${product.name}</h3>
          <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <span><i class="fa-solid fa-fire mr-1"></i>${Math.round(n.calories || 0)} kcal/100g</span>
          </div>
          <div class="grid grid-cols-4 gap-1 text-center">
            <div class="bg-emerald-50 rounded p-1.5">
              <p class="text-xs font-bold text-emerald-700">${Math.round(n.protein || 0)}g</p>
              <p class="text-[10px] text-gray-500">Protein</p>
            </div>
            <div class="bg-blue-50 rounded p-1.5">
              <p class="text-xs font-bold text-blue-700">${Math.round(n.carbs || 0)}g</p>
              <p class="text-[10px] text-gray-500">Carbs</p>
            </div>
            <div class="bg-purple-50 rounded p-1.5">
              <p class="text-xs font-bold text-purple-700">${Math.round(n.fat || 0)}g</p>
              <p class="text-[10px] text-gray-500">Fat</p>
            </div>
            <div class="bg-orange-50 rounded p-1.5">
              <p class="text-xs font-bold text-orange-700">${Math.round(n.sugar || 0)}g</p>
              <p class="text-[10px] text-gray-500">Sugar</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  productsGrid.innerHTML = cartona;
}

// ================= Nutri-Score Filter =================
function filterByNutriScore(grade) {
  var cartona = "";
  var count = 0;

  for (var i = 0; i < allProducts.length; i++) {
    var product = allProducts[i];
    // If grade is empty, show all
    if (grade === "" || product.nutritionGrade === grade) {
      count++;
      var g = product.nutritionGrade || "unknown";
      var nova = product.novaGroup || "unknown";
      var n = product.nutrients || {};

      cartona += `
        <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${product.barcode}">
          <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
            ${product.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${product.image}" alt="${product.name}" loading="lazy" />` : `<i class="fa-solid fa-box-open text-gray-300 text-4xl"></i>`}
            <div class="absolute top-2 left-2 nutri-score-${g} text-white text-xs font-bold px-2 py-1 rounded uppercase">
              Nutri-Score ${g.toUpperCase()}
            </div>
            ${nova !== "unknown" && nova > 0 ? `<div class="absolute top-2 right-2 nova-group-${nova} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${nova}">${nova}</div>` : ""}
          </div>
          <div class="p-4">
            <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${product.brand || "Unknown Brand"}</p>
            <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${product.name}</h3>
            <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
              <span><i class="fa-solid fa-fire mr-1"></i>${Math.round(n.calories || 0)} kcal/100g</span>
            </div>
            <div class="grid grid-cols-4 gap-1 text-center">
              <div class="bg-emerald-50 rounded p-1.5">
                <p class="text-xs font-bold text-emerald-700">${Math.round(n.protein || 0)}g</p>
                <p class="text-[10px] text-gray-500">Protein</p>
              </div>
              <div class="bg-blue-50 rounded p-1.5">
                <p class="text-xs font-bold text-blue-700">${Math.round(n.carbs || 0)}g</p>
                <p class="text-[10px] text-gray-500">Carbs</p>
              </div>
              <div class="bg-purple-50 rounded p-1.5">
                <p class="text-xs font-bold text-purple-700">${Math.round(n.fat || 0)}g</p>
                <p class="text-[10px] text-gray-500">Fat</p>
              </div>
              <div class="bg-orange-50 rounded p-1.5">
                <p class="text-xs font-bold text-orange-700">${Math.round(n.sugar || 0)}g</p>
                <p class="text-[10px] text-gray-500">Sugar</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  }

  if (count === 0) {
    productsCount.textContent = "No products found with Nutri-Score " + grade.toUpperCase();
    productsGrid.innerHTML = `
      <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <i class="fa-solid fa-magnifying-glass text-gray-400 text-2xl"></i>
        </div>
        <p class="text-gray-500 text-lg">No products found</p>
        <p class="text-gray-400 text-sm mt-2">Try selecting another Nutri-Score filter</p>
      </div>
    `;
  } else {
    productsCount.textContent = "Showing " + count + " products";
    productsGrid.innerHTML = cartona;
  }
}

// ================= Event Listeners =================

// Search button click
if (searchProductBtn) {
  searchProductBtn.addEventListener("click", function () {
    var query = productSearchInput.value.trim();
    if (query !== "") {
      getProducts(query);
    }
  });
}

// Search input Enter key
if (productSearchInput) {
  productSearchInput.addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      var query = productSearchInput.value.trim();
      if (query !== "") {
        getProducts(query);
      }
    }
  });
}

// Barcodebutton click
if (lookupBarcodeBtn) {
  lookupBarcodeBtn.addEventListener("click", function () {
    var barcode = barcodeInput.value.trim();
    if (barcode !== "") {
      getProductByBarcode(barcode);
    }
  });
}

// Barcode input Enter key
if (barcodeInput) {
  barcodeInput.addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      var barcode = barcodeInput.value.trim();
      if (barcode !== "") {
        getProductByBarcode(barcode);
      }
    }
  });
}

// Nutri-Score filter buttons
var nutriScoreFilters = document.querySelectorAll(".nutri-score-filter");
for (var i = 0; i < nutriScoreFilters.length; i++) {
  nutriScoreFilters[i].addEventListener("click", function () {
    var grade = this.getAttribute("data-grade");

    // Toggle active class
    for (var k = 0; k < nutriScoreFilters.length; k++) {
      nutriScoreFilters[k].classList.remove("active");
    }
    this.classList.add("active");

    filterByNutriScore(grade);
  });
}

function resetNutriScoreFilter() {
  if (nutriScoreFilters) {
    for (var i = 0; i < nutriScoreFilters.length; i++) {
      if (nutriScoreFilters[i].getAttribute("data-grade") === "") {
        nutriScoreFilters[i].classList.add("active");
      } else {
        nutriScoreFilters[i].classList.remove("active");
      }
    }
  }
}


