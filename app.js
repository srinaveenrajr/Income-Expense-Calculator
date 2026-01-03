const STORAGE_KEY = "inc_exp_calc_v1";
const entryForm = document.getElementById("entry-form");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const saveBtn = document.getElementById("save-btn");
const resetBtn = document.getElementById("reset-btn");
const entriesList = document.getElementById("entries-list");
const emptyNote = document.getElementById("empty-note");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const netBalanceEl = document.getElementById("net-balance");
const filterRadios = document.querySelectorAll('input[name="filter"]');

let entries = [];
let editingId = null;

loadEntries();
render();

entryForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const description = descInput.value.trim();
  const amountStr = amountInput.value.trim();
  const type = document.querySelector('input[name="entry-type"]:checked').value;

  if (!description || !amountStr) {
    alert("Please provide description and amount.");
    return;
  }

  const amount = parseFloat(amountStr);
  if (isNaN(amount) || amount <= 0) {
    alert("Enter valid amount greater than 0.");
    return;
  }

  if (editingId) {
    updateEntry(editingId, { description, amount, type });
  } else {
    addEntry({ description, amount, type });
  }

  resetForm();
  render();
});

resetBtn.addEventListener("click", () => {
  resetForm();
});

filterRadios.forEach((radio) => {
  radio.addEventListener("change", render);
});

function addEntry({ description, amount, type }) {
  const entry = {
    id: Date.now().toString(),
    description,
    amount: Number(amount),
    type,
  };
  entries.unshift(entry);
  saveEntries();
}

function updateEntry(id, { description, amount, type }) {
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return;

  entries[index] = { ...entries[index], description, amount, type };
  editingId = null;

  saveBtn.textContent = "Add";
  saveEntries();
}

function deleteEntry(id) {
  if (!confirm("Delete this entry?")) return;

  entries = entries.filter((e) => e.id !== id);
  saveEntries();
  render();
}

function render() {
  renderTotals();
  renderList();
}

function renderTotals() {
  const income = entries
    .filter((e) => e.type === "income")
    .reduce((s, e) => s + e.amount, 0);

  const expense = entries
    .filter((e) => e.type === "expense")
    .reduce((s, e) => s + e.amount, 0);

  const net = income - expense;

  totalIncomeEl.textContent = formatCurrency(income);
  totalExpenseEl.textContent = formatCurrency(expense);
  netBalanceEl.textContent = formatCurrency(net);

  netBalanceEl.style.color = net < 0 ? "var(--expense)" : "var(--accent)";
}

function renderList() {
  const filter = document.querySelector('input[name="filter"]:checked').value;
  const visible =
    filter === "all" ? entries : entries.filter((e) => e.type === filter);

  entriesList.innerHTML = "";

  if (visible.length === 0) {
    emptyNote.style.display = "block";
    return;
  } else {
    emptyNote.style.display = "none";
  }

  visible.forEach((entry) => {
    const li = document.createElement("li");
    li.className = `entry-item ${entry.type}`;

    const left = document.createElement("div");

    const desc = document.createElement("div");
    desc.className = "desc";
    desc.textContent = entry.description;

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = `${formatCurrency(entry.amount)} • ${capitalize(
      entry.type
    )}`;

    left.appendChild(desc);
    left.appendChild(meta);

    const right = document.createElement("div");

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.innerHTML = "🖋️";
    editBtn.onclick = () => startEditing(entry.id);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "icon-btn";
    deleteBtn.innerHTML = "🗑️";
    deleteBtn.onclick = () => deleteEntry(entry.id);

    right.appendChild(editBtn);
    right.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(right);

    entriesList.appendChild(li);
  });
}

function startEditing(id) {
  const entry = entries.find((e) => e.id === id);
  if (!entry) return;

  editingId = id;

  descInput.value = entry.description;
  amountInput.value = entry.amount;

  if (entry.type === "income") {
    document.getElementById("type-income").checked = true;
  } else {
    document.getElementById("type-expense").checked = true;
  }

  saveBtn.textContent = "Update";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  entryForm.reset();
  editingId = null;
  saveBtn.textContent = "Add";
  document.getElementById("type-income").checked = true;
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadEntries() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    entries = JSON.parse(data).map((e) => ({
      ...e,
      amount: Number(e.amount),
    }));
  }
}

function formatCurrency(num) {
  const sign = num < 0 ? "-" : "";
  const value = Math.abs(Number(num) || 0).toFixed(2);
  return `${sign}₹${Number(value).toLocaleString("en-IN")}`;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
