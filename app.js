const samples = window.sampleCustomers || [];

const fields = {
  customerName: document.getElementById("customer-name"),
  tenure: document.getElementById("tenure"),
  monthlyCharges: document.getElementById("monthly-charges"),
  contractType: document.getElementById("contract-type"),
  supportTickets: document.getElementById("support-tickets"),
  usageTrend: document.getElementById("usage-trend"),
  paymentIssues: document.getElementById("payment-issues"),
  engagementScore: document.getElementById("engagement-score")
};

const readouts = {
  tenure: document.getElementById("tenure-value"),
  monthlyCharges: document.getElementById("monthly-charges-value"),
  supportTickets: document.getElementById("support-tickets-value"),
  paymentIssues: document.getElementById("payment-issues-value"),
  engagementScore: document.getElementById("engagement-score-value")
};

const output = {
  probability: document.getElementById("probability"),
  badge: document.getElementById("risk-badge"),
  meter: document.getElementById("meter-fill"),
  summary: document.getElementById("prediction-summary"),
  factors: document.getElementById("factor-list"),
  recommendations: document.getElementById("recommendations"),
  datasetBody: document.getElementById("dataset-body"),
  datasetCount: document.getElementById("dataset-count")
};

const defaultCustomer = {
  name: "Likhith",
  tenure: 18,
  monthlyCharges: 96,
  contractType: "monthly",
  supportTickets: 5,
  usageTrend: "declining",
  paymentIssues: 1,
  engagementScore: 58
};

const factorWeights = {
  tenure: 1.1,
  monthlyCharges: 0.85,
  contractType: 1.25,
  supportTickets: 1.15,
  usageTrend: 1.3,
  paymentIssues: 1.05,
  engagementScore: 1.25
};

document.getElementById("churn-form").addEventListener("input", updatePrediction);
document.getElementById("reset-button").addEventListener("click", () => {
  loadCustomer(defaultCustomer);
});

for (const button of document.querySelectorAll(".sample-button")) {
  button.addEventListener("click", () => {
    const sample = samples.find((customer) => customer.id === button.dataset.sample);
    if (sample) loadCustomer(sample);
  });
}

function getCustomerInput() {
  return {
    name: fields.customerName.value.trim() || "Unnamed customer",
    tenure: Number(fields.tenure.value),
    monthlyCharges: Number(fields.monthlyCharges.value),
    contractType: fields.contractType.value,
    supportTickets: Number(fields.supportTickets.value),
    usageTrend: fields.usageTrend.value,
    paymentIssues: Number(fields.paymentIssues.value),
    engagementScore: Number(fields.engagementScore.value)
  };
}

function loadCustomer(customer) {
  fields.customerName.value = customer.name;
  fields.tenure.value = customer.tenure;
  fields.monthlyCharges.value = customer.monthlyCharges;
  fields.contractType.value = customer.contractType;
  fields.supportTickets.value = customer.supportTickets;
  fields.usageTrend.value = customer.usageTrend;
  fields.paymentIssues.value = customer.paymentIssues;
  fields.engagementScore.value = customer.engagementScore;
  updatePrediction();
}

function updatePrediction() {
  const customer = getCustomerInput();
  updateReadouts(customer);

  const scoredFactors = scoreFactors(customer);
  const weightedScore = scoredFactors.reduce((sum, factor) => sum + factor.score * factor.weight, 0);
  const maxScore = Object.values(factorWeights).reduce((sum, weight) => sum + weight, 0);
  const probability = Math.round((weightedScore / maxScore) * 100);
  const risk = getRiskBand(probability);

  renderPrediction(customer, probability, risk);
  renderFactors(scoredFactors);
  renderRecommendations(customer, scoredFactors, risk);
}

function updateReadouts(customer) {
  readouts.tenure.textContent = customer.tenure;
  readouts.monthlyCharges.textContent = customer.monthlyCharges;
  readouts.supportTickets.textContent = customer.supportTickets;
  readouts.paymentIssues.textContent = customer.paymentIssues;
  readouts.engagementScore.textContent = customer.engagementScore;
}

function scoreFactors(customer) {
  const contractScores = {
    annual: 0.08,
    quarterly: 0.42,
    monthly: 0.82
  };

  const usageScores = {
    growing: 0.06,
    stable: 0.2,
    declining: 0.68,
    inactive: 0.94
  };

  return [
    {
      key: "tenure",
      label: "Short customer tenure",
      score: clamp(1 - customer.tenure / 48),
      weight: factorWeights.tenure,
      note: `${customer.tenure} months of history. Newer accounts usually churn more often.`
    },
    {
      key: "monthlyCharges",
      label: "High monthly charges",
      score: clamp((customer.monthlyCharges - 45) / 170),
      weight: factorWeights.monthlyCharges,
      note: `$${customer.monthlyCharges} monthly spend can increase price sensitivity.`
    },
    {
      key: "contractType",
      label: "Flexible contract",
      score: contractScores[customer.contractType],
      weight: factorWeights.contractType,
      note: `${titleCase(customer.contractType)} contracts have different switching friction.`
    },
    {
      key: "supportTickets",
      label: "Support friction",
      score: clamp(customer.supportTickets / 12),
      weight: factorWeights.supportTickets,
      note: `${customer.supportTickets} recent tickets may indicate unresolved product pain.`
    },
    {
      key: "usageTrend",
      label: "Weak usage trend",
      score: usageScores[customer.usageTrend],
      weight: factorWeights.usageTrend,
      note: `${titleCase(customer.usageTrend)} usage is a strong behavioral churn signal.`
    },
    {
      key: "paymentIssues",
      label: "Payment issues",
      score: clamp(customer.paymentIssues / 5),
      weight: factorWeights.paymentIssues,
      note: `${customer.paymentIssues} recent payment issues can signal cancellation risk.`
    },
    {
      key: "engagementScore",
      label: "Low product engagement",
      score: clamp(1 - customer.engagementScore / 100),
      weight: factorWeights.engagementScore,
      note: `${customer.engagementScore}/100 engagement means fewer active product habits.`
    }
  ].sort((a, b) => b.score * b.weight - a.score * a.weight);
}

function renderPrediction(customer, probability, risk) {
  output.probability.textContent = `${probability}%`;
  output.badge.textContent = risk.label;
  output.badge.className = `risk-badge ${risk.className}`;
  output.meter.style.width = `${probability}%`;
  output.meter.style.background = risk.color;
  output.summary.textContent = `${customer.name} is classified as ${risk.label.toLowerCase()} because the current profile shows ${risk.summary}.`;
}

function renderFactors(scoredFactors) {
  output.factors.innerHTML = "";
  const topFactors = scoredFactors.slice(0, 4);

  for (const factor of topFactors) {
    const contribution = Math.round(factor.score * factor.weight * 100);
    const card = document.createElement("article");
    card.className = "factor-card";
    card.innerHTML = `
      <div class="factor-row">
        <span>${escapeHtml(factor.label)}</span>
        <span>${contribution}</span>
      </div>
      <div class="factor-bar"><span style="width: ${Math.min(contribution, 100)}%"></span></div>
      <p class="factor-note">${escapeHtml(factor.note)}</p>
    `;
    output.factors.appendChild(card);
  }
}

function renderRecommendations(customer, scoredFactors, risk) {
  const topKeys = new Set(scoredFactors.slice(0, 3).map((factor) => factor.key));
  const actions = [];

  if (topKeys.has("usageTrend") || topKeys.has("engagementScore")) {
    actions.push("Schedule a success call focused on the next valuable workflow and activate one unused feature.");
  }
  if (topKeys.has("supportTickets")) {
    actions.push("Open a support review, identify repeat ticket themes, and assign an owner for resolution.");
  }
  if (topKeys.has("contractType") || topKeys.has("monthlyCharges")) {
    actions.push("Offer an annual-plan incentive or usage-based right-sizing conversation before renewal.");
  }
  if (topKeys.has("paymentIssues")) {
    actions.push("Have billing outreach confirm payment method, invoice timing, and procurement blockers.");
  }
  if (topKeys.has("tenure")) {
    actions.push("Move the customer into a guided onboarding sequence with a 14-day activation target.");
  }

  if (actions.length < 3) {
    actions.push(`Maintain regular check-ins because this account is currently ${risk.label.toLowerCase()}.`);
  }

  output.recommendations.innerHTML = "";
  actions.slice(0, 4).forEach((action) => {
    const item = document.createElement("li");
    item.textContent = action;
    output.recommendations.appendChild(item);
  });
}

function renderDataset() {
  output.datasetCount.textContent = `${samples.length} rows`;
  output.datasetBody.innerHTML = "";

  for (const row of samples) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(row.name)}</td>
      <td>${row.tenure} mo</td>
      <td>${titleCase(row.contractType)}</td>
      <td>${row.supportTickets}</td>
      <td>${titleCase(row.usageTrend)}</td>
      <td>${row.engagementScore}</td>
      <td>${escapeHtml(row.observed)}</td>
    `;
    output.datasetBody.appendChild(tr);
  }
}

function getRiskBand(probability) {
  if (probability >= 65) {
    return {
      label: "High Risk",
      className: "risk-high",
      color: "var(--high)",
      summary: "multiple urgent churn signals that need proactive retention work"
    };
  }
  if (probability >= 38) {
    return {
      label: "Medium Risk",
      className: "risk-medium",
      color: "var(--medium)",
      summary: "some warning signs that should be handled before renewal"
    };
  }
  return {
    label: "Low Risk",
    className: "risk-low",
    color: "var(--low)",
    summary: "healthy retention indicators and limited immediate churn pressure"
  };
}

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

function titleCase(value) {
  return String(value)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

renderDataset();
loadCustomer(defaultCustomer);
