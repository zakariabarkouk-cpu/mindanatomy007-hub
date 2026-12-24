const QUIZ_QUESTIONS = [
  {
    question: "A trusted leader starts breaking the very code that kept everyone together. What do you do first?",
    options: [
      { text: "Stay quiet on the outside while quietly rescuing the people caught in the crossfire.", type: "arthur" },
      { text: "Build contingency plans in silence so chaos can never catch you unprepared.", type: "batman" },
      { text: "Stand guard over a broken oath even if nobody thanks you for it.", type: "souls" },
      { text: "Watch the room without speaking—body language tells the truth before words do.", type: "cinema" }
    ]
  },
  {
    question: "When old mistakes catch up to you, what strips away your defenses fastest?",
    options: [
      { text: "One honest person looking at you without judgment.", type: "arthur" },
      { text: "Realizing fear alone stops working against someone who wants chaos.", type: "batman" },
      { text: "Remembering why you swore your vow before the scars took over.", type: "souls" },
      { text: "Seeing your own reflection in a quiet room when nobody is watching.", type: "cinema" }
    ]
  },
  {
    question: "In a scene with zero dialogue, what reveals a character's real motive to you?",
    options: [
      { text: "The moment a tough survivor hesitates before reaching for a weapon.", type: "arthur" },
      { text: "How long a detective stands completely still inside an empty room.", type: "batman" },
      { text: "A fallen warrior holding back true strength until the last second.", type: "souls" },
      { text: "Camera framing, mirror angles, and lighting shifts replacing exposition.", type: "cinema" }
    ]
  },
  {
    question: "What kind of ending hits hardest?",
    options: [
      { text: "A flawed outlaw choosing responsibility without asking for forgiveness.", type: "arthur" },
      { text: "A protector letting the symbol outgrow his own comfort.", type: "batman" },
      { text: "Duty fulfilled in total isolation after everyone else moved on.", type: "souls" },
      { text: "Storm clouds, eyes, and silence carrying grief words would cheapen.", type: "cinema" }
    ]
  },
  {
    question: "Which breakdown keeps you watching past midnight?",
    options: [
      { text: "Red Dead Redemption 2 — why Arthur Morgan truly changed.", type: "arthur" },
      { text: "The Dark Knight & The Batman — Batman's 4 psychological stages.", type: "batman" },
      { text: "Elden Ring & Bloodborne — bosses who fought out of loyalty, not greed.", type: "souls" },
      { text: "Joker, Spider-Man & Avengers — how cinema directs without words.", type: "cinema" }
    ]
  }
];

const ARCHETYPES = {
  arthur: {
    tag: "THE OATHBOUND SURVIVOR — ARTHUR MORGAN",
    title: "You Hide Compassion Behind Duty Until It Counts",
    desc: "Like Arthur Morgan in Red Dead Redemption 2, you carry guilt quietly instead of performing for praise. Once your illusions break, you act for others even with nothing left to gain.",
    fallbackVideo: "https://www.youtube.com/@mindanatomy007",
    matchSlot: "_L11"
  },
  batman: {
    tag: "THE SHADOW TACTICIAN — BRUCE WAYNE",
    title: "You Turn Discipline Into Armor Against Chaos",
    desc: "Like Bruce Wayne across Batman Begins, The Batman, and The Dark Knight, you try to out-plan grief—until chaos forces you to confront what the mask actually costs.",
    fallbackVideo: "https://youtu.be/70fF70y9Ftg",
    matchSlot: "_L8"
  },
  souls: {
    tag: "THE UNBROKEN SENTINEL — FROMSOFTWARE LORE",
    title: "You Guard Broken Promises Nobody Else Remembers",
    desc: "Like Morgott, Maliketh, and Ludwig, your strength never came from chasing power. You kept standing long after reward vanished.",
    fallbackVideo: "https://youtu.be/AVb9Z2T1Djw",
    matchSlot: "_L10"
  },
  cinema: {
    tag: "THE SILENT OBSERVER — VISUAL STORYTELLING",
    title: "You Notice Every Subtext Others Scroll Past",
    desc: "From Joker's mirror stillness to Thanos waiting on the Statesman, you read posture, reflections, and eye-line tension faster than dialogue.",
    fallbackVideo: "https://youtu.be/tLGnGIb-m-c",
    matchSlot: "_L9"
  }
};

let hubData = null;
let qIndex = 0;
let scores = { arthur: 0, batman: 0, souls: 0, cinema: 0 };

function renderQuestion() {
  const q = QUIZ_QUESTIONS[qIndex];
  const bar = document.getElementById("quiz-progress-bar");
  const label = document.getElementById("quiz-step-label");
  const qEl = document.getElementById("quiz-question");
  const optsEl = document.getElementById("quiz-options");

  bar.style.width = `${((qIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`;
  label.textContent = `Question ${qIndex + 1} of ${QUIZ_QUESTIONS.length}`;
  qEl.textContent = q.question;
  optsEl.innerHTML = "";

  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = opt.text;
    btn.addEventListener("click", () => {
      scores[opt.type] += 1;
      qIndex += 1;
      if (qIndex < QUIZ_QUESTIONS.length) {
        renderQuestion();
      } else {
        showResult();
      }
    });
    optsEl.appendChild(btn);
  });
}

function showResult() {
  const winnerKey = Object.keys(scores).sort((a, b) => scores[b] - scores[a])[0];
  const arch = ARCHETYPES[winnerKey];

  let resolvedUrl = arch.fallbackVideo;
  if (hubData && Array.isArray(hubData.episodes)) {
    const matched = hubData.episodes.find((ep) => ep.slot === arch.matchSlot && ep.youtube_url);
    if (matched) resolvedUrl = matched.youtube_url;
  }

  document.getElementById("quiz-container").classList.add("hidden");
  document.getElementById("quiz-result").classList.remove("hidden");
  document.getElementById("result-archetype-tag").textContent = arch.tag;
  document.getElementById("result-title").textContent = arch.title;
  document.getElementById("result-desc").textContent = arch.desc;
  document.getElementById("result-video-link").href = resolvedUrl;

  const copyBtn = document.getElementById("copy-result-btn");
  const feedback = document.getElementById("copy-feedback");
  feedback.textContent = "";
  copyBtn.onclick = () => {
    const msg = `I got "${arch.tag}" on the @mindanatomy007 Character Mindset Test. Watch the breakdown: ${resolvedUrl}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(() => {
        feedback.textContent = "Result copied — paste into Discord, X, or YouTube replies.";
      });
    } else {
      feedback.textContent = msg;
    }
  };
}

function resetQuiz() {
  qIndex = 0;
  scores = { arthur: 0, batman: 0, souls: 0, cinema: 0 };
  document.getElementById("quiz-result").classList.add("hidden");
  document.getElementById("quiz-container").classList.remove("hidden");
  renderQuestion();
}

function renderCatalog(data) {
  hubData = data;
  const note = document.getElementById("hub-updated-note");
  if (data.generated_at_utc) {
    note.textContent = `Updated ${data.generated_at_utc}`;
  }

  const epGrid = document.getElementById("episodes-grid");
  epGrid.innerHTML = "";
  (data.episodes || []).forEach((ep) => {
    const card = document.createElement("article");
    card.className = "episode-card";
    const imgSrc = ep.thumb_rel || "";
    const statusLabel = ep.youtube_url ? "Watch Breakdown on YouTube →" : "Scheduled Next Release on @mindanatomy007";
    const href = ep.youtube_url || "https://www.youtube.com/@mindanatomy007";
    card.innerHTML = `
      ${imgSrc ? `<img class="episode-thumb" src="${imgSrc}" alt="${ep.title}" loading="lazy" />` : ""}
      <div class="episode-body">
        <span class="episode-tag">${ep.slot} &bull; ${ep.pillar}</span>
        <h3 class="episode-title">${ep.title}</h3>
        <p class="episode-summary">${ep.summary || ""}</p>
        <a class="episode-link" href="${href}" target="_blank" rel="noopener">${statusLabel}</a>
      </div>
    `;
    epGrid.appendChild(card);
  });

  const shortsList = document.getElementById("shorts-list");
  shortsList.innerHTML = "";
  (data.shorts || []).slice(0, 6).forEach((s) => {
    const row = document.createElement("div");
    row.className = "list-row";
    const linkStart = s.youtube_url ? `<a href="${s.youtube_url}" target="_blank" rel="noopener" style="color:inherit;">` : "";
    const linkEnd = s.youtube_url ? "</a>" : "";
    row.innerHTML = `<strong>${linkStart}${s.title}${linkEnd}</strong><span>${s.slot} &bull; ${s.pillar} &bull; ${s.status_label}</span>`;
    shortsList.appendChild(row);
  });

  const debatesList = document.getElementById("debates-list");
  debatesList.innerHTML = "";
  (data.debates || []).slice(0, 3).forEach((d) => {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `<strong>${d.date} &bull; ${d.character}</strong><span>${d.caption}</span>`;
    debatesList.appendChild(row);
  });
}

document.getElementById("retake-quiz-btn").addEventListener("click", resetQuiz);
renderQuestion();

fetch("webhub_data_mindanatomy007.json")
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    if (d) renderCatalog(d);
  })
  .catch(() => {});
