"use strict";

const setup = document.getElementById("setup");
const timerScreen = document.getElementById("timerScreen");
const resultScreen = document.getElementById("resultScreen");

const taskInput = document.getElementById("task");
const categoryInput = document.getElementById("category");
const minutesInput = document.getElementById("minutes");
const distractionInput = document.getElementById("distraction");
const distractionValue =
  document.getElementById("distractionValue");

const startButton = document.getElementById("startButton");
const finishButton = document.getElementById("finishButton");
const againButton = document.getElementById("againButton");

const whyButton = document.getElementById("whyButton");
const distractionAdvice =
  document.getElementById("distractionAdvice");

const themeButton = document.getElementById("themeButton");
const themeSelect = document.getElementById("themeSelect");
const surpriseThemeButton =
  document.getElementById("surpriseThemeButton");

const dailyGoalInput = document.getElementById("dailyGoal");
const goalProgress = document.getElementById("goalProgress");
const goalText = document.getElementById("goalText");

const feedbackInput = document.getElementById("feedback");
const saveFeedbackButton =
  document.getElementById("saveFeedbackButton");
const feedbackMessage =
  document.getElementById("feedbackMessage");

const researchButton =
  document.getElementById("researchButton");
const researchBox = document.getElementById("researchBox");

const taskDisplay = document.getElementById("taskDisplay");
const categoryDisplay =
  document.getElementById("categoryDisplay");
const timerDisplay = document.getElementById("timer");
const timerMessage = document.getElementById("timerMessage");
const resultText = document.getElementById("resultText");

const completedCount =
  document.getElementById("completedCount");
const focusMinutes =
  document.getElementById("focusMinutes");
const streakMessage =
  document.getElementById("streakMessage");

const questionInput =
  document.getElementById("questionInput");
const askButton = document.getElementById("askButton");
const chatMessages =
  document.getElementById("chatMessages");

let timer = null;
let plannedSeconds = 0;
let secondsLeft = 0;
let missionStartedAt = 0;
let missionRunning = false;

function showScreen(screenToShow) {
  setup.classList.add("hidden");
  timerScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");

  screenToShow.classList.remove("hidden");
}

function getTodayKey() {
  const date = new Date().toISOString().slice(0, 10);

  return `pauseSeconds-${date}`;
}

function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds} second${
      remainingSeconds === 1 ? "" : "s"
    }`;
  }

  if (remainingSeconds === 0) {
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }

  return `${minutes} minute${minutes === 1 ? "" : "s"} ` +
    `${remainingSeconds} second${
      remainingSeconds === 1 ? "" : "s"
    }`;
}

function loadStats() {
  const missions = Number(
    localStorage.getItem("completedMissions") || 0
  );

  const totalSeconds = Number(
    localStorage.getItem("focusSeconds") || 0
  );

  completedCount.textContent = missions;
  focusMinutes.textContent =
    formatDuration(totalSeconds);

  updateDailyGoal();
  updateStreakMessage();
}

function updateDailyGoal() {
  const goalSeconds = Number(dailyGoalInput.value);

  const todaySeconds = Number(
    localStorage.getItem(getTodayKey()) || 0
  );

  const percentage = Math.min(
    100,
    Math.round((todaySeconds / goalSeconds) * 100)
  );

  goalProgress.style.width = `${percentage}%`;

  if (todaySeconds >= goalSeconds) {
    goalText.textContent =
      `Daily goal complete: ${formatDuration(todaySeconds)}.`;
  } else {
    goalText.textContent =
      `Today: ${formatDuration(todaySeconds)} of ` +
      `${formatDuration(goalSeconds)}.`;
  }
}

function updateStreakMessage() {
  const missions = Number(
    localStorage.getItem("completedMissions") || 0
  );

  if (missions === 0) {
    streakMessage.textContent =
      "Your first mission is waiting.";
  } else if (missions === 1) {
    streakMessage.textContent =
      "First mission complete. Keep the momentum.";
  } else if (missions < 5) {
    streakMessage.textContent =
      `${missions} missions completed. ` +
      "You are building momentum.";
  } else {
    streakMessage.textContent =
      `${missions} missions completed. Focus level rising.`;
  }
}

function saveCompletedMissionSeconds(seconds) {
  const missionCount = Number(
    localStorage.getItem("completedMissions") || 0
  );

  const focusSeconds = Number(
    localStorage.getItem("focusSeconds") || 0
  );

  const todaySeconds = Number(
    localStorage.getItem(getTodayKey()) || 0
  );

  localStorage.setItem(
    "completedMissions",
    String(missionCount + 1)
  );

  localStorage.setItem(
    "focusSeconds",
    String(focusSeconds + seconds)
  );

  localStorage.setItem(
    getTodayKey(),
    String(todaySeconds + seconds)
  );

  loadStats();
}

function displayTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  timerDisplay.textContent =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;
}

function finishMission(completedNormally) {
  if (!missionRunning) {
    return;
  }

  missionRunning = false;
  clearInterval(timer);
  timer = null;

  let secondsUsed;

  if (completedNormally) {
    secondsUsed = plannedSeconds;
  } else {
    secondsUsed = Math.floor(
      (Date.now() - missionStartedAt) / 1000
    );

    secondsUsed = Math.max(0, secondsUsed);
    secondsUsed = Math.min(secondsUsed, plannedSeconds);
  }

  saveCompletedMissionSeconds(secondsUsed);

  resultText.textContent =
    `You focused on "${taskDisplay.textContent}" for ` +
    `${formatDuration(secondsUsed)}.`;

  showScreen(resultScreen);
}

function startMission() {
  if (missionRunning) {
    return;
  }

  const taskName = taskInput.value.trim();

  if (taskName === "") {
    alert("Please enter what you want to work on.");
    taskInput.focus();
    return;
  }

  plannedSeconds = Number(minutesInput.value) * 60;
  secondsLeft = plannedSeconds;
  missionStartedAt = Date.now();
  missionRunning = true;

  taskDisplay.textContent = taskName;
  categoryDisplay.textContent = categoryInput.value;

  timerMessage.textContent =
    `Distraction level: ${distractionInput.value}/5. ` +
    "Keep going gently.";

  displayTime(secondsLeft);
  showScreen(timerScreen);

  timer = setInterval(function () {
    secondsLeft = Math.max(
      0,
      plannedSeconds -
      Math.floor((Date.now() - missionStartedAt) / 1000)
    );

    displayTime(secondsLeft);

    if (secondsLeft <= 0) {
      finishMission(true);
    }
  }, 250);
}

function resetToSetup() {
  clearInterval(timer);

  timer = null;
  missionRunning = false;
  plannedSeconds = 0;
  secondsLeft = 0;
  missionStartedAt = 0;

  taskInput.value = "";
  distractionInput.value = "3";
  distractionValue.textContent = "3";

  showScreen(setup);
}

function addChatMessage(text, sender) {
  const message = document.createElement("div");

  message.className = `chat-message ${sender}`;
  message.textContent = text;

  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getLocalHelp(question) {
  const text = question.toLowerCase();

  if (
    text.includes("math") ||
    text.includes("homework") ||
    text.includes("study")
  ) {
    return (
      "Start tiny: write the question number and work " +
      "for five minutes. Solve only the first step."
    );
  }

  if (
    text.includes("distract") ||
    text.includes("focus") ||
    text.includes("phone")
  ) {
    return (
      "Put your phone out of reach, close extra tabs, " +
      "and choose a five-minute mission."
    );
  }

  if (
    text.includes("tired") ||
    text.includes("sleep") ||
    text.includes("energy")
  ) {
    return (
      "Drink water and take a short stretch break. If " +
      "you are regularly exhausted, tell a trusted adult."
    );
  }

  if (
    text.includes("gym") ||
    text.includes("exercise") ||
    text.includes("workout")
  ) {
    return (
      "Make the first step easy: put on gym clothes, fill " +
      "your bottle, or do a five-minute warm-up."
    );
  }

  if (
    text.includes("stress") ||
    text.includes("anxious") ||
    text.includes("sad")
  ) {
    return (
      "Pause and tell someone you trust how you feel. If " +
      "you feel unsafe, contact a trusted adult or local " +
      "emergency service now."
    );
  }

  return (
    "Turn the problem into one small next action. " +
    "What can you do in the next five minutes?"
  );
}

function askHelper() {
  const question = questionInput.value.trim();

  if (question === "") {
    questionInput.focus();
    return;
  }

  addChatMessage(question, "user");
  questionInput.value = "";

  setTimeout(function () {
    addChatMessage(
      getLocalHelp(question),
      "assistant"
    );
  }, 200);
}

function saveFeedback() {
  const feedback = feedbackInput.value.trim();

  if (feedback === "") {
    feedbackMessage.textContent =
      "Write feedback before saving it.";
    return;
  }

  const savedFeedback = JSON.parse(
    localStorage.getItem("pauseFeedback") || "[]"
  );

  savedFeedback.push({
    text: feedback,
    date: new Date().toISOString()
  });

  localStorage.setItem(
    "pauseFeedback",
    JSON.stringify(savedFeedback)
  );

  feedbackInput.value = "";
  feedbackMessage.textContent =
    "Saved on this device. Thank you.";
}

function showDistractionAdvice() {
  const advice = [
    "Make the mission smaller: start with five minutes.",
    "Put your phone farther away and close one distracting tab.",
    "Ask yourself: what is the next physical action?",
    "Take three slow breaths, then begin with the easiest part.",
    "Drink water or stand up before starting."
  ];

  const randomAdvice =
    advice[Math.floor(Math.random() * advice.length)];

  distractionAdvice.textContent = randomAdvice;
  distractionAdvice.classList.remove("hidden");
}

function applyTheme(theme) {
  document.body.classList.remove(
    "theme-sunset",
    "theme-ocean",
    "theme-forest",
    "light-mode"
  );

  if (theme === "sunset") {
    document.body.classList.add("theme-sunset");
  }

  if (theme === "ocean") {
    document.body.classList.add("theme-ocean");
  }

  if (theme === "forest") {
    document.body.classList.add("theme-forest");
  }

  if (theme === "light") {
    document.body.classList.add("light-mode");
  }

  themeSelect.value = theme;
}

function loadTheme() {
  const savedTheme =
    localStorage.getItem("pauseTheme") || "neon";

  applyTheme(savedTheme);
}

function changeTheme() {
  const selectedTheme = themeSelect.value;

  localStorage.setItem("pauseTheme", selectedTheme);
  applyTheme(selectedTheme);
}

function toggleTheme() {
  const currentTheme = themeSelect.value;

  const newTheme =
    currentTheme === "light" ? "neon" : "light";

  localStorage.setItem("pauseTheme", newTheme);
  applyTheme(newTheme);
}

function surpriseTheme() {
  const themes = [
    "neon",
    "sunset",
    "ocean",
    "forest",
    "light"
  ];

  const randomTheme =
    themes[Math.floor(Math.random() * themes.length)];

  localStorage.setItem("pauseTheme", randomTheme);
  applyTheme(randomTheme);
}

document
  .querySelectorAll(".quick-mission")
  .forEach(function (button) {
    button.addEventListener("click", function () {
      taskInput.value = button.dataset.task;
      categoryInput.value = button.dataset.category;
      taskInput.focus();
    });
  });

distractionInput.addEventListener("input", function () {
  distractionValue.textContent = distractionInput.value;
});

dailyGoalInput.addEventListener("change", function () {
  localStorage.setItem(
    "pauseDailyGoal",
    dailyGoalInput.value
  );

  updateDailyGoal();
});

startButton.addEventListener("click", startMission);

finishButton.addEventListener("click", function () {
  finishMission(false);
});

againButton.addEventListener("click", resetToSetup);

whyButton.addEventListener("click", showDistractionAdvice);

themeButton.addEventListener("click", toggleTheme);

themeSelect.addEventListener("change", changeTheme);

surpriseThemeButton.addEventListener(
  "click",
  surpriseTheme
);

askButton.addEventListener("click", askHelper);

questionInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    askHelper();
  }
});

saveFeedbackButton.addEventListener(
  "click",
  saveFeedback
);

researchButton.addEventListener("click", function () {
  researchBox.classList.toggle("hidden");

  researchButton.textContent =
    researchBox.classList.contains("hidden")
      ? "💡 What is instant gratification?"
      : "Hide explanation";
});

const savedGoal = localStorage.getItem("pauseDailyGoal");

if (savedGoal) {
  dailyGoalInput.value = savedGoal;
}

loadTheme();
loadStats();
showScreen(setup);