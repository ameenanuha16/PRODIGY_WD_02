const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");
const millisecondsDisplay = document.getElementById("milliseconds");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const lapBtn = document.getElementById("lapBtn");

const lapList = document.getElementById("lapList");
const lapCount = document.getElementById("lapCount");
const statusText = document.getElementById("statusText");
const statusDot = document.getElementById("statusDot");
const progressFill = document.getElementById("progressFill");

let startTime = 0;
let elapsedTime = 0;
let animationId = null;
let isRunning = false;
let laps = [];
let previousLapTime = 0;

function formatTime(time) {
    const totalMilliseconds = Math.floor(time / 10);
    const minutes = Math.floor(totalMilliseconds / 6000);
    const seconds = Math.floor(totalMilliseconds / 100) % 60;
    const milliseconds = totalMilliseconds % 100;

    return {
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
        milliseconds: String(milliseconds).padStart(2, "0")
    };
}

function updateDisplay() {
    const currentTime = elapsedTime;
    const time = formatTime(currentTime);

    minutesDisplay.textContent = time.minutes;
    secondsDisplay.textContent = time.seconds;
    millisecondsDisplay.textContent = time.milliseconds;

    progressFill.style.width =
        (currentTime % 60000) / 60000 * 100 + "%";
}

function updateTimer() {
    elapsedTime = performance.now() - startTime;
    updateDisplay();

    if (isRunning) {
        animationId = requestAnimationFrame(updateTimer);
    }
}

function startStopwatch() {
    if (isRunning) return;

    startTime = performance.now() - elapsedTime;
    isRunning = true;

    statusText.textContent = "STOPWATCH RUNNING";
    statusDot.classList.add("running");

    startBtn.disabled = true;
    pauseBtn.disabled = false;
    lapBtn.disabled = false;

    animationId = requestAnimationFrame(updateTimer);
}

function pauseStopwatch() {
    if (!isRunning) return;

    isRunning = false;
    cancelAnimationFrame(animationId);

    elapsedTime = performance.now() - startTime;
    updateDisplay();

    statusText.textContent = "PAUSED";
    statusDot.classList.remove("running");

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;
}

function resetStopwatch() {
    isRunning = false;
    cancelAnimationFrame(animationId);

    elapsedTime = 0;
    laps = [];
    previousLapTime = 0;

    updateDisplay();

    lapList.innerHTML =
        '<p class="empty-message">Your lap records will appear here.</p>';

    lapCount.textContent = "00 LAPS";
    statusText.textContent = "READY TO START";
    statusDot.classList.remove("running");

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;
}

function recordLap() {
    if (!isRunning) return;

    const currentLap = elapsedTime - previousLapTime;
    previousLapTime = elapsedTime;

    laps.push({
        total: elapsedTime,
        lap: currentLap
    });

    lapCount.textContent =
        String(laps.length).padStart(2, "0") + " LAPS";

    lapList.innerHTML = "";

    laps.slice().reverse().forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "lap-row";

        const number = document.createElement("span");
        number.className = "lap-number";
        number.textContent = "LAP " +
            String(laps.length - index).padStart(2, "0");

        const lapTime = document.createElement("span");
        lapTime.className = "lap-time";
        lapTime.textContent = formatLapTime(item.lap);

        const totalTime = document.createElement("span");
        totalTime.className = "lap-time";
        totalTime.textContent = formatLapTime(item.total);

        row.append(number, lapTime, totalTime);
        lapList.appendChild(row);
    });
}

function formatLapTime(time) {
    const formatted = formatTime(time);
    return formatted.minutes + ":" +
        formatted.seconds + "." +
        formatted.milliseconds;
}

startBtn.addEventListener("click", startStopwatch);
pauseBtn.addEventListener("click", pauseStopwatch);
resetBtn.addEventListener("click", resetStopwatch);
lapBtn.addEventListener("click", recordLap);

updateDisplay();