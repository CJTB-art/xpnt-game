if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("sw.js")
    .then(() => console.log("Service Worker Registered"))
    .catch((err) => console.log("Service Worker Failed:", err));
}

document.addEventListener("DOMContentLoaded", () => {
  const screens = document.querySelectorAll(".screen");
  const show = (id) => {
    screens.forEach((s) => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  };
  const btn = (id, fn) =>
    document.getElementById(id).addEventListener("click", fn);

  // Navigation
  btn("lesson-btn", () => show("lesson-menu"));
  btn("history-btn", () => showHistory());
  btn("review-btn", () => loadLesson("review"));
  btn("new-topic-btn", () => loadLesson("new"));
  document
    .querySelectorAll(".back-btn")
    .forEach((b) => b.addEventListener("click", () => show("home")));
  btn("clear-history", () => {
    localStorage.removeItem("history");
    showHistory();
  });

  // Lesson Data
  const lessonSets = {
    review: {
      "Product Rule": [],
      "Power Rule": [],
      "Power of a Product Rule": [],
      "Quotient Rule": [],
      "Power of a Quotient Rule": [],
    },
    new: {
      "Product Rule": [],
      "Power Rule": [],
      "Power of a Product Rule": [],
      "Quotient Rule": [],
      "Power of a Quotient Rule": [],
    },
  };

  let lessonType, examples, index, currentLaw;
  function loadLesson(type) {
    lessonType = type;
    const container = document.getElementById("law-buttons");
    container.innerHTML = "";
    for (let law in lessonSets[type]) {
      const b = document.createElement("button");
      b.className = "primary";
      b.textContent = law;
      b.onclick = () => openLesson(law, lessonSets[type][law]);
      container.appendChild(b);
    }
    document.getElementById("lesson-title").textContent =
      type === "review" ? "Positive Exponents" : "Zero & Negative Exponents";
    show("lesson-select");
  }

  function openLesson(law, ex) {
    currentLaw = law;
    examples = ex;
    index = 0;
    renderLesson();
    show("lesson-details");
  }

  function renderLesson() {
    const [exp, steps] = examples[index];
    document.getElementById(
      "law-name"
    ).textContent = `${currentLaw} — Example ${index + 1}`;
    document.getElementById("example-text").innerHTML = `
      <p><strong>Expression:</strong> ${exp}</p>
      <ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
  }

  btn("next-example", () => {
    index = (index + 1) % examples.length;
    renderLesson();
  });
  btn("prev-example", () => {
    index = (index - 1 + examples.length) % examples.length;
    renderLesson();
  });

  // === GAME ===
  const laws = [
    {
      name: "Product Rule",
      generate: () => {
        const a = rand(1, 5);
        const b = rand(1, 5);
        return {
          problem: `a<sup>${a}</sup> × a<sup>${b}</sup>`,
          answer: `a<sup>${a + b}</sup>`, // a^(a+b)
        };
      },
    },
    {
      name: "Power Rule",
      generate: () => {
        const a = rand(1, 5);
        const b = rand(1, 5);
        return {
          problem: `(a<sup>${a}</sup>)<sup>${b}</sup>`,
          answer: `a<sup>${a * b}</sup>`, // (a^a)^b = a^(a*b)
        };
      },
    },
    {
      name: "Quotient Rule",
      generate: () => {
        const a = rand(4, 8);
        const b = rand(1, 3);
        return {
          problem: `a<sup>${a}</sup> ÷ a<sup>${b}</sup>`,
          answer: `a<sup>${a - b}</sup>`, // a^(a-b)
        };
      },
    },
    {
      name: "Power of a Product Rule",
      generate: () => {
        const x = rand(1, 5);
        const y = rand(1, 5);
        const n = rand(1, 5);
        return {
          problem: `(a<sup>${x}</sup> × a<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `a<sup>${(x + y) * n}</sup>`, // (a^x * a^y)^n = a^((x+y)*n)
        };
      },
    },
    {
      name: "Power of a Quotient Rule",
      generate: () => {
        const x = rand(1, 5);
        const y = rand(1, 5);
        const n = rand(1, 5);
        return {
          problem: `(a<sup>${x}</sup> ÷ a<sup>${y}</sup>)<sup>${n}</sup>`,
          answer: `a<sup>${(x - y) * n}</sup>`, // (a^x / a^y)^n = a^((x-y)*n)
        };
      },
    },
  ];

  let score = 0;
  btn("start-game-btn", startGame);
  btn("next-btn", nextProblem);

  function startGame() {
    score = 0;
    updateProgress();
    show("level-screen");
    nextProblem();
  }

  let locked = false;

  function nextProblem() {
    const prob = pick(laws).generate(); // returns { problem, answer }

    // Display the problem and the answer
    document.getElementById("problem").innerHTML = `
  ${prob.problem} = ${prob.answer}`;

    // Save the correct answer for feedback
    currentCorrectAnswer = prob.answer;

    const container = document.getElementById("choices-container");
    container.innerHTML = "";
    shuffle(laws.map((l) => l.name)).forEach((law) => {
      const b = document.createElement("button");
      b.className = "secondary";
      b.textContent = law;
      b.onclick = () => {
        if (!locked) checkAnswer(law, prob.name, b); // prob.name is the law's name
      };
      container.appendChild(b);
    });

    document.getElementById("next-btn").classList.add("hidden");
  }

  function checkAnswer(selected, correct, btnClicked) {
    const fb = document.getElementById("feedback");
    const buttons = document.querySelectorAll("#choices-container button");
    locked = true;

    buttons.forEach((b) => (b.disabled = true));
    const correctBtn = [...buttons].find((b) => b.textContent === correct);

    if (selected === correct) {
      fb.textContent = "✅ Correct!";
      fb.style.color = "green";
      score += 1;
      correctBtn.classList.add("correct");
    } else {
      fb.textContent = `❌ Correct answer: ${correct}`;
      fb.style.color = "red";
      btnClicked.classList.add("wrong");
      correctBtn.classList.add("correct");
    }
    updateProgress();
    saveHistory(selected, correct);
    document.getElementById("next-btn").classList.remove("hidden");
  }

  function updateProgress() {
    const bar = document.getElementById("health-bar");
    bar.style.width = `${(score / 50) * 100}%`;
    document.getElementById(
      "health-text"
    ).textContent = `Progress: ${score} / 50`;
  }

  // === HISTORY ===
  function saveHistory(selected, correct) {
    const data = JSON.parse(localStorage.getItem("history") || "[]");
    data.push({
      problem: document.getElementById("problem").innerHTML,
      selected,
      correct,
      time: new Date().toLocaleTimeString(),
    });
    localStorage.setItem("history", JSON.stringify(data));
  }

  function showHistory() {
    const list = document.getElementById("history-list");
    const data = JSON.parse(localStorage.getItem("history") || "[]");
    list.innerHTML = data.length
      ? data
          .map(
            (h) => `
        <li><b>${h.problem}</b><br>
        You: ${h.selected} | Correct: ${h.correct}<br>
        <small>${h.time}</small></li>`
          )
          .join("")
      : "<p>No history yet.</p>";
    show("history-screen");
  }

  // === HELPERS ===
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => a.sort(() => Math.random() - 0.5);
});
