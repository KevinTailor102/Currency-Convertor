const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from-currency");
const toSelect = document.getElementById("to-currency");
const form = document.getElementById("converter-form");
const swapBtn = document.getElementById("swap-btn");
const resultText = document.getElementById("result-text");
const rateText = document.getElementById("rate-text");
const updatedText = document.getElementById("updated-text");
const statusText = document.getElementById("status-text");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");

const HISTORY_KEY = "flowrate.history";
const RATE_CACHE_KEY = "flowrate.rateCache";
const MAX_HISTORY_ITEMS = 6;

const LIVE_API_BASE = "https://open.er-api.com/v6/latest";

const fallbackCurrencies = {
    USD: "US Dollar",
    EUR: "Euro",
    INR: "Indian Rupee",
    GBP: "British Pound",
    JPY: "Japanese Yen",
    AUD: "Australian Dollar",
    CAD: "Canadian Dollar",
    CHF: "Swiss Franc",
    CNY: "Chinese Yuan",
    SGD: "Singapore Dollar",
    NZD: "New Zealand Dollar",
    SEK: "Swedish Krona",
    NOK: "Norwegian Krone",
    DKK: "Danish Krone",
    AED: "UAE Dirham",
    BRL: "Brazilian Real",
    ZAR: "South African Rand",
    MXN: "Mexican Peso",
    KRW: "South Korean Won",
    TRY: "Turkish Lira",
    PLN: "Polish Zloty",
    HUF: "Hungarian Forint",
    CZK: "Czech Koruna",
    ILS: "Israeli New Shekel",
    SAR: "Saudi Riyal",
    THB: "Thai Baht",
    MYR: "Malaysian Ringgit",
    IDR: "Indonesian Rupiah",
    PHP: "Philippine Peso",
    VND: "Vietnamese Dong",
    PKR: "Pakistani Rupee",
    BDT: "Bangladeshi Taka",
    EGP: "Egyptian Pound",
    NGN: "Nigerian Naira",
    GHS: "Ghanaian Cedi",
    KES: "Kenyan Shilling",
    CLP: "Chilean Peso",
    COP: "Colombian Peso",
    ARS: "Argentine Peso",
    RUB: "Russian Ruble",
    QAR: "Qatari Riyal",
    KWD: "Kuwaiti Dinar",
    OMR: "Omani Rial",
    BHD: "Bahraini Dinar",
    JOD: "Jordanian Dinar",
    MAD: "Moroccan Dirham",
    TND: "Tunisian Dinar",
    DZD: "Algerian Dinar",
    RON: "Romanian Leu",
    RSD: "Serbian Dinar",
    HRK: "Croatian Kuna",
    ISK: "Icelandic Krona"
};

const currencyToCountry = {
    USD: "US",
    EUR: "EU",
    INR: "IN",
    GBP: "GB",
    JPY: "JP",
    AUD: "AU",
    CAD: "CA",
    CHF: "CH",
    CNY: "CN",
    SGD: "SG",
    NZD: "NZ",
    SEK: "SE",
    NOK: "NO",
    DKK: "DK",
    AED: "AE",
    BRL: "BR",
    ZAR: "ZA",
    MXN: "MX",
    KRW: "KR",
    TRY: "TR",
    PLN: "PL",
    HUF: "HU",
    CZK: "CZ",
    ILS: "IL",
    SAR: "SA",
    THB: "TH",
    MYR: "MY",
    IDR: "ID",
    PHP: "PH",
    VND: "VN",
    PKR: "PK",
    BDT: "BD",
    EGP: "EG",
    NGN: "NG",
    GHS: "GH",
    KES: "KE",
    CLP: "CL",
    COP: "CO",
    ARS: "AR",
    RUB: "RU",
    QAR: "QA",
    KWD: "KW",
    OMR: "OM",
    BHD: "BH",
    JOD: "JO",
    MAD: "MA",
    TND: "TN",
    DZD: "DZ",
    RON: "RO",
    RSD: "RS",
    HRK: "HR",
    ISK: "IS"
};

async function fetchCurrencies() {
    try {
        const response = await fetch(`${LIVE_API_BASE}/USD`);
        if (!response.ok) {
            throw new Error("Could not load currencies");
        }

        const data = await response.json();
        const liveCurrencies = {};

        Object.keys(data.rates || {}).forEach((code) => {
            liveCurrencies[code] = fallbackCurrencies[code] || code;
        });

        return liveCurrencies;
    } catch {
        return fallbackCurrencies;
    }
}

function setStatus(message = "") {
    statusText.textContent = message;
}

function formatNumber(value) {
    return new Intl.NumberFormat(undefined, {
        maximumFractionDigits: 4
    }).format(value);
}

function getRateCache() {
    try {
        return JSON.parse(localStorage.getItem(RATE_CACHE_KEY)) || {};
    } catch {
        return {};
    }
}

function saveRateCache(cache) {
    localStorage.setItem(RATE_CACHE_KEY, JSON.stringify(cache));
}

function saveRate(from, to, rate, sourceDate) {
    const cache = getRateCache();
    cache[`${from}_${to}`] = {
        rate,
        sourceDate,
        cachedAt: new Date().toISOString()
    };
    saveRateCache(cache);
}

function getSavedRate(from, to) {
    const cache = getRateCache();
    return cache[`${from}_${to}`] || null;
}

function getFlagEmoji(currencyCode) {
    const country = currencyToCountry[currencyCode];
    if (!country || country.length !== 2 || country === "EU") {
        return country === "EU" ? "🇪🇺" : "🌐";
    }

    const chars = country
        .toUpperCase()
        .split("")
        .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
    return chars.join("");
}

function getHistoryItems() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
        return [];
    }
}

function saveHistoryItems(items) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
}

function renderHistory() {
    const items = getHistoryItems();
    historyList.innerHTML = "";

    if (!items.length) {
        const empty = document.createElement("li");
        empty.className = "history-empty";
        empty.textContent = "No recent conversions yet.";
        historyList.appendChild(empty);
        return;
    }

    items.forEach((item) => {
        const entry = document.createElement("li");
        entry.textContent = `${item.result} • ${item.timestamp}`;
        historyList.appendChild(entry);
    });
}

function addHistoryItem(resultString) {
    const items = getHistoryItems();
    const newItem = {
        result: resultString,
        timestamp: new Date().toLocaleString()
    };

    const updatedItems = [newItem, ...items].slice(0, MAX_HISTORY_ITEMS);
    saveHistoryItems(updatedItems);
    renderHistory();
}

function fillCurrencySelect(select, currencies) {
    select.innerHTML = "";

    Object.entries(currencies)
        .sort(([a], [b]) => a.localeCompare(b))
        .forEach(([code, name]) => {
            const option = document.createElement("option");
            option.value = code;
            option.textContent = `${getFlagEmoji(code)} ${code} - ${name}`;
            select.appendChild(option);
        });
}

async function fetchLiveConversion(amount, from, to) {
    const url = `${LIVE_API_BASE}/${encodeURIComponent(from)}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Conversion failed");
    }

    const data = await response.json();
    const rate = data.rates?.[to];

    if (rate == null) {
        throw new Error("Invalid conversion data");
    }

    return {
        converted: amount * rate,
        rate,
        date: data.time_last_update_utc || data.time_last_update_unix || "live"
    };
}

async function convertCurrency() {
    const amount = Number.parseFloat(amountInput.value);
    const from = fromSelect.value;
    const to = toSelect.value;

    if (!Number.isFinite(amount) || amount <= 0) {
        setStatus("Please enter a valid amount greater than 0.");
        return;
    }

    if (from === to) {
        resultText.textContent = `${formatNumber(amount)} ${from} = ${formatNumber(amount)} ${to}`;
        rateText.textContent = `Rate: 1 ${from} = 1 ${to}`;
        updatedText.textContent = "Last updated: live rate not needed";
        setStatus("");
        addHistoryItem(resultText.textContent);
        return;
    }

    setStatus("Loading live rate...");

    try {
        const live = await fetchLiveConversion(amount, from, to);

        resultText.textContent = `${formatNumber(amount)} ${from} = ${formatNumber(live.converted)} ${to}`;
        rateText.textContent = `Rate: 1 ${from} = ${formatNumber(live.rate)} ${to}`;
        updatedText.textContent = `Last updated: ${live.date} (live)`;
        saveRate(from, to, live.rate, live.date);
        addHistoryItem(resultText.textContent);
        setStatus("");
        return;
    } catch {
        const cached = getSavedRate(from, to);

        if (cached) {
            const fallbackConverted = amount * cached.rate;
            resultText.textContent = `${formatNumber(amount)} ${from} = ${formatNumber(fallbackConverted)} ${to}`;
            rateText.textContent = `Rate: 1 ${from} = ${formatNumber(cached.rate)} ${to}`;
            updatedText.textContent = `Last updated: ${cached.sourceDate} (cached)`;
            addHistoryItem(resultText.textContent);
            setStatus("Live rate unavailable. Showing last saved rate.");
            return;
        }

        setStatus("Unable to load live rate yet. Try again in a moment.");
    }
}

swapBtn.addEventListener("click", () => {
    const previousFrom = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = previousFrom;
    convertCurrency();
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    convertCurrency();
});

clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
});

async function initialize() {
    setStatus("Loading currencies...");

    const currencies = await fetchCurrencies();
    fillCurrencySelect(fromSelect, currencies);
    fillCurrencySelect(toSelect, currencies);

    fromSelect.value = currencies.USD ? "USD" : Object.keys(currencies)[0];
    toSelect.value = currencies.INR ? "INR" : Object.keys(currencies)[1] || Object.keys(currencies)[0];

    setStatus("");
    renderHistory();
    convertCurrency();
}

initialize();
