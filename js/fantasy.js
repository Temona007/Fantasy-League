(function () {
  const session = redirectIfRole("fantasy");
  if (!session) return;

  const user = DEMO_DATA.users.find((u) => u.id === session.userId);
  document.getElementById("user-pill").textContent = user ? user.name : session.name;
  document.getElementById("logout").addEventListener("click", () => clearSession());

  const teamNameInput = document.getElementById("team-name");
  const picker = document.getElementById("picker");
  const results = () => getAllResults();

  function currentTeam() {
    const merged = getMergedFantasyTeams().find((t) => t.userId === session.userId);
    const fallback = DEMO_DATA.fantasyTeams.find((t) => t.userId === session.userId);
    return merged || fallback || { teamName: "My Team", swimmerIds: [] };
  }

  function renderPicker() {
    const t = currentTeam();
    teamNameInput.value = t.teamName;
    picker.innerHTML = "";
    const maxPick = 5;
    DEMO_DATA.swimmers.forEach((s) => {
      const id = `sw-${s.id}`;
      const row = document.createElement("label");
      row.style.display = "flex";
      row.style.alignItems = "center";
      row.style.gap = "10px";
      row.style.cursor = "pointer";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.value = s.id;
      cb.id = id;
      cb.checked = t.swimmerIds.includes(s.id);
      cb.addEventListener("change", () => {
        const picked = [...picker.querySelectorAll("input:checked")];
        if (picked.length > maxPick) {
          cb.checked = false;
          return;
        }
      });
      row.appendChild(cb);
      const span = document.createElement("span");
      span.textContent = `${swimmerName(s)} · ${DEMO_DATA.clubs.find((c) => c.id === s.clubId)?.name || ""}`;
      row.appendChild(span);
      picker.appendChild(row);
    });
  }

  function renderMyScore() {
    const t = currentTeam();
    const { total, breakdown } = fantasyPointsForTeam(t.swimmerIds, results());
    document.getElementById("my-score").textContent = total;
    const tb = document.getElementById("my-breakdown");
    tb.innerHTML = "";
    breakdown.forEach((b) => {
      const s = swimmerById(b.swimmerId);
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${s ? swimmerName(s) : b.swimmerId}</td><td>${b.points}</td>`;
      tb.appendChild(tr);
    });
  }

  function renderLeaderboard() {
    const lb = computeFantasyLeaderboard(results());
    const tb = document.getElementById("fan-lb-body");
    tb.innerHTML = "";
    lb.forEach((row) => {
      const tr = document.createElement("tr");
      const hi = row.userId === session.userId;
      tr.style.background = hi ? "rgba(0,113,227,0.06)" : "";
      tr.innerHTML = `<td>${row.rank}</td><td>${row.teamName}</td><td>${row.displayName}</td><td><strong>${row.total}</strong></td>`;
      tb.appendChild(tr);
    });
  }

  document.getElementById("save-team").addEventListener("click", () => {
    const picked = [...picker.querySelectorAll("input:checked")].map((x) => x.value);
    const name = teamNameInput.value.trim() || "My Team";
    setFantasyTeamOverride(session.userId, name, picked);
    document.getElementById("save-msg").textContent = "Team saved to this browser.";
    renderMyScore();
    renderLeaderboard();
    setTimeout(() => {
      document.getElementById("save-msg").textContent = "";
    }, 2400);
  });

  renderPicker();
  renderMyScore();
  renderLeaderboard();
})();
