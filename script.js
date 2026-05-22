document.addEventListener("DOMContentLoaded", function () {//this waits for the html page to load ad id i try to access elements before thr load it will show error
  if (!localStorage.getItem("currentUser")) {//checks if the user is logged in
  if (!window.location.href.includes("login.html") 
      &&
      !window.location.href.includes("signup.html"))//if not then login/signup page
      {
      window.location.href = "login.html";//redirects to login page
      }
  }

  
  let users = JSON.parse(localStorage.getItem("users")) || {};//json.parse bcz local storage stores only strings and jsonparse converts strings into javascript object 
  // ||{} this means left side is null/undefined or empty use {}instead as if in the local storage there is no dara then use the empty object 
  let currentUser = localStorage.getItem("currentUser");//get logged in user

  let transactions = [];

  if (currentUser && users[currentUser]) {
  transactions = users[currentUser].transactions || [];//load transactions of current user
}

  const form = document.getElementById("transaction-form");
  const type = document.getElementById("type");
  const category = document.getElementById("category");

  // =====================
  // DROPDOWN
  // =====================
  if (type && category) {
    type.addEventListener("change", function () {

      if (type.value === "Income") {
        category.innerHTML = `
          <option>Salary</option>
          <option>Freelance</option>
          <option>Business</option>
          <option>Other</option>
        `;
      } else {
        category.innerHTML = `
          <option>Food</option>
          <option>Transport</option>
          <option>Shopping</option>
          <option>Bills</option>
          <option>Entertainment</option>
        `;
      }

    });
  }

  // =====================
  // ADD TRANSACTION
  // =====================
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const newTransaction = {
        description: document.getElementById("desc").value.toUpperCase(),
        amount: Number(document.getElementById("amount").value),
        type: type.value,
        category: category.value
      };

      transactions.push(newTransaction);
      users[currentUser].transactions = transactions;
    localStorage.setItem("users", JSON.stringify(users));
      renderAll();
      form.reset();
    });
  }

  // =====================
  // TABLE RENDER
  // =====================
  function renderTable() {
    const dash = document.getElementById("dashboard-list");
    const trans = document.getElementById("transaction-list");

    if (dash) dash.innerHTML = "";
    if (trans) trans.innerHTML = "";

   transactions.forEach((t, index) => {

  const row = `
  <tr>
    <td>${t.description}</td>
    <td>${t.category}</td>
    <td class="${t.type === "Income" ? "pos" : "neg"}">
      ${t.type === "Income" ? "+" : "-"}₹${t.amount}
    </td>
    <td>
      <button onclick="deleteTransaction(${index})">❌</button>
    </td>
  </tr>
`;

      if (dash) dash.innerHTML += row;
      if (trans) trans.innerHTML += row;
    });
  }

  // =====================
  // CARDS
  // =====================
  function updateCards() {
    let income = 0, expense = 0;

    transactions.forEach((t, index) => {
      if (t.type === "Income") income += t.amount;
      else expense += t.amount;
    });

    const balance = income - expense;

    document.querySelector(".income .amount") &&
      (document.querySelector(".income .amount").innerText = "₹" + income);

    document.querySelector(".expense .amount") &&
      (document.querySelector(".expense .amount").innerText = "₹" + expense);

    document.querySelector(".balance .amount") &&
      (document.querySelector(".balance .amount").innerText = "₹" + balance);
  }

  // =====================
  // BUDGET
  // =====================
  function updateBudget() {

     if (!document.querySelector(".budget")) return;
    let expense = 0;

    transactions.forEach(t => {
      if (t.type === "Expense") expense += t.amount;
    });

    let budget = Number(localStorage.getItem("budget")) || 20000;
    let percent = (expense / budget) * 100;

    if (percent > 100) percent = 100;

    const bar = document.querySelector(".progress");
    if (bar) bar.style.width = percent + "%";

    const text = document.querySelector(".budget p");
    if (text) text.innerText = `₹${expense} spent of ₹${budget}`;

    if (expense > budget) {

  let increase = confirm("⚠ Budget exceeded! Do you want to increase it?");

  if (increase) {
    let newBudget = prompt("Enter new budget:");

    newBudget = Number(newBudget);

    if (newBudget && newBudget > budget) {
      budget = newBudget;

      localStorage.setItem("budget", budget);

      let percent = (expense / budget) * 100;
      if (percent > 100) percent = 100;

      const bar = document.querySelector(".progress");
      if (bar) bar.style.width = percent + "%";

      const text = document.querySelector(".budget p");
      if (text) text.innerText = `₹${expense} spent of ₹${budget}`;
    } else {
      alert("Invalid budget!");
    }
  }
}
  }

  // =====================
  // MASTER RENDER
  // =====================
  function renderAll() {
    renderTable();
    updateCards();
    updateBudget();
    updateBarChart();
  }

  // =====================
  // INITIAL LOAD
function updateBarChart() {

  const container = document.getElementById("bar-container");
  const summary = document.getElementById("analytics-summary");

  if (!container) return;

  container.innerHTML = "";
  if(summary) summary.innerHTML = "";

  let totalSpend = 0;
  let incomeTotal = 0;

  transactions.forEach(t => {
    if (t.type === "Expense") totalSpend += t.amount;
    else incomeTotal += t.amount;
  });

  // cards
  document.getElementById("total-spend") &&
    (document.getElementById("total-spend").innerText = "₹" + totalSpend);

  document.getElementById("total-count") &&
    (document.getElementById("total-count").innerText = transactions.length);

  // top category
  let expenses = transactions.filter(t => t.type === "Expense");

  if (expenses.length > 0) {

    let maxAmount = Math.max(...expenses.map(e => e.amount));

    let topList = expenses.filter(e => e.amount === maxAmount);

    let names = topList.map(e => e.description).join(" | ");

    document.getElementById("top-category") &&
      (document.getElementById("top-category").innerText = names);
  }

  if (transactions.length === 0) {
    container.innerHTML = "<p>No data available</p>";
    return;
  }

  let max = Math.max(...transactions.map(t => t.amount));

  transactions.forEach(t => {

    let height = (t.amount / max) * 220;

    let wrapper = document.createElement("div");
    wrapper.className = "bar-wrapper";

    let bar = document.createElement("div");
    bar.className = "bar";

    bar.style.height = height + "px";

    bar.style.background =
      t.type === "Income"
      ? "linear-gradient(180deg,#22c55e,#15803d)"
      : "linear-gradient(180deg,#ef4444,#b91c1c)";

    let tooltip = document.createElement("div");
    tooltip.className = "tooltip";
    tooltip.innerText = `₹${t.amount}`;

    let label = document.createElement("div");
    label.className = "bar-label";
    label.innerText = t.description;

    bar.appendChild(tooltip);

    wrapper.appendChild(bar);
    wrapper.appendChild(label);

    container.appendChild(wrapper);
  });

  // summary boxes
  let incomes = transactions.filter(t => t.type === "Income");

  if (incomes.length > 0) {

    let topIncome =
      incomes.reduce((a,b)=>a.amount>b.amount?a:b);

    let incomeBox = document.createElement("div");

    incomeBox.className = "summary-box";

    incomeBox.innerHTML =
      `💰 Highest Income: <strong>${topIncome.description}</strong> (₹${topIncome.amount})`;

    summary.appendChild(incomeBox);
  }

  let expenses2 = transactions.filter(t => t.type === "Expense");

  if (expenses2.length > 0) {

    let topExpense =
      expenses2.reduce((a,b)=>a.amount>b.amount?a:b);

    let expenseBox = document.createElement("div");

    expenseBox.className = "summary-box";

    expenseBox.innerHTML =
      `💸 Highest Expense: <strong>${topExpense.description}</strong> (₹${topExpense.amount})`;

    summary.appendChild(expenseBox);
  }
}
// =====================
// CHANGE BUDGET FEATURE
// =====================

const changeBudgetBtn = document.getElementById("change-budget-btn");

if (changeBudgetBtn) {

  changeBudgetBtn.addEventListener("click", function () {

    let currentBudget =
      Number(localStorage.getItem("budget")) || 20000;

    let newBudget = prompt(
      `Current budget is ₹${currentBudget}\nEnter new budget:`
    );

    newBudget = Number(newBudget);

    if (newBudget && newBudget > 0) {

      localStorage.setItem("budget", newBudget);

      updateBudget();

      alert("Budget updated successfully!");

    } else {

      alert("Please enter a valid budget!");

    }

  });

}
  
  // =====================
  renderAll();

});

const settingsForm = document.getElementById("settings-form");

if (settingsForm) {
  settingsForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const userSettings = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      currency: document.getElementById("currency").value,
      budgetType: document.getElementById("budget-type").value
    };

    localStorage.setItem("settings", JSON.stringify(userSettings));

    alert("Settings saved!");
  });
}

// =====================
// LOAD PROFILE DATA
// =====================
if (document.getElementById("profile-name")) {

  let settings = JSON.parse(localStorage.getItem("settings")) || {};
  let currentUser = localStorage.getItem("currentUser");

  document.getElementById("profile-name").innerText =
    settings.name || currentUser || "User";

  document.getElementById("profile-email").innerText =
    settings.email || currentUser || "";

  document.getElementById("profile-currency").innerText =
    settings.currency === "USD" ? "USD ($)" :
    settings.currency === "EUR" ? "EUR (€)" : "INR (₹)";

  document.getElementById("profile-budget").innerText =
    settings.budgetType === "weekly" ? "Weekly" : "Monthly";

  document.getElementById("profile-year").innerText =
    new Date().getFullYear();
}

function deleteTransaction(index) {

  let users = JSON.parse(localStorage.getItem("users")) || {};
  let currentUser = localStorage.getItem("currentUser");

  if (!users[currentUser]) return;

  let userTransactions = users[currentUser].transactions || [];

  userTransactions.splice(index, 1);

  users[currentUser].transactions = userTransactions;
  localStorage.setItem("users", JSON.stringify(users));

  location.reload();
}