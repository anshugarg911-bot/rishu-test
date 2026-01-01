const LIVE_DATA_ENDPOINT = "https://query1.finance.yahoo.com/v7/finance/spark";
const GOOGLE_FINANCE_PROXY =
  "https://r.jina.ai/http://www.google.com/finance/quote";
const GOOGLE_MARKET_SUFFIX = ":NSE";
const INDEX_UNIVERSE = [
  { label: "Nifty 50", symbol: "^NSEI" },
  { label: "Nifty Bank", symbol: "^NSEBANK" },
  { label: "Nifty Financial Services", symbol: "^CNXFINANCE" },
  { label: "Nifty IT", symbol: "^CNXIT" },
  { label: "Nifty FMCG", symbol: "^CNXFMCG" },
  { label: "Nifty Auto", symbol: "^CNXAUTO" },
  { label: "Nifty Pharma", symbol: "^CNXPHARMA" },
  { label: "Nifty Metal", symbol: "^CNXMETAL" },
  { label: "Nifty Realty", symbol: "^CNXREALTY" },
  { label: "Nifty PSU Bank", symbol: "^CNXPSUBANK" },
  { label: "Nifty Energy", symbol: "^CNXENERGY" },
  { label: "Nifty Infrastructure", symbol: "^CNXINFRA" },
  { label: "Nifty Media", symbol: "^CNXMEDIA" }
];

const RANGE_WINDOWS = {
  "1D": 1,
  "1W": 7,
  "1M": 30,
  "3M": 90,
  "6M": 180,
  "1Y": 365
};

const fallbackPayload = {
  labels: [
    "Nifty Oil & Gas",
    "Nifty PSE",
    "Nifty Commodities",
    "Nifty Media",
    "Nifty Energy",
    "Nifty Metal",
    "Nifty CPSE",
    "Nifty India Defence",
    "Nifty Capital Market",
    "Nifty India Manufacturing Index",
    "Nifty PSU Bank",
    "Nifty Infrastructure",
    "Nifty Auto",
    "Nifty Private Bank",
    "Nifty India Tourism",
    "Nifty Realty",
    "Nifty India Consumption",
    "Nifty Financial Services",
    "Nifty Pharma",
    "Nifty FMCG",
    "Nifty MNC",
    "Nifty Bank",
    "Nifty Services Sector",
    "Nifty IT"
  ],
  changeData: {
    "1D": [
      0.42, 0.15, 0.33, -0.18, 0.27, 0.51, 0.38, 0.12, 0.3, 0.2, 0.61, 0.24, 0.33,
      0.44, 0.21, 0.48, 0.26, 0.19, -0.1, 0.14, 0.17, 0.31, 0.29, -0.22
    ],
    "1W": [
      1.23, 0.9, 1.06, -0.7, 0.88, 1.6, 1.24, 0.86, 1.14, 0.9, 2.05, 1.22, 1.78,
      1.54, 1.12, 1.3, 0.83, 0.71, -0.48, 0.62, 0.73, 1.29, 1.04, -0.85
    ],
    "1M": [
      5.82, 4.18, 6.94, -2.4, 5.4, 8.14, 6.8, 5.93, 7.2, 5.12, 9.04, 6.42, 8.81,
      7.39, 5.54, 6.36, 4.71, 3.62, -2.08, 3.11, 3.75, 6.12, 5.64, -3.95
    ],
    "3M": [
      9.73, 6.45, 11.22, -8.25, 10.1, 13.5, 12.04, 10.55, 12.11, 10.9, 14.06,
      11.64, 13.32, 12.14, 9.42, 10.6, 7.93, 6.52, -3.74, 5.45, 6.18, 11.24,
      9.32, -7.8
    ],
    "6M": [
      16.65, 11.8, 17.91, -14.6, 15.32, 20.01, 18.65, 15.88, 17.6, 14.97, 22.34,
      17.8, 20.61, 18.44, 14.33, 13.22, 11.18, 9.37, -4.62, 8.11, 9.04, 17.9,
      14.1, -12.4
    ],
    "1Y": [
      13.84, 3.37, 17.17, -20.53, 29.11, 4.55, 19.3, 15.61, 11.5, 30.46, 13.62,
      23.47, 15.9, -5.8, -16.17, 8.16, 17.44, -2.94, -2.33, 9.44, 17.15, 7.13,
      -12.88, -8.2
    ]
  }
};

let labels = [...fallbackPayload.labels];
let changeData = { ...fallbackPayload.changeData };
let currentRange = "1D";
let lastUpdated = null;

const statusText = document.getElementById("dataStatus");
const statusSource = document.getElementById("dataSource");
const refreshButton = document.getElementById("refreshButton");

const positiveColor = getComputedStyle(document.documentElement)
  .getPropertyValue("--positive")
  .trim() || "#f3b24a";
const negativeColor = getComputedStyle(document.documentElement)
  .getPropertyValue("--negative")
  .trim() || "#f06547";

const ctx = document.getElementById("niftyChart");
const chart = new Chart(ctx, {
  type: "bar",
  data: {
    labels,
    datasets: [buildDataset(currentRange)]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 8,
        left: 8,
        right: 8
      }
    },
    scales: {
      x: {
        ticks: {
          color: "#c8cfdf",
          maxRotation: 60,
          minRotation: 60,
          font: {
            size: 12
          }
        },
        grid: {
          display: false
        }
      },
      y: {
        ticks: {
          color: "#c8cfdf",
          callback: (value) => `${value}%`
        },
        border: {
          display: false
        },
        grid: {
          color: "rgba(255, 255, 255, 0.08)"
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? context.raw;
            return `${context.label}: ${value.toFixed(2)}%`;
          }
        }
      }
    },
    animation: {
      duration: 450
    }
  }
});

const buttons = document.querySelectorAll(".time-button");
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const range = button.dataset.range;
    if (!changeData[range]) return;
    currentRange = range;
    buttons.forEach((btn) => btn.classList.toggle("active", btn === button));
    updateChart(range);
  });
});

refreshButton.addEventListener("click", () => {
  hydrateData();
});

hydrateData();

async function hydrateData() {
  setStatus("Fetching live data…", "Yahoo Finance (primary)");
  try {
    const payload = await fetchLiveChanges();
    labels = payload.labels;
    changeData = payload.changeData;
    lastUpdated = payload.updatedAt;
    const detail = payload.updatedAt
      ? `Yahoo Finance · Updated ${new Date(payload.updatedAt * 1000).toLocaleString()}`
      : "Yahoo Finance (Spark)";
    setStatus("Live data loaded", detail);
    updateChart(currentRange, true);
  } catch (error) {
    console.warn("Yahoo fetch failed, trying Google Finance fallback:", error);
    try {
      const payload = await fetchGoogleChanges();
      labels = payload.labels;
      changeData = payload.changeData;
      lastUpdated = payload.updatedAt;
      const detail = payload.updatedAt
        ? `Google Finance · Updated ${new Date(payload.updatedAt * 1000).toLocaleString()}`
        : "Google Finance (fallback)";
      setStatus("Live data loaded", detail);
      updateChart(currentRange, true);
    } catch (googleError) {
      console.error("Google Finance fallback failed:", googleError);
      labels = [...fallbackPayload.labels];
      changeData = { ...fallbackPayload.changeData };
      setStatus(
        "Using fallback sample data",
        "Live feeds unavailable. Check your connection, CORS, or provide a proxy."
      );
      updateChart(currentRange, true);
    }
  }
}

async function fetchLiveChanges() {
  const symbols = INDEX_UNIVERSE.map(({ symbol }) => encodeURIComponent(symbol)).join(",");
  const url = `${LIVE_DATA_ENDPOINT}?symbols=${symbols}&range=1y&interval=1d`;
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);

  const payload = await response.json();
  const results = payload?.spark?.result;
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error("Malformed spark payload");
  }

  const datasetBySymbol = new Map();
  results.forEach((entry) => {
    const symbol = entry?.symbol;
    const series = entry?.response?.[0];
    if (!symbol || !series) return;
    datasetBySymbol.set(symbol, series);
  });

  const activeUniverse = INDEX_UNIVERSE.filter(({ symbol }) =>
    datasetBySymbol.has(symbol)
  );
  const labels = activeUniverse.map(({ label }) => label);
  const changeData = buildChangeMatrix(activeUniverse, datasetBySymbol);
  const updatedAt = computeLatestTimestamp(datasetBySymbol);

  return { labels, changeData, updatedAt };
}

async function fetchGoogleChanges() {
  const datasetBySymbol = new Map();

  await Promise.all(
    INDEX_UNIVERSE.map(async ({ symbol }) => {
      try {
        const slug = symbolToGoogleSlug(symbol);
        const url = `${GOOGLE_FINANCE_PROXY}/${slug}${GOOGLE_MARKET_SUFFIX}?window=1Y`;
        const response = await fetch(url, { cache: "no-cache" });
        if (!response.ok) {
          console.warn(`Google Finance request failed (${response.status}) for ${symbol}`);
          return;
        }
        const text = await response.text();
        const series = extractGoogleSeries(text);
        if (series) {
          datasetBySymbol.set(symbol, series);
        }
      } catch (error) {
        console.warn(`Google Finance fetch/parse failed for ${symbol}:`, error);
      }
    })
  );

  if (datasetBySymbol.size === 0) {
    throw new Error("Google Finance returned no parsable series");
  }

  const activeUniverse = INDEX_UNIVERSE.filter(({ symbol }) =>
    datasetBySymbol.has(symbol)
  );
  const labels = activeUniverse.map(({ label }) => label);
  const changeData = buildChangeMatrix(activeUniverse, datasetBySymbol);
  const updatedAt = computeLatestTimestamp(datasetBySymbol);

  return { labels, changeData, updatedAt };
}

function buildDataset(range) {
  const data = changeData[range] ?? [];
  return {
    label: `${range} Change`,
    data,
    backgroundColor: data.map((value) => colorForValue(value)),
    borderRadius: 8,
    borderSkipped: false
  };
}

function updateChart(range, resetLabels = false) {
  const dataset = chart.data.datasets[0];
  const data = changeData[range] ?? [];
  if (resetLabels) {
    chart.data.labels = labels;
  }
  dataset.data = data;
  dataset.backgroundColor = data.map((value) => colorForValue(value));
  dataset.label = `${range} Change`;
  adjustYAxis(data);
  chart.update();
}

function setStatus(text, sourceText) {
  statusText.textContent = text;
  statusSource.textContent = sourceText || "";
}

function buildChangeMatrix(universe, datasetBySymbol) {
  const changeMatrix = {};
  Object.keys(RANGE_WINDOWS).forEach((rangeKey) => {
    changeMatrix[rangeKey] = universe.map(({ symbol }) => {
      const series = datasetBySymbol.get(symbol);
      const change = computeChange(series, RANGE_WINDOWS[rangeKey]);
      return typeof change === "number" ? Number(change.toFixed(2)) : null;
    });
  });
  return changeMatrix;
}

function computeChange(series, daysBack) {
  if (!series) return null;
  const timestamps = series.timestamp;
  const closes = series.indicators?.quote?.[0]?.close;
  if (!Array.isArray(timestamps) || !Array.isArray(closes) || closes.length === 0) {
    return null;
  }

  const lastIndex = findLastValidIndex(closes);
  if (lastIndex === -1) return null;

  const lastClose = closes[lastIndex];
  const cutoff = timestamps[lastIndex] - daysBack * 24 * 60 * 60;
  const startIndex = findStartIndex(timestamps, closes, cutoff);
  if (startIndex === -1) return null;

  const startClose = closes[startIndex];
  return ((lastClose - startClose) / startClose) * 100;
}

function findStartIndex(timestamps, closes, cutoff) {
  for (let i = timestamps.length - 1; i >= 0; i -= 1) {
    if (timestamps[i] >= cutoff && closes[i] != null) {
      return i;
    }
  }
  for (let i = 0; i < closes.length; i += 1) {
    if (closes[i] != null) return i;
  }
  return -1;
}

function findLastValidIndex(closes) {
  for (let i = closes.length - 1; i >= 0; i -= 1) {
    if (closes[i] != null) return i;
  }
  return -1;
}

function computeLatestTimestamp(datasetBySymbol) {
  let latest = null;
  datasetBySymbol.forEach((series) => {
    const ts = series?.timestamp;
    if (Array.isArray(ts) && ts.length) {
      const candidate = ts[ts.length - 1];
      if (!latest || candidate > latest) latest = candidate;
    }
  });
  return latest;
}

function adjustYAxis(data) {
  if (!Array.isArray(data) || data.length === 0) return;
  const numeric = data.filter((value) => typeof value === "number");
  if (!numeric.length) return;
  const min = Math.min(...numeric);
  const max = Math.max(...numeric);
  const padding = Math.max(Math.abs(min), Math.abs(max)) * 0.1 + 1;
  chart.options.scales.y.suggestedMin = Math.floor(min - padding);
  chart.options.scales.y.suggestedMax = Math.ceil(max + padding);
}

function colorForValue(value) {
  if (typeof value !== "number") return "rgba(255,255,255,0.24)";
  return value >= 0 ? positiveColor : negativeColor;
}

function symbolToGoogleSlug(symbol) {
  return symbol.replace(/[^A-Za-z0-9]/g, "");
}

function extractGoogleSeries(html) {
  if (!html) return null;
  const sparkMatch =
    html.match(/"sparkline":\s*\{[^}]*"sparkline":\s*\[([^\]]+)\]/) ||
    html.match(/"sparkline":\s*\[([^\]]+)\]/);
  const pointMatch = sparkMatch ? sparkMatch[1] : null;
  if (!pointMatch) {
    const pricesMatch = html.match(/"prices":\s*(\[[^\]]+\])/);
    if (!pricesMatch) return null;
    try {
      const prices = JSON.parse(pricesMatch[1]);
      const timestamp = [];
      const close = [];
      prices.forEach((point) => {
        const ts = point?.[0] ?? point?.time ?? point?.date;
        const price = point?.[1] ?? point?.close ?? point?.price;
        if (ts && price != null) {
          timestamp.push(Number(ts));
          close.push(Number(price));
        }
      });
      if (timestamp.length && close.length) {
        return { timestamp, indicators: { quote: [{ close }] } };
      }
    } catch (error) {
      console.warn("Google Finance prices parse failed:", error);
      return null;
    }
    return null;
  }

  const numericPoints = pointMatch
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value));

  if (!numericPoints.length) return null;

  const now = Math.floor(Date.now() / 1000);
  const timestamp = numericPoints.map((_, index, arr) => {
    const daysAgo = arr.length - 1 - index;
    return now - daysAgo * 24 * 60 * 60;
  });
  const close = numericPoints;

  return { timestamp, indicators: { quote: [{ close }] } };
}
