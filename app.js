/**
 * CaloriTrack - Modern Calorie & Nutrition Diary
 * Pure Vanilla JavaScript with WebStorage Persistence
 */

(function () {
  'use strict';

  // --- WebStorage Keys ---
  const STORAGE_KEYS = {
    LOGS: 'caloritrack_logs_v1',
    GOALS: 'caloritrack_goals_v1',
  };

  // --- Default Nutritional Goals ---
  const DEFAULT_GOALS = {
    targetCalories: 2000,
    protein: 150, // grams
    carbs: 200,   // grams
    fat: 65,      // grams
    water: 8,     // glasses (250ml ea)
  };

  // --- Curated 1-Click Quick-Add Presets ---
  const FOOD_PRESETS = [
    { emoji: '🥚', name: '2 Boiled Eggs', category: 'breakfast', calories: 156, protein: 12, carbs: 1, fat: 10, serving: '2 large eggs' },
    { emoji: '🥣', name: 'Oatmeal & Berries', category: 'breakfast', calories: 190, protein: 6, carbs: 36, fat: 3, serving: '1 bowl (40g dry)' },
    { emoji: '🥑', name: 'Avocado Toast', category: 'breakfast', calories: 230, protein: 5, carbs: 24, fat: 14, serving: '1 slice sourdough' },
    { emoji: '🍗', name: 'Grilled Chicken (150g)', category: 'lunch', calories: 245, protein: 46, carbs: 0, fat: 5, serving: '150g cooked' },
    { emoji: '🍚', name: 'Brown Rice (150g)', category: 'lunch', calories: 165, protein: 4, carbs: 35, fat: 1.5, serving: '1 cup cooked' },
    { emoji: '🥗', name: 'Mediterranean Salad', category: 'lunch', calories: 140, protein: 3, carbs: 12, fat: 9, serving: '1 large bowl' },
    { emoji: '🥩', name: 'Sirloin Steak (150g)', category: 'dinner', calories: 330, protein: 42, carbs: 0, fat: 18, serving: '150g grilled' },
    { emoji: '🐟', name: 'Salmon Fillet (150g)', category: 'dinner', calories: 310, protein: 34, carbs: 0, fat: 18, serving: '1 fillet baked' },
    { emoji: '🥔', name: 'Sweet Potato (200g)', category: 'dinner', calories: 180, protein: 4, carbs: 41, fat: 0.3, serving: '1 medium baked' },
    { emoji: '🥛', name: 'Greek Yogurt (170g)', category: 'snacks', calories: 130, protein: 17, carbs: 6, fat: 2, serving: '1 cup plain' },
    { emoji: '🥤', name: 'Whey Protein Shake', category: 'snacks', calories: 140, protein: 25, carbs: 3, fat: 2, serving: '1 scoop + water' },
    { emoji: '🍌', name: 'Banana & Almonds', category: 'snacks', calories: 200, protein: 5, carbs: 30, fat: 8, serving: '1 banana + 15g nuts' },
  ];

  // --- Sample Dataset for 1-Click Demo ---
  const SAMPLE_DAY_DATA = {
    meals: {
      breakfast: [
        { id: 'sample-1', name: 'Oatmeal with Blueberries & Honey', calories: 280, protein: 8, carbs: 52, fat: 4, serving: '1 medium bowl', timestamp: '08:15 AM' },
        { id: 'sample-2', name: '2 Scrambled Eggs with Olive Oil', calories: 180, protein: 13, carbs: 1, fat: 14, serving: '2 eggs', timestamp: '08:20 AM' },
        { id: 'sample-3', name: 'Black Coffee', calories: 5, protein: 0.5, carbs: 0.5, fat: 0, serving: '1 mug', timestamp: '08:30 AM' }
      ],
      lunch: [
        { id: 'sample-4', name: 'Grilled Herb Chicken Breast', calories: 260, protein: 48, carbs: 0, fat: 6, serving: '160g', timestamp: '01:00 PM' },
        { id: 'sample-5', name: 'Steamed Jasmine Rice', calories: 210, protein: 4, carbs: 45, fat: 0.5, serving: '1 cup', timestamp: '01:05 PM' },
        { id: 'sample-6', name: 'Mixed Greens with Balsamic Dressing', calories: 85, protein: 2, carbs: 8, fat: 5, serving: '1 plate', timestamp: '01:10 PM' }
      ],
      dinner: [
        { id: 'sample-7', name: 'Pan-Seared Atlantic Salmon', calories: 340, protein: 36, carbs: 0, fat: 20, serving: '170g', timestamp: '07:30 PM' },
        { id: 'sample-8', name: 'Roasted Sweet Potato & Broccoli', calories: 195, protein: 5, carbs: 40, fat: 3, serving: '1 serving', timestamp: '07:35 PM' }
      ],
      snacks: [
        { id: 'sample-9', name: 'Greek Yogurt 0% with Chia Seeds', calories: 150, protein: 18, carbs: 9, fat: 3, serving: '1 cup', timestamp: '04:15 PM' },
        { id: 'sample-10', name: 'Fresh Green Apple', calories: 95, protein: 0.5, carbs: 25, fat: 0.3, serving: '1 medium', timestamp: '04:30 PM' }
      ]
    },
    water: 6
  };

  // --- State Variables ---
  let currentDate = new Date();
  let goals = loadGoals();
  let logs = loadLogs();

  // --- DOM Element References ---
  const DOM = {
    // Header & Date Controls
    prevDayBtn: document.getElementById('prevDayBtn'),
    nextDayBtn: document.getElementById('nextDayBtn'),
    todayBtn: document.getElementById('todayBtn'),
    datePickerTrigger: document.getElementById('datePickerTrigger'),
    datePickerInput: document.getElementById('datePickerInput'),
    currentDateLabel: document.getElementById('currentDateLabel'),
    selectedDateSubtitle: document.getElementById('selectedDateSubtitle'),
    openGoalModalBtn: document.getElementById('openGoalModalBtn'),
    globalAddFoodBtn: document.getElementById('globalAddFoodBtn'),
    openDataModalBtn: document.getElementById('openDataModalBtn'),

    // Hero Ring & Calorie Overview
    calorieRadialProgress: document.getElementById('calorieRadialProgress'),
    consumedCaloriesVal: document.getElementById('consumedCaloriesVal'),
    targetCaloriesVal: document.getElementById('targetCaloriesVal'),
    remainingCaloriesVal: document.getElementById('remainingCaloriesVal'),
    remainingCaloriesLabel: document.getElementById('remainingCaloriesLabel'),
    totalMealsCountVal: document.getElementById('totalMealsCountVal'),
    calorieStatusBadge: document.getElementById('calorieStatusBadge'),
    macroRatioLabel: document.getElementById('macroRatioLabel'),

    // Macro Breakdown
    proteinGramsVal: document.getElementById('proteinGramsVal'),
    proteinTargetVal: document.getElementById('proteinTargetVal'),
    proteinBarFill: document.getElementById('proteinBarFill'),
    proteinCalVal: document.getElementById('proteinCalVal'),
    proteinPercentVal: document.getElementById('proteinPercentVal'),

    carbsGramsVal: document.getElementById('carbsGramsVal'),
    carbsTargetVal: document.getElementById('carbsTargetVal'),
    carbsBarFill: document.getElementById('carbsBarFill'),
    carbsCalVal: document.getElementById('carbsCalVal'),
    carbsPercentVal: document.getElementById('carbsPercentVal'),

    fatGramsVal: document.getElementById('fatGramsVal'),
    fatTargetVal: document.getElementById('fatTargetVal'),
    fatBarFill: document.getElementById('fatBarFill'),
    fatCalVal: document.getElementById('fatCalVal'),
    fatPercentVal: document.getElementById('fatPercentVal'),

    // Meal Section Containers & Subtotals
    breakfastItemsList: document.getElementById('breakfastItemsList'),
    breakfastCalTotal: document.getElementById('breakfastCalTotal'),
    lunchItemsList: document.getElementById('lunchItemsList'),
    lunchCalTotal: document.getElementById('lunchCalTotal'),
    dinnerItemsList: document.getElementById('dinnerItemsList'),
    dinnerCalTotal: document.getElementById('dinnerCalTotal'),
    snacksItemsList: document.getElementById('snacksItemsList'),
    snacksCalTotal: document.getElementById('snacksCalTotal'),

    // Sidebar Widgets
    presetChipsContainer: document.getElementById('presetChipsContainer'),
    waterGlassesContainer: document.getElementById('waterGlassesContainer'),
    waterCounterBadge: document.getElementById('waterCounterBadge'),
    waterMlCount: document.getElementById('waterMlCount'),
    waterMinusBtn: document.getElementById('waterMinusBtn'),
    waterPlusBtn: document.getElementById('waterPlusBtn'),
    weeklyChartWrapper: document.getElementById('weeklyChartWrapper'),
    loadSampleDataBtn: document.getElementById('loadSampleDataBtn'),
    clearTodayBtn: document.getElementById('clearTodayBtn'),

    // Food Modal & Form
    foodModal: document.getElementById('foodModal'),
    foodForm: document.getElementById('foodForm'),
    foodModalTitle: document.getElementById('foodModalTitle'),
    closeFoodModalBtn: document.getElementById('closeFoodModalBtn'),
    cancelFoodModalBtn: document.getElementById('cancelFoodModalBtn'),
    editFoodId: document.getElementById('editFoodId'),
    foodNameInput: document.getElementById('foodNameInput'),
    foodNameError: document.getElementById('foodNameError'),
    mealCategorySelect: document.getElementById('mealCategorySelect'),
    caloriesInput: document.getElementById('caloriesInput'),
    caloriesError: document.getElementById('caloriesError'),
    proteinInput: document.getElementById('proteinInput'),
    carbsInput: document.getElementById('carbsInput'),
    fatInput: document.getElementById('fatInput'),
    servingInput: document.getElementById('servingInput'),
    calcCalsFromMacrosBtn: document.getElementById('calcCalsFromMacrosBtn'),

    // Goal Modal & Form
    goalModal: document.getElementById('goalModal'),
    goalForm: document.getElementById('goalForm'),
    closeGoalModalBtn: document.getElementById('closeGoalModalBtn'),
    cancelGoalModalBtn: document.getElementById('cancelGoalModalBtn'),
    targetCaloriesInput: document.getElementById('targetCaloriesInput'),
    targetProteinInput: document.getElementById('targetProteinInput'),
    targetCarbsInput: document.getElementById('targetCarbsInput'),
    targetFatInput: document.getElementById('targetFatInput'),
    targetWaterInput: document.getElementById('targetWaterInput'),

    // Data & Settings Modal
    dataModal: document.getElementById('dataModal'),
    closeDataModalBtn: document.getElementById('closeDataModalBtn'),
    closeDataModalFooterBtn: document.getElementById('closeDataModalFooterBtn'),
    storageDaysCountVal: document.getElementById('storageDaysCountVal'),
    storageFoodsCountVal: document.getElementById('storageFoodsCountVal'),
    exportDataBtn: document.getElementById('exportDataBtn'),
    importFileInput: document.getElementById('importFileInput'),
    modalClearTodayBtn: document.getElementById('modalClearTodayBtn'),
    resetAllDataBtn: document.getElementById('resetAllDataBtn'),

    // Toasts
    toastContainer: document.getElementById('toastContainer'),
  };

  // --- Helper Functions: Dates & WebStorage ---

  /** Format a Date object to YYYY-MM-DD */
  function formatDateKey(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /** Format Date for human-readable UI header */
  function formatHumanDate(d) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dKey = formatDateKey(d);
    const todayKey = formatDateKey(today);
    const yestKey = formatDateKey(yesterday);
    const tomKey = formatDateKey(tomorrow);

    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    const dateFormatted = d.toLocaleDateString('en-US', options);

    if (dKey === todayKey) {
      return `Today, ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    } else if (dKey === yestKey) {
      return `Yesterday, ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    } else if (dKey === tomKey) {
      return `Tomorrow, ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    }
    return dateFormatted;
  }

  /** Format number with commas (e.g. 2,000) */
  function formatNumber(num) {
    return Math.round(num).toLocaleString('en-US');
  }

  /** Format current time string (e.g., 01:25 PM) */
  function getCurrentTimeString() {
    return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  /** Load Goals from WebStorage */
  function loadGoals() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GOALS);
      if (raw) {
        return Object.assign({}, DEFAULT_GOALS, JSON.parse(raw));
      }
    } catch (e) {
      console.warn('Failed to load goals from WebStorage:', e);
    }
    return Object.assign({}, DEFAULT_GOALS);
  }

  /** Save Goals to WebStorage */
  function saveGoals(newGoals) {
    goals = Object.assign({}, goals, newGoals);
    try {
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    } catch (e) {
      console.error('Failed to save goals:', e);
    }
  }

  /** Load Diary Logs from WebStorage */
  function loadLogs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Failed to load logs from WebStorage:', e);
    }
    return {};
  }

  /** Save Diary Logs to WebStorage */
  function saveLogs() {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to save logs to WebStorage:', e);
      showToast('Storage quota exceeded or unavailable!', 'error');
    }
  }

  /** Get or initialize the day object */
  function getDayData(dateKey) {
    if (!logs[dateKey]) {
      logs[dateKey] = {
        meals: {
          breakfast: [],
          lunch: [],
          dinner: [],
          snacks: [],
        },
        water: 0,
      };
    } else {
      // Ensure all meal arrays exist
      logs[dateKey].meals = logs[dateKey].meals || {};
      ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(category => {
        if (!Array.isArray(logs[dateKey].meals[category])) {
          logs[dateKey].meals[category] = [];
        }
      });
      if (typeof logs[dateKey].water !== 'number') {
        logs[dateKey].water = 0;
      }
    }
    return logs[dateKey];
  }

  // --- Toast Notifications System ---
  function showToast(message, type = 'info') {
    if (!DOM.toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';
    } else if (type === 'error') {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    } else {
      iconSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
    }

    toast.innerHTML = `
      <span class="toast-icon">${iconSvg}</span>
      <span class="toast-text">${escapeHtml(message)}</span>
    `;

    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3200);
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- Modal Helpers ---
  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add('is-open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // --- Main Rendering & UI Updates ---

  /** Full update of the view based on currentDate */
  function renderApp() {
    const dateKey = formatDateKey(currentDate);
    const dayData = getDayData(dateKey);

    // 1. Update Date labels and DatePicker input
    DOM.currentDateLabel.textContent = formatHumanDate(currentDate);
    DOM.selectedDateSubtitle.textContent = `Entries for ${formatHumanDate(currentDate)}`;
    DOM.datePickerInput.value = dateKey;

    // 2. Calculate Nutritional Totals for the Day
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalItemsCount = 0;

    const categoryCalories = {
      breakfast: 0,
      lunch: 0,
      dinner: 0,
      snacks: 0,
    };

    ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(category => {
      const items = dayData.meals[category] || [];
      items.forEach(item => {
        const cal = Number(item.calories) || 0;
        const p = Number(item.protein) || 0;
        const c = Number(item.carbs) || 0;
        const f = Number(item.fat) || 0;

        totalCalories += cal;
        categoryCalories[category] += cal;
        totalProtein += p;
        totalCarbs += c;
        totalFat += f;
        totalItemsCount += 1;
      });
    });

    // 3. Render Meals Lists
    renderMealCategory('breakfast', dayData.meals.breakfast, categoryCalories.breakfast);
    renderMealCategory('lunch', dayData.meals.lunch, categoryCalories.lunch);
    renderMealCategory('dinner', dayData.meals.dinner, categoryCalories.dinner);
    renderMealCategory('snacks', dayData.meals.snacks, categoryCalories.snacks);

    // 4. Update Hero Calorie Ring & Metrics
    DOM.consumedCaloriesVal.textContent = formatNumber(totalCalories);
    DOM.targetCaloriesVal.innerHTML = `${formatNumber(goals.targetCalories)} <small>kcal</small>`;
    DOM.totalMealsCountVal.innerHTML = `${totalItemsCount} <small>items</small>`;

    const remainingCals = goals.targetCalories - totalCalories;
    const remainingContainer = DOM.remainingCaloriesVal.parentElement;

    if (remainingCals >= 0) {
      DOM.remainingCaloriesLabel.textContent = 'Remaining';
      DOM.remainingCaloriesVal.innerHTML = `${formatNumber(remainingCals)} <small>kcal</small>`;
      remainingContainer.classList.remove('stat-over');
      
      if (totalCalories === 0) {
        DOM.calorieStatusBadge.textContent = 'Ready to Log';
        DOM.calorieStatusBadge.className = 'status-badge';
      } else if (remainingCals > 250) {
        DOM.calorieStatusBadge.textContent = 'On Track';
        DOM.calorieStatusBadge.className = 'status-badge';
      } else {
        DOM.calorieStatusBadge.textContent = 'Near Target';
        DOM.calorieStatusBadge.className = 'status-badge status-warning';
      }
    } else {
      const surplus = Math.abs(remainingCals);
      DOM.remainingCaloriesLabel.textContent = 'Over Budget';
      DOM.remainingCaloriesVal.innerHTML = `+${formatNumber(surplus)} <small>kcal</small>`;
      remainingContainer.classList.add('stat-over');
      DOM.calorieStatusBadge.textContent = 'Surplus';
      DOM.calorieStatusBadge.className = 'status-badge status-danger';
    }

    // Radial SVG Circle Animation
    // Circumference = 2 * PI * 68 ≈ 427.26
    const circumference = 427.26;
    const progressRatio = goals.targetCalories > 0 ? Math.min(totalCalories / goals.targetCalories, 1) : 0;
    const strokeOffset = circumference - (progressRatio * circumference);
    DOM.calorieRadialProgress.style.strokeDashoffset = strokeOffset;

    if (totalCalories > goals.targetCalories) {
      DOM.calorieRadialProgress.style.stroke = '#fb7185';
    } else if (remainingCals <= 200 && remainingCals >= 0) {
      DOM.calorieRadialProgress.style.stroke = '#fbbf24';
    } else {
      DOM.calorieRadialProgress.style.stroke = '#10b981';
    }

    // 5. Update Macronutrients Cards
    updateMacroItem(
      totalProtein,
      goals.protein,
      DOM.proteinGramsVal,
      DOM.proteinTargetVal,
      DOM.proteinBarFill,
      DOM.proteinCalVal,
      DOM.proteinPercentVal,
      4,
      totalCalories
    );

    updateMacroItem(
      totalCarbs,
      goals.carbs,
      DOM.carbsGramsVal,
      DOM.carbsTargetVal,
      DOM.carbsBarFill,
      DOM.carbsCalVal,
      DOM.carbsPercentVal,
      4,
      totalCalories
    );

    updateMacroItem(
      totalFat,
      goals.fat,
      DOM.fatGramsVal,
      DOM.fatTargetVal,
      DOM.fatBarFill,
      DOM.fatCalVal,
      DOM.fatPercentVal,
      9,
      totalCalories
    );

    // 6. Render Hydration Tracker
    renderWaterTracker(dayData.water || 0);

    // 7. Render 7-Day Trend Chart
    renderWeeklyTrendChart();

    // 8. Update Storage stats in modal
    updateStorageMetadata();
  }

  /** Render individual macro progress */
  function updateMacroItem(grams, targetGrams, gramsEl, targetEl, barEl, calEl, percentEl, multiplier, totalDayCalories) {
    const g = Math.round(grams * 10) / 10;
    const target = Math.round(targetGrams);
    const macroCalories = Math.round(g * multiplier);

    gramsEl.textContent = `${g}g`;
    targetEl.textContent = `/ ${target}g`;

    const percentage = target > 0 ? Math.min(Math.round((g / target) * 100), 100) : 0;
    barEl.style.width = `${percentage}%`;

    const calPct = totalDayCalories > 0 ? Math.round((macroCalories / totalDayCalories) * 100) : 0;
    calEl.textContent = `${formatNumber(macroCalories)} kcal (${calPct}%)`;
    percentEl.textContent = `${percentage}% of goal`;
  }

  /** Render a meal list container */
  function renderMealCategory(category, items, categoryTotalCal) {
    const listContainer = DOM[`${category}ItemsList`];
    const totalLabel = DOM[`${category}CalTotal`];

    if (!listContainer || !totalLabel) return;

    totalLabel.textContent = `${formatNumber(categoryTotalCal)} kcal`;

    if (!items || items.length === 0) {
      listContainer.innerHTML = `
        <div class="food-empty-placeholder">
          No food logged for ${category} yet.
        </div>
      `;
      return;
    }

    listContainer.innerHTML = items.map(item => {
      const p = item.protein !== undefined && item.protein !== '' ? `${Number(item.protein)}g P` : '';
      const c = item.carbs !== undefined && item.carbs !== '' ? `${Number(item.carbs)}g C` : '';
      const f = item.fat !== undefined && item.fat !== '' ? `${Number(item.fat)}g F` : '';
      
      const macroParts = [];
      if (p) macroParts.push(`<span class="macro-p-text">${p}</span>`);
      if (c) macroParts.push(`<span class="macro-c-text">${c}</span>`);
      if (f) macroParts.push(`<span class="macro-f-text">${f}</span>`);
      
      const macrosHtml = macroParts.length > 0 ? `<span class="food-macros-tag">(${macroParts.join(' • ')})</span>` : '';
      const servingHtml = item.serving ? `<span class="food-serving-tag">• ${escapeHtml(item.serving)}</span>` : '';
      const timeHtml = item.timestamp ? `<span class="food-serving-tag">${escapeHtml(item.timestamp)}</span>` : '';

      return `
        <div class="food-item-row" data-food-id="${escapeHtml(item.id)}" data-category="${category}">
          <div class="food-main-info">
            <span class="food-item-title" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
            <div class="food-item-details">
              ${timeHtml}
              ${servingHtml}
              ${macrosHtml}
            </div>
          </div>
          
          <div class="food-cals-and-actions">
            <span class="food-calories-badge">${formatNumber(item.calories)} kcal</span>
            <button type="button" class="food-item-btn edit-btn" title="Edit entry" aria-label="Edit ${escapeHtml(item.name)}">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
              </svg>
            </button>
            <button type="button" class="food-item-btn delete-btn" title="Delete entry" aria-label="Delete ${escapeHtml(item.name)}">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /** Render Hydration Widget */
  function renderWaterTracker(glassesCount) {
    const targetGlasses = goals.water || 8;
    DOM.waterCounterBadge.textContent = `${glassesCount} / ${targetGlasses} Glasses`;
    
    const ml = glassesCount * 250;
    const targetMl = targetGlasses * 250;
    DOM.waterMlCount.textContent = `${formatNumber(ml)} ml (Goal: ${formatNumber(targetMl)} ml)`;

    let glassesHtml = '';
    for (let i = 1; i <= targetGlasses; i++) {
      const isFilled = i <= glassesCount;
      glassesHtml += `
        <div class="water-glass-icon ${isFilled ? 'filled' : ''}" data-glass-index="${i}" title="${isFilled ? 'Filled glass' : 'Empty glass'}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
          </svg>
        </div>
      `;
    }
    DOM.waterGlassesContainer.innerHTML = glassesHtml;
  }

  /** Render 7-Day Trend Bar Chart */
  function renderWeeklyTrendChart() {
    if (!DOM.weeklyChartWrapper) return;

    // Generate last 7 days ending with selected date
    const days = [];
    const target = goals.targetCalories || 2000;

    for (let i = 6; i >= 0; i--) {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - i);
      const dKey = formatDateKey(d);
      const dayData = logs[dKey];
      
      let dayCals = 0;
      if (dayData && dayData.meals) {
        ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(cat => {
          (dayData.meals[cat] || []).forEach(item => {
            dayCals += Number(item.calories) || 0;
          });
        });
      }

      days.push({
        dateObj: d,
        dateKey: dKey,
        dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        dayLabel: d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
        calories: dayCals,
        isActive: dKey === formatDateKey(currentDate),
      });
    }

    const maxChartCal = Math.max(target * 1.25, ...days.map(d => d.calories), 1000);

    const chartHtml = days.map(d => {
      const heightPct = Math.min(Math.round((d.calories / maxChartCal) * 100), 100);
      const isOver = d.calories > target;
      
      return `
        <div class="chart-day-col ${d.isActive ? 'active-day' : ''}" data-chart-date="${d.dateKey}" title="${d.dayLabel}: ${formatNumber(d.calories)} kcal">
          <div class="chart-bar-slot">
            <div class="chart-bar-fill ${isOver ? 'over-target' : ''}" style="height: ${heightPct}%;"></div>
          </div>
          <span class="chart-day-name">${d.dayName}</span>
        </div>
      `;
    }).join('');

    DOM.weeklyChartWrapper.innerHTML = chartHtml;
  }

  /** Render 1-Click Preset Food Chips */
  function renderPresetChips() {
    if (!DOM.presetChipsContainer) return;

    DOM.presetChipsContainer.innerHTML = FOOD_PRESETS.map((preset, index) => {
      return `
        <div class="preset-chip" data-preset-index="${index}" title="Click to log into ${preset.category}">
          <span class="preset-chip-emoji">${preset.emoji}</span>
          <div class="preset-chip-info">
            <span class="preset-chip-name">${escapeHtml(preset.name)}</span>
            <span class="preset-chip-cals">${preset.calories} kcal</span>
          </div>
        </div>
      `;
    }).join('');
  }

  /** Update stats in Storage Settings Modal */
  function updateStorageMetadata() {
    if (!DOM.storageDaysCountVal || !DOM.storageFoodsCountVal) return;
    const daysKeys = Object.keys(logs);
    let totalEntries = 0;

    daysKeys.forEach(k => {
      const day = logs[k];
      if (day && day.meals) {
        ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(cat => {
          totalEntries += (day.meals[cat] || []).length;
        });
      }
    });

    DOM.storageDaysCountVal.textContent = `${daysKeys.length} ${daysKeys.length === 1 ? 'day' : 'days'}`;
    DOM.storageFoodsCountVal.textContent = `${totalEntries} entries`;
  }

  // --- CRUD Food Operations ---

  /** Open modal to Add or Edit food */
  function openFoodEntryModal(category = 'breakfast', foodToEdit = null) {
    DOM.foodForm.reset();
    DOM.foodNameError.classList.remove('visible');
    DOM.caloriesError.classList.remove('visible');

    if (foodToEdit) {
      DOM.foodModalTitle.textContent = 'Edit Food Entry';
      DOM.editFoodId.value = foodToEdit.id;
      DOM.foodNameInput.value = foodToEdit.name;
      DOM.mealCategorySelect.value = category;
      DOM.caloriesInput.value = foodToEdit.calories;
      DOM.proteinInput.value = foodToEdit.protein || '';
      DOM.carbsInput.value = foodToEdit.carbs || '';
      DOM.fatInput.value = foodToEdit.fat || '';
      DOM.servingInput.value = foodToEdit.serving || '';
    } else {
      DOM.foodModalTitle.textContent = 'Add Food Entry';
      DOM.editFoodId.value = '';
      DOM.mealCategorySelect.value = category;
      DOM.caloriesInput.value = '';
      DOM.proteinInput.value = '';
      DOM.carbsInput.value = '';
      DOM.fatInput.value = '';
      DOM.servingInput.value = '';
    }

    openModal(DOM.foodModal);
    setTimeout(() => DOM.foodNameInput.focus(), 150);
  }

  /** Save Food Item from Form (Create or Update) */
  function handleFoodFormSubmit(e) {
    e.preventDefault();

    const name = DOM.foodNameInput.value.trim();
    const category = DOM.mealCategorySelect.value;
    const calories = parseFloat(DOM.caloriesInput.value);
    const protein = DOM.proteinInput.value !== '' ? parseFloat(DOM.proteinInput.value) : 0;
    const carbs = DOM.carbsInput.value !== '' ? parseFloat(DOM.carbsInput.value) : 0;
    const fat = DOM.fatInput.value !== '' ? parseFloat(DOM.fatInput.value) : 0;
    const serving = DOM.servingInput.value.trim();
    const editId = DOM.editFoodId.value;

    let hasError = false;

    if (!name) {
      DOM.foodNameError.textContent = 'Please enter a food name.';
      DOM.foodNameError.classList.add('visible');
      hasError = true;
    } else {
      DOM.foodNameError.classList.remove('visible');
    }

    if (isNaN(calories) || calories < 0) {
      DOM.caloriesError.textContent = 'Please enter valid calories.';
      DOM.caloriesError.classList.add('visible');
      hasError = true;
    } else {
      DOM.caloriesError.classList.remove('visible');
    }

    if (hasError) return;

    const dateKey = formatDateKey(currentDate);
    const dayData = getDayData(dateKey);

    if (editId) {
      // Find and update item (might have switched meal category)
      let found = false;
      ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(cat => {
        const index = (dayData.meals[cat] || []).findIndex(item => item.id === editId);
        if (index !== -1) {
          const oldItem = dayData.meals[cat][index];
          if (cat === category) {
            // Updated in same category
            dayData.meals[cat][index] = {
              ...oldItem,
              name,
              calories: Math.round(calories),
              protein: Math.round(protein * 10) / 10,
              carbs: Math.round(carbs * 10) / 10,
              fat: Math.round(fat * 10) / 10,
              serving,
            };
          } else {
            // Category changed: remove from old, add to new
            dayData.meals[cat].splice(index, 1);
            dayData.meals[category].push({
              ...oldItem,
              name,
              calories: Math.round(calories),
              protein: Math.round(protein * 10) / 10,
              carbs: Math.round(carbs * 10) / 10,
              fat: Math.round(fat * 10) / 10,
              serving,
            });
          }
          found = true;
        }
      });
      showToast(`Updated "${name}"`, 'success');
    } else {
      // Create new food entry
      const newFoodItem = {
        id: 'food_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        name,
        calories: Math.round(calories),
        protein: Math.round(protein * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10,
        serving,
        timestamp: getCurrentTimeString(),
      };

      dayData.meals[category].push(newFoodItem);
      showToast(`Logged "${name}" (${newFoodItem.calories} kcal)`, 'success');
    }

    saveLogs();
    closeModal(DOM.foodModal);
    renderApp();
  }

  /** Delete a food item */
  function deleteFoodItem(category, foodId) {
    const dateKey = formatDateKey(currentDate);
    const dayData = getDayData(dateKey);

    const items = dayData.meals[category] || [];
    const index = items.findIndex(item => item.id === foodId);

    if (index !== -1) {
      const removed = items.splice(index, 1)[0];
      saveLogs();
      renderApp();
      showToast(`Removed "${removed.name}"`, 'info');
    }
  }

  /** Quick-Add a food preset directly */
  function addPresetFood(preset) {
    const dateKey = formatDateKey(currentDate);
    const dayData = getDayData(dateKey);

    const newFoodItem = {
      id: 'food_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      name: preset.name,
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fat: preset.fat,
      serving: preset.serving,
      timestamp: getCurrentTimeString(),
    };

    dayData.meals[preset.category].push(newFoodItem);
    saveLogs();
    renderApp();
    showToast(`Quick Logged "${preset.name}" into ${preset.category}`, 'success');
  }

  // --- Goal Settings Modal Handling ---

  function openGoalModal() {
    DOM.targetCaloriesInput.value = goals.targetCalories;
    DOM.targetProteinInput.value = goals.protein;
    DOM.targetCarbsInput.value = goals.carbs;
    DOM.targetFatInput.value = goals.fat;
    DOM.targetWaterInput.value = goals.water || 8;
    openModal(DOM.goalModal);
  }

  function handleGoalFormSubmit(e) {
    e.preventDefault();

    const targetCalories = parseInt(DOM.targetCaloriesInput.value, 10) || 2000;
    const protein = parseInt(DOM.targetProteinInput.value, 10) || 150;
    const carbs = parseInt(DOM.targetCarbsInput.value, 10) || 200;
    const fat = parseInt(DOM.targetFatInput.value, 10) || 65;
    const water = parseInt(DOM.targetWaterInput.value, 10) || 8;

    saveGoals({
      targetCalories,
      protein,
      carbs,
      fat,
      water,
    });

    closeModal(DOM.goalModal);
    renderApp();
    showToast('Nutrition goals updated successfully!', 'success');
  }

  /** Auto-calculate macro split in Goal Modal */
  function applyMacroSplitPreset(splitType) {
    const cals = parseInt(DOM.targetCaloriesInput.value, 10) || 2000;
    let pRatio = 0.3, cRatio = 0.4, fRatio = 0.3;

    if (splitType === 'high-protein') {
      pRatio = 0.40;
      cRatio = 0.35;
      fRatio = 0.25;
    } else if (splitType === 'low-carb') {
      pRatio = 0.25;
      cRatio = 0.10;
      fRatio = 0.65;
    }

    DOM.targetProteinInput.value = Math.round((cals * pRatio) / 4);
    DOM.targetCarbsInput.value = Math.round((cals * cRatio) / 4);
    DOM.targetFatInput.value = Math.round((cals * fRatio) / 9);
    showToast(`Applied ${splitType} macro ratio preset`, 'info');
  }

  // --- Water / Hydration Handling ---

  function updateWaterIntake(delta) {
    const dateKey = formatDateKey(currentDate);
    const dayData = getDayData(dateKey);
    const maxGlasses = (goals.water || 8) * 2; // Allow up to 2x goal

    let current = dayData.water || 0;
    current = Math.max(0, Math.min(current + delta, maxGlasses));
    dayData.water = current;

    saveLogs();
    renderApp();
  }

  function setWaterIntake(glasses) {
    const dateKey = formatDateKey(currentDate);
    const dayData = getDayData(dateKey);
    dayData.water = Math.max(0, glasses);
    saveLogs();
    renderApp();
  }

  // --- Data Management & Backup Operations ---

  function exportDiaryData() {
    const dataToExport = {
      version: 1,
      exportedAt: new Date().toISOString(),
      goals: goals,
      logs: logs,
    };

    const jsonStr = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `caloritrack_backup_${formatDateKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Diary data exported successfully!', 'success');
  }

  function importDiaryData(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const imported = JSON.parse(e.target.result);
        if (imported && (imported.logs || imported.goals)) {
          if (imported.goals) {
            goals = Object.assign({}, DEFAULT_GOALS, imported.goals);
            localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
          }
          if (imported.logs) {
            logs = imported.logs;
            localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
          }
          renderApp();
          closeModal(DOM.dataModal);
          showToast('Diary successfully restored from backup!', 'success');
        } else {
          showToast('Invalid backup file format.', 'error');
        }
      } catch (err) {
        console.error('Import parse error:', err);
        showToast('Could not read JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  }

  function clearCurrentDayLog() {
    const dateKey = formatDateKey(currentDate);
    if (!logs[dateKey]) {
      showToast('Day is already empty.', 'info');
      return;
    }

    if (confirm(`Are you sure you want to clear all logged food and water for ${formatHumanDate(currentDate)}?`)) {
      delete logs[dateKey];
      saveLogs();
      renderApp();
      closeModal(DOM.dataModal);
      showToast(`Cleared diary for ${formatHumanDate(currentDate)}`, 'info');
    }
  }

  function wipeAllData() {
    if (confirm('⚠️ WARNING: This will delete ALL logged meals, history, and goals permanently. Continue?')) {
      if (confirm('Are you absolutely certain? This cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEYS.LOGS);
        localStorage.removeItem(STORAGE_KEYS.GOALS);
        logs = {};
        goals = Object.assign({}, DEFAULT_GOALS);
        renderApp();
        closeModal(DOM.dataModal);
        showToast('All diary data has been reset.', 'warning');
      }
    }
  }

  function loadSampleDayData() {
    const dateKey = formatDateKey(currentDate);
    logs[dateKey] = JSON.parse(JSON.stringify(SAMPLE_DAY_DATA));
    saveLogs();
    renderApp();
    showToast(`Loaded sample nutrition day for ${formatHumanDate(currentDate)}!`, 'success');
  }

  // --- Event Listeners Setup ---

  function setupEventListeners() {
    // 1. Date Navigation
    DOM.prevDayBtn.addEventListener('click', () => {
      currentDate.setDate(currentDate.getDate() - 1);
      renderApp();
    });

    DOM.nextDayBtn.addEventListener('click', () => {
      currentDate.setDate(currentDate.getDate() + 1);
      renderApp();
    });

    DOM.todayBtn.addEventListener('click', () => {
      currentDate = new Date();
      renderApp();
    });

    DOM.datePickerTrigger.addEventListener('click', () => {
      if (typeof DOM.datePickerInput.showPicker === 'function') {
        DOM.datePickerInput.showPicker();
      } else {
        DOM.datePickerInput.focus();
      }
    });

    DOM.datePickerInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split('-');
        if (parts.length === 3) {
          currentDate = new Date(parts[0], parts[1] - 1, parts[2]);
          renderApp();
        }
      }
    });

    // 2. Add Meal Buttons in categories
    document.querySelectorAll('[data-add-meal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-add-meal');
        openFoodEntryModal(category);
      });
    });

    DOM.globalAddFoodBtn.addEventListener('click', () => {
      openFoodEntryModal('breakfast');
    });

    // 3. Food Item Edit / Delete Delegation inside meal cards
    ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(category => {
      const container = DOM[`${category}ItemsList`];
      if (container) {
        container.addEventListener('click', (e) => {
          const row = e.target.closest('.food-item-row');
          if (!row) return;

          const foodId = row.getAttribute('data-food-id');
          const deleteBtn = e.target.closest('.delete-btn');
          const editBtn = e.target.closest('.edit-btn');

          if (deleteBtn) {
            deleteFoodItem(category, foodId);
          } else if (editBtn) {
            const dateKey = formatDateKey(currentDate);
            const dayData = getDayData(dateKey);
            const foodItem = (dayData.meals[category] || []).find(item => item.id === foodId);
            if (foodItem) {
              openFoodEntryModal(category, foodItem);
            }
          }
        });
      }
    });

    // 4. Food Modal Actions
    DOM.foodForm.addEventListener('submit', handleFoodFormSubmit);
    DOM.closeFoodModalBtn.addEventListener('click', () => closeModal(DOM.foodModal));
    DOM.cancelFoodModalBtn.addEventListener('click', () => closeModal(DOM.foodModal));

    // Auto-calculate calories button in modal: (P*4 + C*4 + F*9)
    DOM.calcCalsFromMacrosBtn.addEventListener('click', () => {
      const p = parseFloat(DOM.proteinInput.value) || 0;
      const c = parseFloat(DOM.carbsInput.value) || 0;
      const f = parseFloat(DOM.fatInput.value) || 0;
      const computed = Math.round((p * 4) + (c * 4) + (f * 9));
      DOM.caloriesInput.value = computed;
      showToast(`Calculated: ${computed} kcal from macros`, 'info');
    });

    // 5. Goal Modal Actions
    DOM.openGoalModalBtn.addEventListener('click', openGoalModal);
    DOM.closeGoalModalBtn.addEventListener('click', () => closeModal(DOM.goalModal));
    DOM.cancelGoalModalBtn.addEventListener('click', () => closeModal(DOM.goalModal));
    DOM.goalForm.addEventListener('submit', handleGoalFormSubmit);

    // Goal Macro Split Presets
    document.querySelectorAll('.macro-preset-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const split = btn.getAttribute('data-split');
        applyMacroSplitPreset(split);
      });
    });

    // 6. Data & Settings Modal
    DOM.openDataModalBtn.addEventListener('click', () => {
      updateStorageMetadata();
      openModal(DOM.dataModal);
    });
    DOM.closeDataModalBtn.addEventListener('click', () => closeModal(DOM.dataModal));
    DOM.closeDataModalFooterBtn.addEventListener('click', () => closeModal(DOM.dataModal));
    DOM.exportDataBtn.addEventListener('click', exportDiaryData);
    DOM.importFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        importDiaryData(e.target.files[0]);
      }
    });
    DOM.modalClearTodayBtn.addEventListener('click', clearCurrentDayLog);
    DOM.clearTodayBtn.addEventListener('click', clearCurrentDayLog);
    DOM.resetAllDataBtn.addEventListener('click', wipeAllData);
    DOM.loadSampleDataBtn.addEventListener('click', loadSampleDayData);

    // 7. Quick Presets 1-Click delegation
    DOM.presetChipsContainer.addEventListener('click', (e) => {
      const chip = e.target.closest('.preset-chip');
      if (!chip) return;
      const index = parseInt(chip.getAttribute('data-preset-index'), 10);
      if (!isNaN(index) && FOOD_PRESETS[index]) {
        addPresetFood(FOOD_PRESETS[index]);
      }
    });

    // 8. Water Controls
    DOM.waterMinusBtn.addEventListener('click', () => updateWaterIntake(-1));
    DOM.waterPlusBtn.addEventListener('click', () => updateWaterIntake(1));
    DOM.waterGlassesContainer.addEventListener('click', (e) => {
      const glass = e.target.closest('.water-glass-icon');
      if (!glass) return;
      const index = parseInt(glass.getAttribute('data-glass-index'), 10);
      const dateKey = formatDateKey(currentDate);
      const currentWater = (logs[dateKey] && logs[dateKey].water) || 0;
      
      // If clicking the currently active glass count, toggle it down by 1
      if (index === currentWater) {
        setWaterIntake(index - 1);
      } else {
        setWaterIntake(index);
      }
    });

    // 9. 7-Day Chart click to navigate date
    DOM.weeklyChartWrapper.addEventListener('click', (e) => {
      const col = e.target.closest('.chart-day-col');
      if (!col) return;
      const dateStr = col.getAttribute('data-chart-date');
      if (dateStr) {
        const parts = dateStr.split('-');
        currentDate = new Date(parts[0], parts[1] - 1, parts[2]);
        renderApp();
      }
    });

    // 10. Close modals on backdrop click or ESC key
    [DOM.foodModal, DOM.goalModal, DOM.dataModal].forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeModal(modal);
        }
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(DOM.foodModal);
        closeModal(DOM.goalModal);
        closeModal(DOM.dataModal);
      }
    });
  }

  // --- Initialize Application ---
  function init() {
    renderPresetChips();
    setupEventListeners();
    
    // If first time visit with zero logs, pre-populate today with sample data so user immediately sees a gorgeous UI!
    const todayKey = formatDateKey(currentDate);
    if (Object.keys(logs).length === 0) {
      logs[todayKey] = JSON.parse(JSON.stringify(SAMPLE_DAY_DATA));
      saveLogs();
    }

    renderApp();
  }

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
