"use strict";

const alphabetOriginal = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const alphabetPolish = "AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUWVXYZŹŻ";
const alphabetPolishLower = "aąbcćdeęfghijklłmnńoópqrsśtuwvxyzźż";
const polishDiacritics = "ĄĆĘŁŃÓŚŹŻ";

const header = document.getElementById("header");
const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");
const shiftInput = document.getElementById("shift");
const inputText = document.getElementById("input-text");
const outputText = document.getElementById("output-text");
const characterCount = document.getElementById("character-count");
const outputStatus = document.getElementById("output-status");
const copyToast = document.getElementById("copy-toast");
let lastOperation = "";

function normalizeShift(value) {
  const number = Number.parseInt(value, 10);
  if (Number.isNaN(number)) return 0;
  return number;
}

function shiftLetter(char, shift) {
  if (polishDiacritics.includes(char)) {
    const index = alphabetPolish.indexOf(char);
    return alphabetPolish[(index + shift + alphabetPolish.length) % alphabetPolish.length];
  }
  const index = alphabetOriginal.indexOf(char);
  if (index === -1) return char;
  return alphabetOriginal[(index + shift + alphabetOriginal.length) % alphabetOriginal.length];
}

function shiftText(text, shift) {
  return [...text].map((char) => {
    if (alphabetPolish.includes(char)) return shiftLetter(char, shift);
    if (alphabetPolishLower.includes(char)) {
      const upper = char.toUpperCase();
      const shifted = shiftLetter(upper, shift);
      return shifted.toLowerCase();
    }
    if (alphabetOriginal.includes(char)) return shiftLetter(char, shift);
    if ("abcdefghijklmnopqrstuvwxyz".includes(char)) {
      const upper = char.toUpperCase();
      return shiftLetter(upper, shift).toLowerCase();
    }
    return char;
  }).join("");
}

function updateCharacterCount() {
  const length = [...inputText.value].length;
  characterCount.textContent = `${length} ${length === 1 ? "znak" : length < 5 ? "znaki" : "znaków"}`;
}

function updateAlphabet() {
  const shift = normalizeShift(shiftInput.value);
  const original = document.getElementById("alphabet-original");
  const shifted = document.getElementById("alphabet-shifted");
  original.innerHTML = "";
  shifted.innerHTML = "";

  [...alphabetOriginal].forEach((letter) => {
    const originalSpan = document.createElement("span");
    originalSpan.textContent = letter;
    original.appendChild(originalSpan);

    const shiftedSpan = document.createElement("span");
    shiftedSpan.textContent = shiftLetter(letter, shift);
    shifted.appendChild(shiftedSpan);
  });
}

menuToggle.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  menuToggle.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });
});

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
}, { passive: true });

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

document.querySelectorAll(".reveal").forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("visible");
});

document.getElementById("shift-down").addEventListener("click", () => {
  shiftInput.value = normalizeShift(shiftInput.value) - 1;
  updateAlphabet();
});

document.getElementById("shift-up").addEventListener("click", () => {
  shiftInput.value = normalizeShift(shiftInput.value) + 1;
  updateAlphabet();
});

shiftInput.addEventListener("input", () => {
  const value = normalizeShift(shiftInput.value);
  shiftInput.value = Math.max(-25, Math.min(25, value));
  updateAlphabet();
});

inputText.addEventListener("input", () => {
  lastOperation = "";
  updateCharacterCount();
});

document.getElementById("encrypt-btn").addEventListener("click", () => {
  const shift = normalizeShift(shiftInput.value);
  outputText.value = shiftText(inputText.value, shift);
  outputStatus.textContent = `Zaszyfrowano kluczem ${shift > 0 ? "+" : ""}${shift}`;
  lastOperation = "encrypt";
});

document.getElementById("decrypt-btn").addEventListener("click", () => {
  const shift = normalizeShift(shiftInput.value);
  const sourceText = outputStatus.textContent.startsWith("Zaszyfrowano")
    ? outputText.value
    : inputText.value;
  outputText.value = shiftText(sourceText, -shift);
  outputStatus.textContent = `Odszyfrowano kluczem ${shift > 0 ? "+" : ""}${shift}`;
  lastOperation = "decrypt";
});

document.getElementById("clear-text").addEventListener("click", () => {
  inputText.value = "";
  outputText.value = "";
  outputStatus.textContent = "Gotowy do szyfrowania";
  lastOperation = "";
  updateCharacterCount();
  inputText.focus();
});

document.getElementById("copy-result").addEventListener("click", async () => {
  if (!outputText.value) return;
  try {
    await navigator.clipboard.writeText(outputText.value);
  } catch {
    outputText.select();
    document.execCommand("copy");
  }
  copyToast.classList.add("visible");
  window.setTimeout(() => copyToast.classList.remove("visible"), 1800);
});

updateCharacterCount();
updateAlphabet();
