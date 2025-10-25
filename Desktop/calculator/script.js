document.addEventListener('DOMContentLoaded', () => {
    const display = document.querySelector('.calculator-display');
    const buttons = document.querySelector('.calculator-buttons');

    // An object to hold the calculator's state
    const calculatorState = {
        displayValue: '0',
        firstOperand: null,
        operator: null,
        waitingForSecondOperand: false,
    };

    function updateDisplay() {
        // Update the value of the input element
        display.value = calculatorState.displayValue;
    }

    // Initialize display
    updateDisplay();

    function inputDigit(digit) {
        const { displayValue, waitingForSecondOperand } = calculatorState;

        if (waitingForSecondOperand === true) {
            calculatorState.displayValue = digit;
            calculatorState.waitingForSecondOperand = false;
        } else {
            // Overwrite '0' if it's the current value, otherwise append
            calculatorState.displayValue = displayValue === '0' ? digit : displayValue + digit;
        }
    }

    function inputDecimal(dot) {
        // If we are waiting for the second operand, start with '0.'
        if (calculatorState.waitingForSecondOperand === true) {
            calculatorState.displayValue = '0.';
            calculatorState.waitingForSecondOperand = false;
            return;
        }

        // Only add a decimal point if one doesn't already exist
        if (!calculatorState.displayValue.includes(dot)) {
            calculatorState.displayValue += dot;
        }
    }

    const performCalculation = {
        '/': (first, second) => (second === 0 ? 'Error' : first / second),
        '*': (first, second) => first * second,
        '+': (first, second) => first + second,
        '-': (first, second) => first - second,
    };

    function handleOperator(nextOperator) {
        const { firstOperand, displayValue, operator } = calculatorState;
        const inputValue = parseFloat(displayValue);

        // If an operator exists and we are waiting for a new number,
        // the user is changing the operator.
        if (operator && calculatorState.waitingForSecondOperand) {
            calculatorState.operator = nextOperator;
            return;
        }

        // If firstOperand is null, set it to the current input value.
        if (firstOperand === null && !isNaN(inputValue)) {
            calculatorState.firstOperand = inputValue;
        } else if (operator) {
            // If an operator already exists, perform the calculation.
            const result = performCalculation[operator](firstOperand, inputValue);

            if (result === 'Error') {
                resetCalculator();
                calculatorState.displayValue = 'Error';
                return;
            }
            
            // Format result to avoid long decimals and use it as the new first operand
            const formattedResult = parseFloat(result.toFixed(7));
            calculatorState.displayValue = String(formattedResult);
            calculatorState.firstOperand = formattedResult;
        }

        calculatorState.waitingForSecondOperand = true;
        calculatorState.operator = nextOperator;
    }

    function resetCalculator() {
        calculatorState.displayValue = '0';
        calculatorState.firstOperand = null;
        calculatorState.operator = null;
        calculatorState.waitingForSecondOperand = false;
    }

    buttons.addEventListener('click', (event) => {
        const { target } = event; // The element that was clicked

        // Exit if the clicked element is not a button
        if (!target.matches('button')) {
            return;
        }

        const { action } = target.dataset; // Get data-action attribute
        const keyContent = target.textContent; // Get the text content of the button

        if (action === 'clear') {
            resetCalculator();
        } else if (action === 'decimal') {
            inputDecimal(keyContent);
        } else if (target.classList.contains('operator')) {
            handleOperator(keyContent);
        } else if (action === 'calculate') {
            // On '=', perform the final calculation
            const { firstOperand, displayValue, operator } = calculatorState;
            if (operator && firstOperand !== null) {
                handleOperator(keyContent); // Temporarily treat '=' like another operator
                calculatorState.waitingForSecondOperand = true;
                calculatorState.operator = null; // Clear operator after calculation
            }
        } else {
            // It must be a digit
            inputDigit(keyContent);
        }
        
        updateDisplay();
    });
});
