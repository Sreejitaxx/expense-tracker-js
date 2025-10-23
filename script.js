// Select elements
const form = document.getElementById('expense-form');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const notesInput = document.getElementById('notes');
const tableBody = document.querySelector('#expense-table tbody');
const totalExpenseEl = document.getElementById('total-expense');
const categoryChartCtx = document.getElementById('category-chart').getContext('2d');

let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let editingId = null;

// Functions
function saveExpenses() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

function displayExpenses() {
    tableBody.innerHTML = '';
    expenses.forEach((expense, index) => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>₹${expense.amount}</td>
            <td>${expense.category}</td>
            <td>${expense.date}</td>
            <td>${expense.notes}</td>
            <td>
                <button class="edit" onclick="editExpense(${index})">Edit</button>
                <button class="delete" onclick="deleteExpense(${index})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    updateSummary();
}

function addExpense(e) {
    e.preventDefault();

    const expenseData = {
        amount: parseFloat(amountInput.value),
        category: categoryInput.value,
        date: dateInput.value,
        notes: notesInput.value
    };

    if (editingId !== null) {
        expenses[editingId] = expenseData;
        editingId = null;
    } else {
        expenses.push(expenseData);
    }

    saveExpenses();
    displayExpenses();
    form.reset();
}

function editExpense(index) {
    const expense = expenses[index];
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.date;
    notesInput.value = expense.notes;
    editingId = index;
}

function deleteExpense(index) {
    expenses.splice(index, 1);
    saveExpenses();
    displayExpenses();
}

function updateSummary() {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    totalExpenseEl.textContent = total.toFixed(2);

    // Update category chart
    const categoryMap = {};
    expenses.forEach(exp => {
        categoryMap[exp.category] = (categoryMap[exp.category] || 0) + exp.amount;
    });

    const chartLabels = Object.keys(categoryMap);
    const chartData = Object.values(categoryMap);

    if (window.categoryChart) window.categoryChart.destroy();

    window.categoryChart = new Chart(categoryChartCtx, {
        type: 'bar',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Expenses by Category',
                data: chartData,
                backgroundColor: '#007bff'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });
}

// Event Listener
form.addEventListener('submit', addExpense);

// Initial Display
displayExpenses();
