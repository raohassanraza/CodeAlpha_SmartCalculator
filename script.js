"use strict";

/* =========================================
   NOVACALC — PROFESSIONAL CALCULATOR
   Developed by Hassan Raza
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     ELEMENT SELECTION
  ========================= */

  const currentOperation = document.getElementById("currentOperation");
  const previousOperation = document.getElementById("previousOperation");

  const calculatorButtons = document.querySelectorAll(
    ".calculator-button"
  );

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  const copyResultButton = document.getElementById(
    "copyResultButton"
  );

  const clearHistoryButton = document.getElementById(
    "clearHistoryButton"
  );

  const historyList = document.getElementById("historyList");
  const emptyHistory = document.getElementById("emptyHistory");
  const historyPanel = document.getElementById("historyPanel");

  const historyMobileButton = document.getElementById(
    "historyMobileButton"
  );

  const closeHistoryButton = document.getElementById(
    "closeHistoryButton"
  );

  const historyOverlay = document.getElementById(
    "historyOverlay"
  );

  const toastMessage = document.getElementById("toastMessage");
  const toastText = document.getElementById("toastText");

  /* =========================
     CALCULATOR STATE
  ========================= */

  let expression = "";
  let lastResult = "0";
  let calculationFinished = false;

  let calculationHistory = loadHistory();

  /* =========================
     LOCAL STORAGE HELPERS
  ========================= */

  function loadHistory() {
    try {
      const savedHistory = localStorage.getItem(
        "novaCalcHistory"
      );

      return savedHistory
        ? JSON.parse(savedHistory)
        : [];
    } catch (error) {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(
        "novaCalcHistory",
        JSON.stringify(calculationHistory)
      );
    } catch (error) {
      showToast("History could not be saved", "error");
    }
  }

  /* =========================
     DISPLAY FUNCTIONS
  ========================= */

  function formatExpression(value) {
    if (!value) {
      return "0";
    }

    return value
      .replaceAll("*", "×")
      .replaceAll("/", "÷")
      .replaceAll("-", "−");
  }

  function updateDisplay() {
    currentOperation.textContent =
      formatExpression(expression || lastResult || "0");

    currentOperation.scrollLeft =
      currentOperation.scrollWidth;
  }

  function setPreviousDisplay(text) {
    previousOperation.textContent = text;
  }

  /* =========================
     INPUT HANDLING
  ========================= */

  function inputValue(value) {
    const operators = ["+", "-", "*", "/"];
    const lastCharacter = expression.slice(-1);

    /*
      If a result is already displayed and the user
      enters a number, begin a fresh calculation.
    */

    if (
      calculationFinished &&
      !operators.includes(value)
    ) {
      expression = "";
      calculationFinished = false;
      setPreviousDisplay("Start calculating");
    }

    /*
      If an operator is entered after a result,
      continue calculation using that result.
    */

    if (
      calculationFinished &&
      operators.includes(value)
    ) {
      expression = lastResult;
      calculationFinished = false;
    }

    /* Number input */

    if (/^\d$/.test(value)) {
      if (expression === "0") {
        expression = value;
      } else {
        expression += value;
      }

      limitExpressionLength();
      updateDisplay();
      return;
    }

    /* Decimal input */

    if (value === ".") {
      addDecimal();
      return;
    }

    /* Operator input */

    if (operators.includes(value)) {
      addOperator(value);
    }
  }

  function addDecimal() {
    const lastNumber = getLastNumber();

    if (lastNumber.includes(".")) {
      showToast("Decimal already added", "error");
      return;
    }

    if (
      expression === "" ||
      isOperator(expression.slice(-1))
    ) {
      expression += "0.";
    } else {
      expression += ".";
    }

    calculationFinished = false;
    updateDisplay();
  }

  function addOperator(operator) {
    if (!expression && operator !== "-") {
      return;
    }

    if (expression === "-" && operator !== "-") {
      return;
    }

    const lastCharacter = expression.slice(-1);

    /*
      Allow a negative number after another operator.
      Example: 10 × -2
    */

    if (
      operator === "-" &&
      lastCharacter !== "-" &&
      isOperator(lastCharacter)
    ) {
      expression += operator;
      updateDisplay();
      return;
    }

    /*
      Replace the previous operator if the user
      presses another operator.
    */

    if (isOperator(lastCharacter)) {
      expression =
        expression.slice(0, -1) + operator;
    } else {
      expression += operator;
    }

    calculationFinished = false;
    updateDisplay();
  }

  function isOperator(character) {
    return ["+", "-", "*", "/"].includes(character);
  }

  function getLastNumber() {
    const parts = expression.split(/[+\-*/]/);
    return parts[parts.length - 1] || "";
  }

  function limitExpressionLength() {
    const maximumLength = 42;

    if (expression.length > maximumLength) {
      expression = expression.slice(0, maximumLength);
      showToast("Maximum input length reached", "error");
    }
  }

  /* =========================
     CLEAR AND DELETE
  ========================= */

  function clearCalculator() {
    expression = "";
    lastResult = "0";
    calculationFinished = false;

    setPreviousDisplay("Start calculating");
    updateDisplay();
  }

  function deleteLastCharacter() {
    if (calculationFinished) {
      clearCalculator();
      return;
    }

    expression = expression.slice(0, -1);
    updateDisplay();
  }

  /* =========================
     PERCENTAGE
  ========================= */

  function calculatePercentage() {
    if (!expression) {
      return;
    }

    const numberMatch = expression.match(
      /(-?\d*\.?\d+)$/
    );

    if (!numberMatch) {
      showToast("Select a number first", "error");
      return;
    }

    const originalNumber = numberMatch[0];
    const percentageValue =
      Number(originalNumber) / 100;

    expression =
      expression.slice(
        0,
        expression.length - originalNumber.length
      ) + cleanNumber(percentageValue);

    calculationFinished = false;
    updateDisplay();
  }

  /* =========================
     POSITIVE / NEGATIVE
  ========================= */

  function toggleNumberSign() {
    if (!expression) {
      expression = "-";
      updateDisplay();
      return;
    }

    if (calculationFinished) {
      const changedResult =
        Number(lastResult) * -1;

      lastResult = cleanNumber(changedResult);
      expression = lastResult;
      calculationFinished = false;

      updateDisplay();
      return;
    }

    const numberMatch = expression.match(
      /(-?\d*\.?\d+)$/
    );

    if (!numberMatch) {
      return;
    }

    const currentNumber = numberMatch[0];
    const numberStart =
      expression.length - currentNumber.length;

    let changedNumber;

    if (currentNumber.startsWith("-")) {
      changedNumber = currentNumber.slice(1);
    } else {
      changedNumber = `-${currentNumber}`;
    }

    expression =
      expression.slice(0, numberStart) +
      changedNumber;

    updateDisplay();
  }

  /* =========================
     EXPRESSION CALCULATION
  ========================= */

  function calculateResult() {
    if (!expression) {
      return;
    }

    let finalExpression = expression;

    /*
      Remove an unfinished operator from the end.
    */

    while (
      finalExpression &&
      isOperator(finalExpression.slice(-1))
    ) {
      finalExpression = finalExpression.slice(0, -1);
    }

    if (!finalExpression || finalExpression === "-") {
      return;
    }

    try {
      const result = evaluateExpression(finalExpression);

      if (!Number.isFinite(result)) {
        throw new Error("Invalid calculation");
      }

      const formattedResult = cleanNumber(result);
      const historyExpression =
        formatExpression(finalExpression);

      setPreviousDisplay(
        `${historyExpression} =`
      );

      lastResult = formattedResult;
      expression = formattedResult;
      calculationFinished = true;

      addToHistory(
        historyExpression,
        formattedResult
      );

      updateDisplay();
    } catch (error) {
      setPreviousDisplay("Unable to calculate");
      expression = "";
      lastResult = "0";
      calculationFinished = false;

      currentOperation.textContent = "Error";

      showToast(
        error.message === "Cannot divide by zero"
          ? "Cannot divide by zero"
          : "Invalid calculation",
        "error"
      );
    }
  }

  /*
    Custom arithmetic calculator.
    It avoids using JavaScript eval().
  */

  function evaluateExpression(value) {
    const tokens = tokenizeExpression(value);
    const values = [];
    const operators = [];

    const precedence = {
      "+": 1,
      "-": 1,
      "*": 2,
      "/": 2
    };

    tokens.forEach((token) => {
      if (typeof token === "number") {
        values.push(token);
        return;
      }

      while (
        operators.length > 0 &&
        precedence[operators.at(-1)] >=
          precedence[token]
      ) {
        applyOperation(values, operators.pop());
      }

      operators.push(token);
    });

    while (operators.length > 0) {
      applyOperation(values, operators.pop());
    }

    if (
      values.length !== 1 ||
      Number.isNaN(values[0])
    ) {
      throw new Error("Invalid calculation");
    }

    return values[0];
  }

  function tokenizeExpression(value) {
    const tokens = [];
    let currentNumber = "";

    for (let index = 0; index < value.length; index++) {
      const character = value[index];
      const previousCharacter = value[index - 1];

      const isUnaryMinus =
        character === "-" &&
        (
          index === 0 ||
          isOperator(previousCharacter)
        );

      if (
        /\d|\./.test(character) ||
        isUnaryMinus
      ) {
        currentNumber += character;
        continue;
      }

      if (isOperator(character)) {
        if (
          currentNumber === "" ||
          currentNumber === "-"
        ) {
          throw new Error("Invalid calculation");
        }

        tokens.push(Number(currentNumber));
        tokens.push(character);
        currentNumber = "";
        continue;
      }

      throw new Error("Invalid calculation");
    }

    if (
      currentNumber === "" ||
      currentNumber === "-"
    ) {
      throw new Error("Invalid calculation");
    }

    tokens.push(Number(currentNumber));

    if (
      tokens.some(
        (token) =>
          typeof token === "number" &&
          Number.isNaN(token)
      )
    ) {
      throw new Error("Invalid calculation");
    }

    return tokens;
  }

  function applyOperation(values, operator) {
    if (values.length < 2) {
      throw new Error("Invalid calculation");
    }

    const secondNumber = values.pop();
    const firstNumber = values.pop();

    let result;

    switch (operator) {
      case "+":
        result = firstNumber + secondNumber;
        break;

      case "-":
        result = firstNumber - secondNumber;
        break;

      case "*":
        result = firstNumber * secondNumber;
        break;

      case "/":
        if (secondNumber === 0) {
          throw new Error("Cannot divide by zero");
        }

        result = firstNumber / secondNumber;
        break;

      default:
        throw new Error("Invalid calculation");
    }

    values.push(result);
  }

  function cleanNumber(number) {
    const roundedNumber =
      Math.round(
        (number + Number.EPSILON) * 100000000
      ) / 100000000;

    if (Object.is(roundedNumber, -0)) {
      return "0";
    }

    return String(roundedNumber);
  }

  /* =========================
     CALCULATION HISTORY
  ========================= */

  function addToHistory(historyExpression, result) {
    const historyEntry = {
      id: Date.now(),
      expression: historyExpression,
      result,
      createdAt: new Date().toISOString()
    };

    calculationHistory.unshift(historyEntry);

    /*
      Keep only the most recent 20 calculations.
    */

    calculationHistory =
      calculationHistory.slice(0, 20);

    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    historyList
      .querySelectorAll(".history-item")
      .forEach((item) => item.remove());

    if (calculationHistory.length === 0) {
      emptyHistory.style.display = "grid";
      return;
    }

    emptyHistory.style.display = "none";

    calculationHistory.forEach((historyEntry) => {
      const historyItem =
        document.createElement("article");

      historyItem.className = "history-item";
      historyItem.dataset.id = historyEntry.id;

      const historyExpression =
        document.createElement("p");

      historyExpression.className =
        "history-expression";

      historyExpression.textContent =
        historyEntry.expression;

      const historyResult =
        document.createElement("p");

      historyResult.className = "history-result";
      historyResult.textContent =
        `= ${historyEntry.result}`;

      const deleteButton =
        document.createElement("button");

      deleteButton.type = "button";
      deleteButton.className =
        "delete-history-item";

      deleteButton.setAttribute(
        "aria-label",
        "Delete calculation"
      );

      deleteButton.innerHTML =
        '<i class="fa-solid fa-trash-can"></i>';

      /*
        Clicking history result loads it back
        into the calculator.
      */

      historyItem.addEventListener("click", () => {
        expression = historyEntry.result;
        lastResult = historyEntry.result;
        calculationFinished = false;

        setPreviousDisplay(
          `${historyEntry.expression} =`
        );

        updateDisplay();
        closeHistoryPanel();
      });

      deleteButton.addEventListener(
        "click",
        (event) => {
          event.stopPropagation();
          deleteHistoryItem(historyEntry.id);
        }
      );

      historyItem.append(
        historyExpression,
        historyResult,
        deleteButton
      );

      historyList.appendChild(historyItem);
    });
  }

  function deleteHistoryItem(historyId) {
    calculationHistory =
      calculationHistory.filter(
        (historyEntry) =>
          historyEntry.id !== historyId
      );

    saveHistory();
    renderHistory();
    showToast("Calculation removed");
  }

  function clearHistory() {
    if (calculationHistory.length === 0) {
      showToast("History is already empty");
      return;
    }

    calculationHistory = [];
    saveHistory();
    renderHistory();

    showToast("Calculation history cleared");
  }

  /* =========================
     COPY RESULT
  ========================= */

  async function copyResult() {
    const resultToCopy =
      expression || lastResult || "0";

    try {
      await navigator.clipboard.writeText(
        resultToCopy
      );

      showToast("Result copied successfully");
    } catch (error) {
      /*
        Fallback for browsers where the clipboard
        API is unavailable.
      */

      const temporaryInput =
        document.createElement("textarea");

      temporaryInput.value = resultToCopy;
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";

      document.body.appendChild(temporaryInput);
      temporaryInput.select();

      document.execCommand("copy");
      temporaryInput.remove();

      showToast("Result copied successfully");
    }
  }

  /* =========================
     DARK / LIGHT THEME
  ========================= */

  function loadTheme() {
    const savedTheme =
      localStorage.getItem("novaCalcTheme");

    if (savedTheme === "light") {
      document.body.classList.add("light-theme");
    }

    updateThemeIcon();
  }

  function changeTheme() {
    document.body.classList.toggle("light-theme");

    const currentTheme =
      document.body.classList.contains("light-theme")
        ? "light"
        : "dark";

    localStorage.setItem(
      "novaCalcTheme",
      currentTheme
    );

    updateThemeIcon();

    showToast(
      currentTheme === "light"
        ? "Light theme activated"
        : "Dark theme activated"
    );
  }

  function updateThemeIcon() {
    const lightThemeActive =
      document.body.classList.contains("light-theme");

    themeIcon.className = lightThemeActive
      ? "fa-regular fa-sun"
      : "fa-regular fa-moon";
  }

  /* =========================
     MOBILE HISTORY PANEL
  ========================= */

  function openHistoryPanel() {
    historyPanel.classList.add("open");
    historyOverlay.classList.add("show");

    historyOverlay.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.style.overflow = "hidden";
  }

  function closeHistoryPanel() {
    historyPanel.classList.remove("open");
    historyOverlay.classList.remove("show");

    historyOverlay.setAttribute(
      "aria-hidden",
      "true"
    );

    document.body.style.overflow = "";
  }

  /* =========================
     TOAST NOTIFICATION
  ========================= */

  let toastTimer;

  function showToast(message, type = "success") {
    clearTimeout(toastTimer);

    toastText.textContent = message;

    const toastIcon =
      toastMessage.querySelector("i");

    if (type === "error") {
      toastIcon.className =
        "fa-solid fa-circle-exclamation";

      toastIcon.style.color = "var(--danger)";
    } else {
      toastIcon.className =
        "fa-solid fa-circle-check";

      toastIcon.style.color = "var(--success)";
    }

    toastMessage.classList.add("show");

    toastTimer = setTimeout(() => {
      toastMessage.classList.remove("show");
    }, 2200);
  }

  /* =========================
     BUTTON ANIMATION
  ========================= */

  function animateButton(button) {
    if (!button) {
      return;
    }

    button.classList.add("button-active");

    setTimeout(() => {
      button.classList.remove("button-active");
    }, 140);
  }

  /* =========================
     CALCULATOR BUTTON EVENTS
  ========================= */

  calculatorButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.value;
      const action = button.dataset.action;

      animateButton(button);

      if (value !== undefined) {
        inputValue(value);
        return;
      }

      switch (action) {
        case "clear":
          clearCalculator();
          break;

        case "delete":
          deleteLastCharacter();
          break;

        case "percentage":
          calculatePercentage();
          break;

        case "toggle-sign":
          toggleNumberSign();
          break;

        case "calculate":
          calculateResult();
          break;
      }
    });
  });

  /* =========================
     KEYBOARD SUPPORT
  ========================= */

  document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/^\d$/.test(key)) {
      event.preventDefault();
      inputValue(key);

      animateButton(
        document.querySelector(
          `[data-value="${key}"]`
        )
      );

      return;
    }

    if (["+", "-", "*", "/", "."].includes(key)) {
      event.preventDefault();
      inputValue(key);

      animateButton(
        document.querySelector(
          `[data-value="${key}"]`
        )
      );

      return;
    }

    if (key === "Enter" || key === "=") {
      event.preventDefault();
      calculateResult();

      animateButton(
        document.querySelector(
          '[data-action="calculate"]'
        )
      );

      return;
    }

    if (key === "Backspace") {
      event.preventDefault();
      deleteLastCharacter();

      animateButton(
        document.querySelector(
          '[data-action="delete"]'
        )
      );

      return;
    }

    if (
      key === "Escape" ||
      key.toLowerCase() === "c"
    ) {
      event.preventDefault();
      clearCalculator();

      animateButton(
        document.querySelector(
          '[data-action="clear"]'
        )
      );

      return;
    }

    if (key === "%") {
      event.preventDefault();
      calculatePercentage();

      animateButton(
        document.querySelector(
          '[data-action="percentage"]'
        )
      );
    }
  });

  /* =========================
     OTHER EVENT LISTENERS
  ========================= */

  themeToggle.addEventListener(
    "click",
    changeTheme
  );

  copyResultButton.addEventListener(
    "click",
    copyResult
  );

  clearHistoryButton.addEventListener(
    "click",
    clearHistory
  );

  historyMobileButton.addEventListener(
    "click",
    openHistoryPanel
  );

  closeHistoryButton.addEventListener(
    "click",
    closeHistoryPanel
  );

  historyOverlay.addEventListener(
    "click",
    closeHistoryPanel
  );

  window.addEventListener("resize", () => {
    if (window.innerWidth > 880) {
      closeHistoryPanel();
    }
  });

  /* =========================
     APPLICATION START
  ========================= */

  loadTheme();
  renderHistory();
  updateDisplay();
});