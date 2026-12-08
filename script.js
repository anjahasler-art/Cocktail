// =========================================================
// 1. HTML-ELEMENTE REFERENZIEREN
// =========================================================
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');

const btnLangDE = document.getElementById('btnLangDE');
const btnLangEN = document.getElementById('btnLangEN');

const searchType = document.getElementById('searchType');
const groupName = document.getElementById('groupName');
const groupIngredient = document.getElementById('groupIngredient');
const groupAlcohol = document.getElementById('groupAlcohol');
const alcoholFilter = document.getElementById('alcoholFilter');

const inputName = document.getElementById('inputName');
const inputIngredient = document.getElementById('inputIngredient');
const feedbackText = document.getElementById('feedbackText');

const resultsSelect = document.getElementById('resultsSelect');
const resultsCountLabel = document.getElementById('resultsCountLabel');
const recipeResult = document.getElementById('recipeResult');

const btnStep1 = document.getElementById('btnStep1');
const btnStep2 = document.getElementById('btnStep2');
const btnBackTo1 = document.getElementById('btnBackTo1');
const btnBackTo2 = document.getElementById('btnBackTo2');

const normalStep3Buttons = document.getElementById('normalStep3Buttons');
const randomStep3Buttons = document.getElementById('randomStep3Buttons');
const btnAnotherRandom = document.getElementById('btnAnotherRandom');
const btnBackToStartFromRandom = document.getElementById('btnBackToStartFromRandom');

// E6 / E8: Modal- & Tooltip-Elemente referenzieren
const unitModal = document.getElementById('unitModal');
const btnOpenUnitModal = document.getElementById('btnOpenUnitModal');
const btnCloseUnitModal = document.getElementById('btnCloseUnitModal');
const tooltipTriggers = document.querySelectorAll('.tooltip-trigger');

// Globale Variablen
let currentLang = 'de';
let allFetchedDrinks = [];
let currentDisplayedDrink = null;
let cachedFullDatabase = null;

// Zwischenspeicher (Cache) für bereits übersetzte Begriffe & Sätze
const translationCache = {};


// =========================================================
// E8 KOMPONENTE 1: TOOLTIP PER JAVASCRIPT STEUERN (MOBILE & KLICK)
// =========================================================
tooltipTriggers.forEach(trigger => {
  trigger.setAttribute('aria-expanded', 'false');

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const wrapper = trigger.closest('.tooltip-wrapper');
    const isOpen = wrapper.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });
});

// Tooltip schliessen bei Klick ausserhalb
document.addEventListener('click', (e) => {
  if (!e.target.closest('.tooltip-wrapper')) {
    document.querySelectorAll('.tooltip-wrapper.open').forEach(wrapper => {
      wrapper.classList.remove('open');
      const btn = wrapper.querySelector('.tooltip-trigger');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }
});


// =========================================================
// E6 / E8 KOMPONENTE 3: MODAL ÖFFNEN & SCHLIESSEN
// =========================================================
btnOpenUnitModal.addEventListener('click', () => {
  unitModal.classList.remove('hidden');
});

btnCloseUnitModal.addEventListener('click', () => {
  unitModal.classList.add('hidden');
});

// Schliessen bei Klick auf den dunklen Hintergrund
unitModal.addEventListener('click', (e) => {
  if (e.target === unitModal) {
    unitModal.classList.add('hidden');
  }
});

// Schliessen mit ESC-Taste (Modal & Tooltips)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!unitModal.classList.contains('hidden')) {
      unitModal.classList.add('hidden');
    }
    document.querySelectorAll('.tooltip-wrapper.open').forEach(wrapper => {
      wrapper.classList.remove('open');
      const btn = wrapper.querySelector('.tooltip-trigger');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }
});


// =========================================================
// 2. SPRACHUMSCHALTUNG (DE / EN) - IMMER VERFÜGBAR
// =========================================================
const translations = {
  de: {
    homeLink: '← Startseite',
    step1Title: 'Schritt 1: Suche',
    searchTooltip: 'Wähle „Cocktailname“ für bekannte Drinks, „Hauptzutat“ für Vorräte oder „Random“ für eine Überraschung.',
    labelSearchType: 'Suchen nach:',
    optName: 'Cocktailname',
    optIngredient: 'Hauptzutat',
    optRandom: '🎲 Random Cocktail',
    labelName: 'Name:',
    labelIngredient: 'Zutat:',
    hintText: 'Buchstaben und Zahlen sind gültig (2–30 Zeichen).',
    labelAlcohol: 'Alkoholgehalt:',
    optAll: 'Alle anzeigen',
    optAlcoholic: 'Mit Alkohol',
    optNonAlcoholic: 'Alkoholfrei',
    btnNext: 'Weiter',
    step2Title: 'Schritt 2: Cocktail auswählen',
    selectDefault: '-- Bitte Cocktail wählen --',
    btnBack: 'Zurück',
    btnShowRecipe: 'Rezept anzeigen',
    step3Title: 'Schritt 3: Rezept',
    btnUnitInfo: '📏 Einheiten-Info',
    modalTitle: '📏 Barkeeper-Umrechnung',
    modalDesc: 'Internationale Cocktail-Rezepte verwenden oft US-Einheiten. Auf Deutsch rechnet unsere App diese automatisch für dich um:',
    glassTitle: 'Benötigtes Glas:',
    ingredientsTitle: 'Zutaten:',
    instructionsTitle: 'Schritt-für-Schritt Anleitung:',
    btnAnotherRandom: '🎲 Anderer Cocktail',
    btnNewSearch: 'Neue Suche',
    errRandomLoad: '❌ Fehler beim Laden des Zufalls-Cocktails.',
    errNotFoundCocktail: '❌ Cocktail existiert nicht.',
    errNotFoundIngredient: '❌ Zutat existiert nicht.',
    errFetchData: '❌ Fehler beim Abfragen der Daten.',
    errSelectCocktail: 'Bitte wähle einen Cocktail aus.',
    errRecipeLoad: 'Fehler beim Laden des Rezepts.'
  },
  en: {
    homeLink: '← Home',
    step1Title: 'Step 1: Search',
    searchTooltip: 'Choose "Cocktail Name" for specific drinks, "Main Ingredient" for what you have at home, or "Random" for a surprise.',
    labelSearchType: 'Search by:',
    optName: 'Cocktail Name',
    optIngredient: 'Main Ingredient',
    optRandom: '🎲 Random Cocktail',
    labelName: 'Name:',
    labelIngredient: 'Ingredient:',
    hintText: 'Letters and numbers are valid (2–30 characters).',
    labelAlcohol: 'Alcohol content:',
    optAll: 'Show all',
    optAlcoholic: 'Alcoholic',
    optNonAlcoholic: 'Non-Alcoholic',
    btnNext: 'Next',
    step2Title: 'Step 2: Choose Cocktail',
    selectDefault: '-- Please select a cocktail --',
    btnBack: 'Back',
    btnShowRecipe: 'Show Recipe',
    step3Title: 'Step 3: Recipe',
    btnUnitInfo: '📏 Unit Guide',
    modalTitle: '📏 Bartender Unit Guide',
    modalDesc: 'International cocktail recipes often use US measurements. When switched to German, our app converts them automatically:',
    glassTitle: 'Required Glass:',
    ingredientsTitle: 'Ingredients:',
    instructionsTitle: 'Step-by-Step Instructions:',
    btnAnotherRandom: '🎲 Another Cocktail',
    btnNewSearch: 'New Search',
    errRandomLoad: '❌ Error loading random cocktail.',
    errNotFoundCocktail: '❌ Cocktail does not exist.',
    errNotFoundIngredient: '❌ Ingredient does not exist.',
    errFetchData: '❌ Error fetching data.',
    errSelectCocktail: 'Please select a cocktail.',
    errRecipeLoad: 'Error loading recipe.'
  }
};

function setLanguage(lang) {
currentLang = lang;

  // NEU: Alte Fehlermeldung beim Sprachwechsel zurücksetzen
  feedbackText.textContent = '';
  feedbackText.className = '';

  btnLangDE.classList.toggle('active', lang === 'de');
  btnLangEN.classList.toggle('active', lang === 'en');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  if (allFetchedDrinks.length > 0) {
    updateResultsDropdown(allFetchedDrinks);
  }

  if (!step3.classList.contains('hidden') && currentDisplayedDrink) {
    renderRecipe(currentDisplayedDrink);
  }
}

btnLangDE.addEventListener('click', () => setLanguage('de'));
btnLangEN.addEventListener('click', () => setLanguage('en'));

// Übersetzt Texte zwischen DE und EN (inkl. lokalem Cache für 0 ms Wartezeit bei Wiederholung)
async function translateText(text, langPair) {
  if (!text || text.trim() === '') return '';

  const cacheKey = `${langPair}:${text.trim()}`;
  if (translationCache[cacheKey]) {
    return translationCache[cacheKey];
  }

  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`);
    const data = await res.json();
    const translated = data.responseData.translatedText || text;
    translationCache[cacheKey] = translated;
    return translated;
  } catch (e) {
    return text;
  }
}

// Rechnet englische Einheiten (oz, tsp, tbsp, cup, shot, cl, pint, etc.) in metrische Einheiten (ml, TL, EL) um
// UND übersetzt typische Barkeeper-Mengen direkt lokal (spart einen kompletten API-Aufruf!)
function convertToMetric(amountStr) {
  if (!amountStr) return '';

  const parseNumber = (numStr) => {
    const parts = numStr.trim().split(/\s+/);
    let total = 0;
    for (const part of parts) {
      if (part.includes('/')) {
        const [num, den] = part.split('/');
        if (Number(den) !== 0) total += Number(num) / Number(den);
      } else {
        total += Number(part.replace(',', '.'));
      }
    }
    return total;
  };

  let result = amountStr.replace(
    /(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)\s*(fl\.?\s*oz|oz|ounces?|tsp|teaspoons?|tbsp|tablespoons?|cups?|shots?|pints?|quarts?|cl)\b/gi,
    (match, numStr, unit) => {
      const val = parseNumber(numStr);
      if (isNaN(val)) return match;

      const u = unit.toLowerCase().replace(/\./g, '').replace(/\s+/g, '');
      if (u === 'oz' || u === 'floz' || u === 'ounce' || u === 'ounces') {
        return `${Math.round(val * 30)} ml`;
      }
      if (u === 'cl') {
        return `${Math.round(val * 10)} ml`;
      }
      if (u === 'tsp' || u === 'teaspoon' || u === 'teaspoons') {
        return `${Math.round(val * 5)} ml (${val} TL)`;
      }
      if (u === 'tbsp' || u === 'tablespoon' || u === 'tablespoons') {
        return `${Math.round(val * 15)} ml (${val} EL)`;
      }
      if (u === 'cup' || u === 'cups') {
        return `${Math.round(val * 240)} ml`;
      }
      if (u === 'shot' || u === 'shots') {
        return `${Math.round(val * 45)} ml`;
      }
      if (u === 'pint' || u === 'pints') {
        return `${Math.round(val * 473)} ml`;
      }
      if (u === 'quart' || u === 'quarts') {
        return `${Math.round(val * 946)} ml`;
      }
      return match;
    }
  );

  // Häufige englische Mengenangaben direkt lokal ins Deutsche übersetzen
  result = result
    .replace(/\bdashes\b/gi, 'Spritzer')
    .replace(/\bdash\b/gi, 'Spritzer')
    .replace(/\bsplashes\b/gi, 'Schuss')
    .replace(/\bsplash\b/gi, 'Schuss')
    .replace(/\bpinches\b/gi, 'Prisen')
    .replace(/\bpinch\b/gi, 'Prise')
    .replace(/\bdrops\b/gi, 'Tropfen')
    .replace(/\bdrop\b/gi, 'Tropfen')
    .replace(/\bjuice of\b/gi, 'Saft von')
    .replace(/\btop with\b/gi, 'auffüllen mit')
    .replace(/\bparts\b/gi, 'Teile')
    .replace(/\bpart\b/gi, 'Teil');

  return result;
}


// =========================================================
// 3. REGULÄRE AUSDRÜCKE & VALIDIERUNG (E2)
// =========================================================
const regexInput = /^[a-zA-Z0-9äöüÄÖÜßàáâèéê\s-]{2,30}$/;

searchType.addEventListener('change', () => {
  const mode = searchType.value;

  if (mode === 'name') {
    groupName.classList.remove('hidden');
    groupIngredient.classList.add('hidden');
    groupAlcohol.classList.remove('hidden');
  } else if (mode === 'ingredient') {
    groupIngredient.classList.remove('hidden');
    groupName.classList.add('hidden');
    groupAlcohol.classList.remove('hidden');
  } else if (mode === 'random') {
    groupName.classList.add('hidden');
    groupIngredient.classList.add('hidden');
    groupAlcohol.classList.add('hidden');
  }
  resetValidation();
});

inputName.addEventListener('input', () => validate(inputName));
inputIngredient.addEventListener('input', () => validate(inputIngredient));

function validate(inputField) {
  const text = inputField.value.trim();

  if (text.length === 0) {
    inputField.className = '';
    inputField.setAttribute('aria-invalid', 'false');
    feedbackText.textContent = '';
    feedbackText.className = '';
    return false;
  }

  if (text.length < 2 || text.length > 30) {
    inputField.className = 'invalid';
    inputField.setAttribute('aria-invalid', 'true');
    feedbackText.textContent = currentLang === 'de' 
      ? '❌ Eingabe muss zwischen 2 und 30 Zeichen lang sein.' 
      : '❌ Input must be between 2 and 30 characters.';
    feedbackText.className = 'text-error';
    return false;
  }

  if (!regexInput.test(text)) {
    inputField.className = 'invalid';
    inputField.setAttribute('aria-invalid', 'true');
    feedbackText.textContent = currentLang === 'de' 
      ? '❌ Nur Buchstaben und Zahlen sind gültig.' 
      : '❌ Only letters and numbers are valid.';
    feedbackText.className = 'text-error';
    return false;
  }

  inputField.className = 'valid';
  inputField.setAttribute('aria-invalid', 'false');
  feedbackText.textContent = currentLang === 'de' ? '✓ Eingabe gültig' : '✓ Valid input';
  feedbackText.className = 'text-success';
  return true;
}

function resetValidation() {
  inputName.value = '';
  inputIngredient.value = '';
  inputName.className = '';
  inputIngredient.className = '';
  inputName.setAttribute('aria-invalid', 'false');
  inputIngredient.setAttribute('aria-invalid', 'false');
  feedbackText.textContent = '';
  feedbackText.className = '';
}


// =========================================================
// 4. HILFSFUNKTIONEN: SCHNELLES ZUTATEN-WÖRTERBUCH & DATENBANK
// =========================================================
const ingredientDictionary = {
  'zitrone': 'lemon',
  'zitronensaft': 'lemon juice',
  'limette': 'lime',
  'limettensaft': 'lime juice',
  'erdbeere': 'strawberry',
  'erdbeeren': 'strawberries',
  'minze': 'mint',
  'pfefferminze': 'mint',
  'orangensaft': 'orange juice',
  'orange': 'orange',
  'apfelsaft': 'apple juice',
  'apfel': 'apple',
  'ananas': 'pineapple',
  'ananassaft': 'pineapple juice',
  'sahne': 'cream',
  'schlagrahm': 'heavy cream',
  'rahm': 'cream',
  'milch': 'milk',
  'kokosmilch': 'coconut milk',
  'kokos': 'coconut',
  'zucker': 'sugar',
  'zuckersirup': 'sugar syrup',
  'honig': 'honey',
  'eis': 'ice',
  'wasser': 'water',
  'mineralwasser': 'soda water',
  'kaffee': 'coffee',
  'ei': 'egg',
  'eiweiss': 'egg white',
  'zimt': 'cinnamon',
  'ingwer': 'ginger',
  'pfirsich': 'peach',
  'kirsche': 'cherry',
  'banane': 'banana',
  'himbeere': 'raspberry',
  'himbeeren': 'raspberries',
  'blaubeere': 'blueberry',
  'heidelbeere': 'blueberry',
  'wassermelone': 'watermelon',
  'gurke': 'cucumber',
  'basilikum': 'basil'
};

async function getAllCocktailsFromAPI() {
  if (cachedFullDatabase) return cachedFullDatabase;

  // Prüfen, ob die Datenbank schon im Browser-Speicher (sessionStorage) liegt
  const savedDB = sessionStorage.getItem('cocktailFullDB');
  if (savedDB) {
    cachedFullDatabase = JSON.parse(savedDB);
    return cachedFullDatabase;
  }

  const chars = 'abcdefghijklmnopqrstuvwxyz123456789'.split('');
  const requests = chars.map(char =>
    fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?f=${char}`)
      .then(res => res.json())
      .catch(() => ({ drinks: null }))
  );

  const results = await Promise.all(requests);
  const allDrinks = [];

  results.forEach(res => {
    if (res.drinks && Array.isArray(res.drinks)) {
      allDrinks.push(...res.drinks);
    }
  });

  cachedFullDatabase = allDrinks;
  try {
    sessionStorage.setItem('cocktailFullDB', JSON.stringify(allDrinks));
  } catch (e) {
    console.log('error session cache');// Ignorieren, falls Speicher voll ist
  }
  return allDrinks;
}


// =========================================================
// 5. RANDOM COCKTAIL FUNKTION
// =========================================================
async function loadRandomCocktail() {
  try {
    const response = await fetch('https://www.thecocktaildb.com/api/json/v1/1/random.php');
    const data = await response.json();
    const randomDrink = data.drinks[0];

    normalStep3Buttons.classList.add('hidden');
    randomStep3Buttons.classList.remove('hidden');

    step1.classList.add('hidden');
    step3.classList.remove('hidden');
    await renderRecipe(randomDrink);
  } catch (error) {
    feedbackText.textContent = '❌ Fehler beim Laden des Zufalls-Cocktails.';
    feedbackText.className = 'text-error';
  }
}

btnAnotherRandom.addEventListener('click', loadRandomCocktail);


// =========================================================
// 6. SCHRITT 1 -> SCHRITT 2 (SUCHE NACH NAME ODER HAUPTZUTAT)
// =========================================================
btnStep1.addEventListener('click', async () => {
  const mode = searchType.value;

  if (mode === 'random') {
    await loadRandomCocktail();
    return;
  }

  normalStep3Buttons.classList.remove('hidden');
  randomStep3Buttons.classList.add('hidden');

  const isNameMode = mode === 'name';
  const currentInput = isNameMode ? inputName : inputIngredient;

  if (!validate(currentInput)) return;

  const query = currentInput.value.trim();
  const selectedAlcohol = alcoholFilter.value;

  try {
    let drinks = [];

    if (isNameMode) {
      const response = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (data.drinks && Array.isArray(data.drinks)) {
        drinks = data.drinks;
      }
    } else {
      const searchLower = query.toLowerCase();
      let searchEnglishLower = ingredientDictionary[searchLower] || searchLower;

      if (currentLang === 'de' && !ingredientDictionary[searchLower]) {
        feedbackText.textContent = '⏳ Übersetze Zutat & suche Rezepte...';
        feedbackText.className = '';
        const translatedQuery = await translateText(query, 'de|en');
        searchEnglishLower = translatedQuery.toLowerCase().trim();
      } else {
        feedbackText.textContent = currentLang === 'de' ? '⏳ Suche Rezepte...' : '⏳ Searching recipes...';
        feedbackText.className = '';
      }

      const fastRes = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(searchEnglishLower)}`);
      const fastData = await fastRes.json();

      if (fastData.drinks && Array.isArray(fastData.drinks)) {
        if (selectedAlcohol !== 'all') {
          const allDrinks = await getAllCocktailsFromAPI();
          const validIds = new Set(fastData.drinks.map(d => d.idDrink));
          drinks = allDrinks.filter(d => validIds.has(d.idDrink));
        } else {
          drinks = fastData.drinks;
        }
      } else {
        const allDrinks = await getAllCocktailsFromAPI();
        drinks = allDrinks.filter(drink => {
          for (let i = 1; i <= 15; i++) {
            const ing = drink[`strIngredient${i}`];
            if (ing) {
              const ingLower = ing.toLowerCase();
              if (ingLower.includes(searchLower) || ingLower.includes(searchEnglishLower)) {
                return true;
              }
            }
          }
          return false;
        });
      }
    }

    if (drinks.length === 0) {
      feedbackText.textContent = isNameMode
        ? translations[currentLang].errNotFoundCocktail
        : translations[currentLang].errNotFoundIngredient;
      feedbackText.className = 'text-error';
      currentInput.className = 'invalid';
      currentInput.setAttribute('aria-invalid', 'true');
      return;
    }

    if (selectedAlcohol !== 'all') {
      const targetAlcohol = selectedAlcohol === 'Alcoholic' ? 'Alcoholic' : 'Non alcoholic';
      drinks = drinks.filter(d => d.strAlcoholic === targetAlcohol);
    }

    if (drinks.length === 0) {
      feedbackText.textContent = currentLang === 'de' 
        ? '❌ Keine Cocktails mit diesem Filter gefunden.' 
        : '❌ No cocktails found with this filter.';
      feedbackText.className = 'text-error';
      return;
    }

    feedbackText.textContent = '';

    drinks.sort((a, b) => a.strDrink.localeCompare(b.strDrink));

    allFetchedDrinks = drinks;
    updateResultsDropdown(allFetchedDrinks);

    step1.classList.add('hidden');
    step2.classList.remove('hidden');

  } catch (error) {
    feedbackText.textContent = translations[currentLang].errFetchData;
    feedbackText.className = 'text-error';
  }
});

// =========================================================
// 7. SCHRITT 2: ALLE COCKTAILS IM DROPDOWN ANZEIGEN
// =========================================================
function updateResultsDropdown(drinksList) {
  resultsSelect.innerHTML = `<option value="">${translations[currentLang].selectDefault}</option>`;

  resultsCountLabel.textContent = currentLang === 'de'
    ? `Ergebnisliste (${drinksList.length} Cocktails gefunden):`
    : `Results (${drinksList.length} cocktails found):`;

  drinksList.forEach(drink => {
    const option = document.createElement('option');
    option.value = drink.idDrink;
    option.textContent = drink.strDrink;
    resultsSelect.appendChild(option);
  });
}


// =========================================================
// 8. SCHRITT 2 -> SCHRITT 3 (REZEPT MIT PARALLELER ÜBERSETZUNG & NUMMERIERUNG)
// =========================================================
btnStep2.addEventListener('click', async () => {
  const drinkId = resultsSelect.value;

  if (!drinkId) {
    alert(currentLang === 'de' ? 'Bitte wähle einen Cocktail aus.' : 'Please select a cocktail.');
    return;
  }

  try {
    let drink = allFetchedDrinks.find(d => d.idDrink === drinkId);
    if (!drink || !drink.strInstructions) {
      const response = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${drinkId}`);
      const data = await response.json();
      drink = data.drinks[0];
    }

    step2.classList.add('hidden');
    step3.classList.remove('hidden');
    await renderRecipe(drink);
  } catch (error) {
    alert('Fehler beim Laden des Rezepts.');
  }
});

async function renderRecipe(drink) {
  currentDisplayedDrink = drink;

  if (currentLang === 'de') {
    recipeResult.innerHTML = '<p>⏳ Rezept wird geladen und übersetzt...</p>';
  }

  let rawIngredients = [];
  for (let i = 1; i <= 15; i++) {
    const ingredient = drink[`strIngredient${i}`];
    const measure = drink[`strMeasure${i}`];

    if (ingredient && ingredient.trim() !== '') {
      const amount = measure ? measure.trim() : '';
      rawIngredients.push({ amount, name: ingredient.trim() });
    }
  }

  let glassText = drink.strGlass || 'Standard';
  let instructionText = drink.strInstructions || '';

  if (currentLang === 'de') {
    // Mengenangaben direkt lokal umrechnen & übersetzen (kein API-Request nötig)
    rawIngredients.forEach(item => {
      item.amount = convertToMetric(item.amount);
    });

    const hasGermanInstructions = drink.strInstructionsDE && drink.strInstructionsDE.trim() !== '';
    const namesToTranslate = rawIngredients.map(item => item.name).join(' | ');

    // Alle nötigen deutschen Übersetzungen GLEICHZEITIG (parallel) statt nacheinander abrufen!
    const [translatedGlass, translatedInstructions, translatedNamesRaw] = await Promise.all([
      translateText(glassText, 'en|de'),
      hasGermanInstructions ? Promise.resolve(drink.strInstructionsDE) : translateText(instructionText, 'en|de'),
      rawIngredients.length > 0 ? translateText(namesToTranslate, 'en|de') : Promise.resolve('')
    ]);

    glassText = translatedGlass;
    instructionText = translatedInstructions;

    if (rawIngredients.length > 0 && translatedNamesRaw) {
      const translatedNames = translatedNamesRaw.split('|').map(s => s.trim());
      rawIngredients.forEach((item, index) => {
        if (translatedNames[index]) {
          item.name = translatedNames[index];
        }
      });
    }
  }

  const ingredientsHTML = rawIngredients
    .map(item => `<li><strong>${item.amount}</strong> ${item.name}</li>`)
    .join('');

  const stepsArray = instructionText
    .split('.')
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 0);

  const stepsListHTML = stepsArray
    .map(step => `<li>${step}.</li>`)
    .join('');

  recipeResult.innerHTML = `
    <div class="recipe-card">
      <h3>${drink.strDrink}</h3>
      <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}">

      <div class="glass-info">
        ${translations[currentLang].glassTitle} ${glassText}
      </div>

      <h4>${translations[currentLang].ingredientsTitle}</h4>
      <ul class="ingredients-list">
        ${ingredientsHTML}
      </ul>

      <h4>${translations[currentLang].instructionsTitle}</h4>
      <ol class="instruction-list">
        ${stepsListHTML}
      </ol>
    </div>
  `;
}


// =========================================================
// 9. ZURÜCK-BUTTONS
// =========================================================
btnBackTo1.addEventListener('click', () => {
  step2.classList.add('hidden');
  step1.classList.remove('hidden');
});

btnBackTo2.addEventListener('click', () => {
  step3.classList.add('hidden');
  step2.classList.remove('hidden');
});

btnBackToStartFromRandom.addEventListener('click', () => {
  step3.classList.add('hidden');
  step1.classList.remove('hidden');
});

document.getElementById('btnNewSearchFromRecipe').addEventListener('click', () => {
  step3.classList.add('hidden');
  step1.classList.remove('hidden');
});