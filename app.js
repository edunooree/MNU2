// Global state management
let state = {
  weights: {
    freshman: 25,
    enrolled: 25,
    education: 25,
    research: 25
  },
  filters: {
    region: "all",
    type: "all",
    search: ""
  },
  sort: {
    column: "score",
    direction: "desc"
  },
  compareTargetId: "suncheon", // Default comparison target
  calculatedData: []
};

// DOM Elements
const elements = {
  sliderFreshman: document.getElementById("slider-freshman"),
  sliderEnrolled: document.getElementById("slider-enrolled"),
  sliderEducation: document.getElementById("slider-education"),
  sliderResearch: document.getElementById("slider-research"),
  
  weightFreshman: document.getElementById("weight-freshman"),
  weightEnrolled: document.getElementById("weight-enrolled"),
  weightEducation: document.getElementById("weight-education"),
  weightResearch: document.getElementById("weight-research"),
  
  segFreshman: document.getElementById("seg-freshman"),
  segEnrolled: document.getElementById("seg-enrolled"),
  segEducation: document.getElementById("seg-education"),
  segResearch: document.getElementById("seg-research"),
  
  selectRegion: document.getElementById("select-region"),
  selectType: document.getElementById("select-type"),
  inputSearch: document.getElementById("table-search"),
  selectCompare: document.getElementById("select-compare"),
  
  tableBody: document.getElementById("table-body"),
  rankingList: document.getElementById("ranking-list-container"),
  
  // Overview metrics
  rankFreshman: document.getElementById("rank-freshman"),
  rankEnrolled: document.getElementById("rank-enrolled"),
  rankEducation: document.getElementById("rank-education"),
  rankResearch: document.getElementById("rank-research"),
  rankTotal: document.getElementById("rank-total"),
  
  mnuTotalScore: document.getElementById("mnu-total-score")
};

// Chart instances
let mainChart = null;
let radarChart = null;

// Normalization boundaries (Min/Max values in the dataset for Min-Max Scaling)
let bounds = {};

// Helper to calculate min-max bounds for normalization
function calculateBounds() {
  const metrics = ["freshmanFillRate", "enrolledFillRate", "eduCostPerStudent", "researchPerProfessor"];
  metrics.forEach(metric => {
    const values = universityData.map(d => d[metric]);
    bounds[metric] = {
      min: Math.min(...values),
      max: Math.max(...values)
    };
  });
}

// Normalize a value to 0-100 scale
function normalize(value, min, max) {
  if (max === min) return 100;
  return ((value - min) / (max - min)) * 100;
}

// Calculate comprehensive scores for all universities based on current weights
function calculateScores() {
  const sum = state.weights.freshman + state.weights.enrolled + state.weights.education + state.weights.research;
  const wFreshman = state.weights.freshman / sum;
  const wEnrolled = state.weights.enrolled / sum;
  const wEducation = state.weights.education / sum;
  const wResearch = state.weights.research / sum;

  state.calculatedData = universityData.map(uni => {
    // Normalizing each metric
    const normFreshman = normalize(uni.freshmanFillRate, bounds.freshmanFillRate.min, bounds.freshmanFillRate.max);
    const normEnrolled = normalize(uni.enrolledFillRate, bounds.enrolledFillRate.min, bounds.enrolledFillRate.max);
    const normEducation = normalize(uni.eduCostPerStudent, bounds.eduCostPerStudent.min, bounds.eduCostPerStudent.max);
    const normResearch = normalize(uni.researchPerProfessor, bounds.researchPerProfessor.min, bounds.researchPerProfessor.max);

    // Calculate final weighted score out of 100
    const score = (normFreshman * wFreshman) + 
                  (normEnrolled * wEnrolled) + 
                  (normEducation * wEducation) + 
                  (normResearch * wResearch);

    return {
      ...uni,
      normalized: {
        freshman: normFreshman,
        enrolled: normEnrolled,
        education: normEducation,
        research: normResearch
      },
      score: parseFloat(score.toFixed(1))
    };
  });

  // Dynamic ranking calculation
  // Clone and sort descending
  const sortedByScore = [...state.calculatedData].sort((a, b) => b.score - a.score);
  state.calculatedData = state.calculatedData.map(uni => {
    const rank = sortedByScore.findIndex(s => s.id === uni.id) + 1;
    return { ...uni, rank };
  });

  // Specific metric rankings for MNU
  calculateMnuMetricRankings();
}

function calculateMnuMetricRankings() {
  const metrics = [
    { key: "freshmanFillRate", elem: elements.rankFreshman },
    { key: "enrolledFillRate", elem: elements.rankEnrolled },
    { key: "eduCostPerStudent", elem: elements.rankEducation },
    { key: "researchPerProfessor", elem: elements.rankResearch }
  ];

  metrics.forEach(m => {
    const sorted = [...universityData].sort((a, b) => b[m.key] - a[m.key]);
    const rank = sorted.findIndex(s => s.id === "mokpo") + 1;
    if (m.elem) {
      m.elem.textContent = `${rank}위`;
    }
  });

  const mnu = state.calculatedData.find(u => u.id === "mokpo");
  if (mnu) {
    if (elements.rankTotal) elements.rankTotal.textContent = `${mnu.rank}위`;
    if (elements.mnuTotalScore) elements.mnuTotalScore.textContent = `${mnu.score}점`;
  }
}

// Update weight display (percentages)
function updateWeightUI() {
  const sum = state.weights.freshman + state.weights.enrolled + state.weights.education + state.weights.research;
  
  const pFreshman = Math.round((state.weights.freshman / sum) * 100);
  const pEnrolled = Math.round((state.weights.enrolled / sum) * 100);
  const pEducation = Math.round((state.weights.education / sum) * 100);
  const pResearch = 100 - (pFreshman + pEnrolled + pEducation); // To ensure exactly 100% total due to rounding

  elements.weightFreshman.textContent = `${pFreshman}%`;
  elements.weightEnrolled.textContent = `${pEnrolled}%`;
  elements.weightEducation.textContent = `${pEducation}%`;
  elements.weightResearch.textContent = `${pResearch}%`;

  // Update visual segment widths
  elements.segFreshman.style.width = `${pFreshman}%`;
  elements.segEnrolled.style.width = `${pEnrolled}%`;
  elements.segEducation.style.width = `${pEducation}%`;
  elements.segResearch.style.width = `${pResearch}%`;
}

// Populate the compare dropdown target options (excluding Mockpo)
function initCompareDropdown() {
  elements.selectCompare.innerHTML = "";
  universityData.forEach(uni => {
    if (uni.id !== "mokpo") {
      const option = document.createElement("option");
      option.value = uni.id;
      option.textContent = `[${uni.region}] ${uni.name} (${uni.type})`;
      if (uni.id === state.compareTargetId) {
        option.selected = true;
      }
      elements.selectCompare.appendChild(option);
    }
  });
}

// Render the scrolling ranking list in sidebar
function renderRankingList() {
  elements.rankingList.innerHTML = "";
  
  // Sort calculated data by score descending for ranking display
  const sorted = [...state.calculatedData].sort((a, b) => b.score - a.score);

  sorted.forEach(uni => {
    const isMnu = uni.id === "mokpo";
    const item = document.createElement("div");
    item.className = `ranking-item ${isMnu ? "is-mnu" : ""}`;
    
    item.innerHTML = `
      <div class="rank-number">${uni.rank}</div>
      <div class="rank-name-container">
        <span class="rank-name">${uni.name}</span>
        <span class="rank-tag">${uni.type} / ${uni.students.toLocaleString()}명</span>
      </div>
      <div class="rank-region">${uni.region}</div>
      <div class="rank-type">${uni.type}</div>
      <div class="rank-score-bar-container">
        <div class="rank-score-bar">
          <div class="rank-score-fill" style="width: ${uni.score}%"></div>
        </div>
        <span class="rank-score-val">${uni.score}</span>
      </div>
    `;
    elements.rankingList.appendChild(item);
  });
}

// Render/Filter/Sort Table Data
function renderTable() {
  elements.tableBody.innerHTML = "";

  // Apply filters
  let filtered = state.calculatedData.filter(uni => {
    const regionMatch = state.filters.region === "all" || uni.region === state.filters.region;
    const typeMatch = state.filters.type === "all" || uni.type === state.filters.type;
    const searchMatch = uni.name.toLowerCase().includes(state.filters.search.toLowerCase()) ||
                        uni.region.toLowerCase().includes(state.filters.search.toLowerCase());
    return regionMatch && typeMatch && searchMatch;
  });

  // Apply sorting
  filtered.sort((a, b) => {
    let valA = a[state.sort.column];
    let valB = b[state.sort.column];
    
    // Sort direction handling
    if (state.sort.direction === "asc") {
      return valA > valB ? 1 : -1;
    } else {
      return valA < valB ? 1 : -1;
    }
  });

  // Render rows
  filtered.forEach(uni => {
    const isMnu = uni.id === "mokpo";
    const row = document.createElement("tr");
    if (isMnu) row.className = "is-mnu";

    row.innerHTML = `
      <td class="cell-rank" style="font-weight: 700;">${uni.rank}</td>
      <td class="cell-name" style="font-weight: 600; ${isMnu ? 'color: var(--mnu-blue);' : ''}">${uni.name}</td>
      <td>${uni.region}</td>
      <td>${uni.type}</td>
      <td>${uni.students.toLocaleString()}명</td>
      <td class="${isMnu ? 'cell-highlight-mnu' : ''}">${uni.freshmanFillRate}%</td>
      <td class="${isMnu ? 'cell-highlight-mnu' : ''}">${uni.enrolledFillRate}%</td>
      <td class="${isMnu ? 'cell-highlight-mnu' : ''}">${(uni.eduCostPerStudent / 10000).toLocaleString()}만원</td>
      <td class="${isMnu ? 'cell-highlight-mnu' : ''}">${uni.researchPerProfessor}편</td>
      <td style="font-weight: 800; color: ${isMnu ? 'var(--mnu-blue)' : '#0F172A'};">${uni.score}</td>
    `;
    elements.tableBody.appendChild(row);
  });
}

// Chart.js - Main Rank Chart Update (Light Theme Optimized)
function updateMainChart() {
  let filtered = state.calculatedData.filter(uni => {
    const regionMatch = state.filters.region === "all" || uni.region === state.filters.region;
    const typeMatch = state.filters.type === "all" || uni.type === state.filters.type;
    const searchMatch = uni.name.toLowerCase().includes(state.filters.search.toLowerCase());
    return regionMatch && typeMatch && searchMatch;
  });

  // Sort descending by score
  filtered.sort((a, b) => b.score - a.score);

  const labels = filtered.map(u => u.name);
  const scores = filtered.map(u => u.score);
  
  // Highlight Mokpo with MNU Green, others with soft MNU Blue transparency
  const backgroundColors = filtered.map(u => u.id === "mokpo" ? "#00A295" : "rgba(12, 77, 161, 0.2)");
  const borderColors = filtered.map(u => u.id === "mokpo" ? "#00A295" : "#0C4DA1");

  if (mainChart) {
    mainChart.data.labels = labels;
    mainChart.data.datasets[0].data = scores;
    mainChart.data.datasets[0].backgroundColor = backgroundColors;
    mainChart.data.datasets[0].borderColor = borderColors;
    mainChart.update();
  } else {
    const ctx = document.getElementById("mainRankChart").getContext("2d");
    mainChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [{
          label: "종합 경쟁력 점수",
          data: scores,
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 1.5,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: "y", 
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#FFFFFF",
            titleColor: "#0F172A",
            bodyColor: "#475569",
            borderColor: "#E2E8F0",
            borderWidth: 1,
            shadowColor: "rgba(0,0,0,0.1)",
            callbacks: {
              label: function(context) {
                return ` 종합 점수: ${context.raw}점`;
              }
            }
          }
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            grid: { color: "rgba(0, 0, 0, 0.04)" },
            ticks: { color: "#475569" }
          },
          y: {
            grid: { display: false },
            ticks: { color: "#0F172A", font: { weight: "600" } }
          }
        }
      }
    });
  }
}

// Chart.js - Radar Chart (Light Theme Optimized)
function updateRadarChart() {
  const mnu = state.calculatedData.find(u => u.id === "mokpo");
  const target = state.calculatedData.find(u => u.id === state.compareTargetId);
  
  if (!mnu || !target) return;

  const dataMnu = [
    mnu.normalized.freshman,
    mnu.normalized.enrolled,
    mnu.normalized.education,
    mnu.normalized.research
  ];

  const dataTarget = [
    target.normalized.freshman,
    target.normalized.enrolled,
    target.normalized.education,
    target.normalized.research
  ];

  const labels = ["신입생 충원율", "재학생 충원율", "1인당 교육비", "교수 연구 실적"];

  if (radarChart) {
    radarChart.data.datasets[0].data = dataMnu;
    radarChart.data.datasets[1].label = target.name;
    radarChart.data.datasets[1].data = dataTarget;
    radarChart.update();
  } else {
    const ctx = document.getElementById("compareRadarChart").getContext("2d");
    radarChart = new Chart(ctx, {
      type: "radar",
      data: {
        labels: labels,
        datasets: [
          {
            label: mnu.name,
            data: dataMnu,
            backgroundColor: "rgba(0, 162, 149, 0.12)",
            borderColor: "#00A295",
            pointBackgroundColor: "#00A295",
            pointBorderColor: "#fff",
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: "#00A295",
            borderWidth: 2
          },
          {
            label: target.name,
            data: dataTarget,
            backgroundColor: "rgba(255, 140, 0, 0.08)",
            borderColor: "#FF8C00",
            pointBackgroundColor: "#FF8C00",
            pointBorderColor: "#fff",
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: "#FF8C00",
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: "#475569", font: { size: 12, weight: "600" } }
          },
          tooltip: {
            backgroundColor: "#FFFFFF",
            titleColor: "#0F172A",
            bodyColor: "#475569",
            borderColor: "#E2E8F0",
            borderWidth: 1
          }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              display: false 
            },
            grid: { color: "rgba(0, 0, 0, 0.06)" },
            angleLines: { color: "rgba(0, 0, 0, 0.08)" },
            pointLabels: {
              color: "#0F172A",
              font: { size: 12, weight: "600" }
            }
          }
        }
      }
    });
  }
}

// Full re-render triggered when weights or settings change
function handleDataUpdate() {
  calculateScores();
  updateWeightUI();
  renderRankingList();
  renderTable();
  updateMainChart();
  updateRadarChart();
}

// Event Listeners initialization
function initEvents() {
  // Slider input events for weights
  const sliders = [
    { el: elements.sliderFreshman, key: "freshman" },
    { el: elements.sliderEnrolled, key: "enrolled" },
    { el: elements.sliderEducation, key: "education" },
    { el: elements.sliderResearch, key: "research" }
  ];

  sliders.forEach(slider => {
    slider.el.addEventListener("input", (e) => {
      state.weights[slider.key] = parseInt(e.target.value);
      handleDataUpdate();
    });
  });

  // Filter events
  elements.selectRegion.addEventListener("change", (e) => {
    state.filters.region = e.target.value;
    renderTable();
    updateMainChart();
  });

  elements.selectType.addEventListener("change", (e) => {
    state.filters.type = e.target.value;
    renderTable();
    updateMainChart();
  });

  elements.inputSearch.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderTable();
    updateMainChart();
  });

  // 1:1 Compare select event
  elements.selectCompare.addEventListener("change", (e) => {
    state.compareTargetId = e.target.value;
    updateRadarChart();
  });

  // Table header sorting
  const headers = document.querySelectorAll(".custom-table th[data-sort]");
  headers.forEach(th => {
    th.addEventListener("click", () => {
      const column = th.getAttribute("data-sort");
      
      // Update sort direction
      if (state.sort.column === column) {
        state.sort.direction = state.sort.direction === "desc" ? "asc" : "desc";
      } else {
        state.sort.column = column;
        state.sort.direction = "desc"; 
      }

      // Update active style on header
      headers.forEach(h => h.classList.remove("sort-active"));
      th.classList.add("sort-active");

      renderTable();
    });
  });
}

// Document Load Entrypoint
document.addEventListener("DOMContentLoaded", () => {
  calculateBounds();
  initCompareDropdown();
  initEvents();
  
  // Set initial slider values
  elements.sliderFreshman.value = state.weights.freshman;
  elements.sliderEnrolled.value = state.weights.enrolled;
  elements.sliderEducation.value = state.weights.education;
  elements.sliderResearch.value = state.weights.research;
  
  handleDataUpdate();
});
