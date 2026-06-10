let expression = '';
let justCalculated = false;

// Append character to expression
function appendToExpr(value) {
  const exprEl   = document.getElementById('expression');
  const resultEl = document.getElementById('result');

  // If user types a number right after =, start fresh
  if (justCalculated && !isNaN(value) && value !== '.') {
    expression = '';
    justCalculated = false;
  }

  // Prevent multiple operators in a row
  const lastChar = expression.slice(-1);
  const operators = ['+', '-', '*', '/', '%'];
  if (operators.includes(value) && operators.includes(lastChar)) {
    expression = expression.slice(0, -1);
  }

  // Prevent multiple decimal points in same number
  if (value === '.') {
    const parts = expression.split(/[\+\-\*\/\%]/);
    const currentNum = parts[parts.length - 1];
    if (currentNum.includes('.')) return;
  }

  expression += value;
  exprEl.textContent  = formatExpression(expression);
  resultEl.textContent = liveEval(expression);
  justCalculated = false;
}

// Show friendly operator symbols in expression display
function formatExpression(expr) {
  return expr
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/-/g,  ' − ')
    .replace(/%/g,  ' % ');
}

// Live evaluation while typing
function liveEval(expr) {
  if (!expr) return '0';
  try {
    let evalExpr = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
    let val = Function('"use strict"; return (' + evalExpr + ')')();
    if (!isFinite(val)) return 'Error';
    return parseFloat(val.toFixed(10)).toString();
  } catch (e) {
    return expression ? expression.slice(-1) : '0';
  }
}

// Final calculation on = press
function calculate() {
  if (!expression) return;
  const resultEl = document.getElementById('result');
  const exprEl   = document.getElementById('expression');

  try {
    let evalExpr = expression.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
    let val = Function('"use strict"; return (' + evalExpr + ')')();

    if (!isFinite(val)) {
      resultEl.textContent = 'Error';
      expression = '';
      return;
    }

    let result = parseFloat(val.toFixed(10)).toString();
    exprEl.textContent   = formatExpression(expression) + ' =';
    resultEl.textContent = result;
    expression           = result;
    justCalculated       = true;

  } catch (e) {
    resultEl.textContent = 'Error';
    expression = '';
  }
}

// AC — clear everything
function clearAll() {
  expression = '';
  document.getElementById('expression').textContent = '';
  document.getElementById('result').textContent     = '0';
  justCalculated = false;
}

// Backspace — delete last character
function deleteLast() {
  if (justCalculated) { clearAll(); return; }
  expression = expression.slice(0, -1);
  document.getElementById('expression').textContent = formatExpression(expression);
  document.getElementById('result').textContent     = liveEval(expression) || '0';
}

// Toggle positive / negative
function toggleSign() {
  if (!expression || expression === '0') return;
  if (expression.startsWith('-')) {
    expression = expression.slice(1);
  } else {
    expression = '-' + expression;
  }
  document.getElementById('expression').textContent = formatExpression(expression);
  document.getElementById('result').textContent     = liveEval(expression);
}

// Keyboard support
document.addEventListener('keydown', function(e) {
  if (e.key >= '0' && e.key <= '9') appendToExpr(e.key);
  else if (e.key === '+') appendToExpr('+');
  else if (e.key === '-') appendToExpr('-');
  else if (e.key === '*') appendToExpr('*');
  else if (e.key === '/') { e.preventDefault(); appendToExpr('/'); }
  else if (e.key === '%') appendToExpr('%');
  else if (e.key === '.') appendToExpr('.');
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace') deleteLast();
  else if (e.key === 'Escape') clearAll();
});