let currentInput = "0";
let previousInput = "";
let operator = null;
let waitForNewValue = false;
let expression = "";

const resultDisplay = document.getElementById('result');
const historyDisplay = document.getElementById('history');
const calculatorScreen = document.getElementById('calculator-screen');
const secretScreen = document.getElementById('secret-screen');

// ==========================================
// --- TUS NOTAS SECRETAS (EDITA AQUÍ) ---
// ==========================================
// Escribe lo que quieras. Usa \n para saltos de línea.
const notasSecretas = [
    {
        titulo: "📝 Nota 1",
        contenido: "Escribe aquí tu primer texto secreto.\nPuedes usar varias líneas."
    },
    {
        titulo: "🔑 Contraseñas",
        contenido: "WiFi: 12345678\nBanco: MiClave2024\nEmail: pass123"
    },
    {
        titulo: "📌 Recordatorios",
        contenido: "Llamar al médico el martes.\nComprar pan y leche."
    }
];

// ==========================================
// --- FUNCIONES DE LA BÓVEDA ---
// ==========================================

function loadVault() {
    const container = document.getElementById('formulas-container');
    container.innerHTML = ''; // Limpiar

    // Solo mostramos las notas
    container.innerHTML = notasSecretas.map(n => `
        <div class="formula-card note-card">
            <h3>${n.titulo}</h3>
            <p style="white-space: pre-wrap;">${n.contenido}</p>
        </div>
    `).join('');
}

// --- LÓGICA DE LA CALCULADORA ---

function updateDisplay() {
    let displayValue = currentInput;
    if (displayValue.length > 12 && !displayValue.includes('e')) {
        displayValue = parseFloat(displayValue).toPrecision(10);
    }
    resultDisplay.innerText = displayValue;
    historyDisplay.innerText = expression;
}

function appendNumber(num) {
    if (waitForNewValue) {
        currentInput = num;
        waitForNewValue = false;
    } else {
        if (currentInput === "0" && num !== ".") {
            currentInput = num;
        } else {
            if (num === "." && currentInput.includes(".")) return;
            currentInput += num;
        }
    }
    updateDisplay();
}

function appendOperator(op) {
    if (operator && waitForNewValue) {
        operator = op;
        expression = `${previousInput} ${getSymbol(op)}`;
        updateDisplay();
        return;
    }
    if (operator && !waitForNewValue) {
        calculate();
    }
    previousInput = currentInput;
    operator = op;
    waitForNewValue = true;
    expression = `${previousInput} ${getSymbol(op)}`;
    updateDisplay();
}

function getSymbol(op) {
    switch(op) {
        case '+': return '+';
        case '-': return '−';
        case '*': return '×';
        case '/': return '÷';
        default: return op;
    }
}

function calculate() {
    // --- CÓDIGO SECRETO: 1 2 3 = ---
    if (currentInput === "123" && !operator) {
        openVault();
        return;
    }

    if (!operator || !previousInput) return;

    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    let result = 0;

    if (isNaN(prev) || isNaN(current)) return;

    switch (operator) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/': 
            if (current === 0) {
                currentInput = "Error";
                expression = "";
                operator = null;
                waitForNewValue = true;
                updateDisplay();
                return;
            }
            result = prev / current; 
            break;
        case '%': 
            result = prev * (current / 100);
            break;
        default: return;
    }

    result = Math.round(result * 100000000) / 100000000;
    currentInput = result.toString();
    expression = `${previousInput} ${getSymbol(operator)} ${currentInput} =`;
    operator = null;
    previousInput = "";
    waitForNewValue = true;
    updateDisplay();
}

function clearAll() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    waitForNewValue = false;
    expression = "";
    updateDisplay();
}

function deleteLast() {
    if (waitForNewValue) return;
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = "0";
    }
    updateDisplay();
}

// --- ABRIR Y CERRAR LA BÓVEDA ---
function openVault() {
    clearAll();
    loadVault();
    calculatorScreen.classList.add('hidden');
    secretScreen.classList.remove('hidden');
}

function closeVault() {
    secretScreen.classList.add('hidden');
    calculatorScreen.classList.remove('hidden');
}

// Iniciar
updateDisplay();