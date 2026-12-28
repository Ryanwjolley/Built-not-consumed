const $ = (id) => document.getElementById(id),
  page = $("page");
const routes = {
  home: "/",
  projects: "/projects/",
  story: "/about/",
  guide: "/parents/guide/",
  lessons: "/lessons/",
  reps: "/lessons/reps-vs-shortcuts/",
  verify: "/lessons/check-the-answer/",
  trail: "/lessons/pack-for-a-morning-hike/",
  assessment: "/assessment/",
  challenge: "/challenge/",
  app: "/projects/build-an-app/",
  tutor: "/projects/ai-tutor/",
  business: "/projects/side-business/",
  parents: "/parents/",
};
const link = (id, title, cls = "btn") =>
  `<a class="${cls}" href="${routes[id]}">${title}</a>`;
const actions = (...items) => `<div class="actions">${items.join("")}</div>`;
const tag = (t) => `<span class="label red">${t}</span>`;
const article = (type, title, copy) =>
  `<article class="article">${tag(type)}<h1 class="title">${title}</h1>${copy}</article>`;
const names = ["Build an app", "Create an AI tutor", "Plan a side business"], ids = ["app","tutor","business"];
const questions = [
  [
    "A homework problem has you stuck. What do you ask for?",
    [
      "The finished answer",
      "A hint after showing my attempt",
      "A worked example to follow",
    ],
    [0, 2, 1],
  ],
  [
    "Your feed shows someone making a tool you’d use. What happens next?",
    ["I build a rough version", "I save it for later", "I keep scrolling"],
    [2, 1, 0],
  ],
  [
    "AI gives you a surprising fact. How do you check it?",
    [
      "Ask the same tool again",
      "Find and read the original source",
      "Take it at face value",
    ],
    [1, 2, 0],
  ],
  [
    "Your new app works. What would you do before sharing it?",
    [
      "Test unusual inputs and explain the logic",
      "Share it right away",
      "Try it once with my own data",
    ],
    [2, 0, 1],
  ],
  [
    "Which outcome would help you most this week?",
    [
      "A tool for a personal goal",
      "A better grasp of a tough subject",
      "A price for a job I could offer",
    ],
  ],
];
let answers = [];
function quiz() {
  let n = answers.length,
    q = questions[n];
  if (!q) {
    let i = answers[4],
      scores = answers.slice(0, 4).map((a, k) => questions[k][2][a]),
      min = scores.indexOf(Math.min(...scores));
    return article(
      "Your assessment",
      scores.every((x) => x === 2)
        ? "Raise the bar."
        : scores.reduce((a, b) => a + b, 0) >= 4
          ? "Build on your habits."
          : "Start with one rep.",
      `<p>${scores[min] === 2 ? "You already attempt, build, check and test. Teach someone else how to spot a mistake in your next project." : ["Make one attempt on paper before you ask for a hint. Show the step where you got stuck.", "Trade one saved video for 15 minutes building a rough version today.", "Before you repeat a claim, find the original source and check what it actually says.", "Try to break your result with a surprising input. Explain what went wrong."][min]}</p><h2>${names[i]}</h2><p>${["Pick a goal and build a tracker you can use today.", "Bring one question you find difficult and practice explaining it.", "Choose a job and see what you keep after expenses."][i]}</p>${actions(link(ids[i], "Start my project"), link("projects", "All projects", "link"))}<p><button class="link" onclick="answers=[];render()">Retake assessment</button></p>`,
    );
  }
  return `<section class="tool"><div class="between">${tag("Question " + (n + 1) + " of 5")}${link("home", "Exit", "link")}</div><div class="track"><div style="width:${20 * (n + 1)}%"></div></div><h1 class="title" style="margin:42px 0">${q[0]}</h1>${q[1].map((a, i) => `<button class="option" onclick="answers.push(${i});render()">${a}</button>`).join("")}${n ? '<button class="link" onclick="answers.pop();render()">Back</button>' : ""}</section>`;
}
const get = (k, def) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? def;
  } catch {
    return def;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
let done = get("bnc-days", []);
function checkDay(i, on) {
  done = done.filter((k) => k !== i);
  if (on) done.push(i);
  if (!save("bnc-days", done))
    $("storage").textContent = "Changes will last for this visit only.";
  $("bar").style.width = (done.length / 7) * 100 + "%";
  $("progress").textContent =
    done.length === 7
      ? "All seven days complete. Show someone what you built!"
      : done.length + " of 7 days complete";
}
let goal = get("bnc-goal", null);
function track() {
  const o = $("output");
  o.innerHTML =
    '<hr><h3 id="g"></h3><p id="count"></p><div class="track"><div id="fill"></div></div><div class="actions"><button class="btn" id="plus">Add one</button><button id="undo" class="outline">Undo one</button><button class="link" id="dl">Download tracker</button></div>';
  $("g").textContent = goal.name;
  $("count").textContent =
    goal.n + " / " + goal.max + (goal.n === goal.max ? " · Goal reached!" : "");
  $("fill").style.width = (goal.n / goal.max) * 100 + "%";
  $("plus").disabled = goal.n === goal.max;
  $("undo").disabled = !goal.n;
  for (let [id, k] of [
    ["plus", 1],
    ["undo", -1],
  ])
    $(id).onclick = () => {
      goal.n += k;
      save("bnc-goal", goal);
      track();
    };
  $("dl").onclick = () => {
    const html = `<!doctype html><meta name="viewport" content="width=device-width"><meta charset=utf-8><title>Goal tracker</title><body style="background:#111;color:white;font:20px Arial;padding:8vw"><h1>${$("g").innerHTML}</h1><p id="score"></p><progress id="p" max="${goal.max}"></progress><p><button onclick="step(1)">Add one</button> <button onclick="step(-1)">Undo one</button></p><style>button{font:inherit;padding:14px}</style><script>let n=${goal.n},key=document.querySelector('h1').textContent+p.max;try{n=Number(localStorage.getItem(key)??n)}catch{}function step(x){n=Math.min(p.max,Math.max(0,n+x));p.value=n;score.textContent=n+' / '+p.max;try{localStorage.setItem(key,n)}catch{}}step(0)</script>`;
    let a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "goal-tracker.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
}
function setup(id) {
  if (id === "app" && goal) {
    $("goal").value = goal.name;
    $("target").value = goal.max;
    track();
  }
  if (id === "business") $("hours").min = "0.01";
  $("create").onsubmit = (e) => {
    e.preventDefault();
    let val = (k) => $(k).value.trim(),
      o = $("output");
    if (id === "app") {
      let name = val("goal"),
        max = +$("target").value;
      if (!name) return;
      goal = { name, max, n: goal?.name === name ? Math.min(goal.n, max) : 0 };
      save("bnc-goal", goal);
      track();
    } else if (id === "tutor") {
      o.innerHTML =
        '<p><label>Your tutor prompt<textarea rows="10" id="prompt"></textarea></label><button class="link" id="copy">Copy prompt</button></p>';
      $("prompt").value =
        `Coach me on ${val("topic")}. My starting idea is “${val("belief")}”. Use examples from ${val("example")}. Ask me one question at a time and wait. If I struggle, give one hint before explaining. Ask me to check my reasoning, correct misconceptions and solve a new example. After three answers, ask me to teach the concept back to you.`;
      $("copy").onclick = async () => {
        try {
          await navigator.clipboard.writeText($("prompt").value);
          $("copy").textContent = "Copied";
        } catch {
          $("prompt").select();
          $("copy").textContent = "Selected — use Copy";
        }
      };
    } else {
      let net = +(+val("charge") - val("cost")).toFixed(2);
      o.innerHTML = '<h2>My offer</h2><p id="offer"></p><p id="net"></p>';
      $("offer").textContent =
        val("skill") +
        " for " +
        val("customer") +
        " at $" +
        Number(val("charge")).toFixed(2) +
        " per job.";
      $("net").textContent =
        "$" +
        net.toFixed(2) +
        " after expenses ÷ " +
        val("hours") +
        " hours = $" +
        (net / val("hours")).toFixed(2) +
        " per hour before taxes." +
        (net <= 0 ? " Review your costs and price." : "");
    }
    o.scrollIntoView({ block: "nearest" });
  };
}
function menuOpen(open) {
  $("nav").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
}
$("menu").onclick = () => menuOpen(!$("nav").classList.contains("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menuOpen(false);
});
document.addEventListener("click", (e) => {
  if (e.target.closest("a")) menuOpen(false);
});
function filterFamily() {
  let count = 0;
  document.querySelectorAll("#choices details").forEach((el) => {
    let d = el.dataset;
    el.hidden =
      !["cat", "price", "level"].every(
        (k) => !$(k).value || $(k).value === d[k],
      ) ||
      (!!$("duration").value &&
        Number(d.duration) > parseInt($("duration").value));
    if (!el.hidden) count++;
  });
  $("total").textContent =
    count === 0
      ? "No matches. Try a different filter."
      : count + " project" + (count === 1 ? "" : "s");
}
function render() {
  page.innerHTML = quiz();
  page.focus();
  window.scrollTo(0, 0);
}
const id = document.body.dataset.view;
if (["app", "tutor", "business"].includes(id)) setup(id);
if (id === "challenge") {
  const checks = document.querySelectorAll("details input[type=checkbox]");
  checks.forEach((check, i) => {
    check.checked = done.includes(i);
    check.closest("details").open =
      i === Array.from(checks).findIndex((_, n) => !done.includes(n));
  });
  $("progress").textContent = done.length + " of 7 days complete";
  $("bar").style.width = (done.length / 7) * 100 + "%";
}

// Guard against submission if styles are unavailable on an unprocessed build.
document.querySelectorAll("form.capture[data-netlify]").forEach((form) => {
  form.addEventListener("submit", (event) => event.preventDefault());
});
