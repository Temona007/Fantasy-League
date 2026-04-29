(function () {
  const session = redirectIfRole("parent");
  if (!session) return;

  const user = DEMO_DATA.users.find((u) => u.id === session.userId);
  document.getElementById("user-pill").textContent = user ? user.name : session.name;

  document.getElementById("logout").addEventListener("click", () => clearSession());

  const swimmerSelect = document.getElementById("swimmer-select");
  const allowedSwimmerIds = user?.swimmerIds || [];
  const allowedSwimmers = DEMO_DATA.swimmers.filter((s) => allowedSwimmerIds.includes(s.id));
  allowedSwimmers.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = swimmerName(s);
    swimmerSelect.appendChild(opt);
  });

  function currentResults() {
    return getAllResults();
  }

  function renderPBs(swimmerId) {
    const results = currentResults();
    const pbMap = computePersonalBests(results);
    const mine = results.filter((r) => r.swimmerId === swimmerId);
    const byEvent = {};
    for (const r of mine) {
      const best = pbMap[swimmerId]?.[r.eventId];
      if (best != null && r.timeSeconds === best) {
        const ev = eventById(r.eventId);
        const mt = meetById(r.meetId);
        byEvent[r.eventId] = {
          label: ev?.label || r.eventId,
          time: formatTime(r.timeSeconds),
          meet: mt?.name || r.meetId,
        };
      }
    }
    const tbody = document.getElementById("pb-body");
    tbody.innerHTML = "";
    const rows = Object.values(byEvent).sort((a, b) => a.label.localeCompare(b.label));
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="3" class="empty-state">No results yet.</td></tr>';
      return;
    }
    for (const row of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.label}</td><td>${row.time}</td><td>${row.meet}</td>`;
      tbody.appendChild(tr);
    }
  }

  function renderStats(swimmerId) {
    const results = currentResults();
    const pts = topNSumPoints(results, swimmerId, 10);
    const lv = levelFromPoints(pts);
    document.getElementById("stat-points").textContent = pts;
    document.getElementById("stat-level").textContent = `Level ${lv.level} · ${lv.label}`;

    const clubId = swimmerById(swimmerId).clubId;
    const ranks = computeIndividualRankings(results, clubId);
    const me = ranks.find((r) => r.swimmerId === swimmerId);
    document.getElementById("stat-rank").textContent = me ? `#${me.rank} of ${ranks.length}` : "—";
  }

  function renderBadges(swimmerId) {
    const results = currentResults();
    const pb = computePersonalBests(results);
    const badges = evaluateBadges(swimmerId, results, pb);
    const el = document.getElementById("badges");
    el.innerHTML = "";
    badges.forEach((b) => {
      const span = document.createElement("span");
      span.className = "badge-pill" + (b.earned ? " badge-pill--earned" : "");
      span.textContent = b.earned ? `✓ ${b.name}` : b.name;
      span.title = b.description;
      el.appendChild(span);
    });
  }

  function renderLeaderboard(swimmerId) {
    const results = currentResults();
    const clubId = swimmerById(swimmerId).clubId;
    const rows = computeEventRankings(results, clubId, "e1");
    const tbody = document.getElementById("lb-50-body");
    tbody.innerHTML = "";
    rows.forEach((r) => {
      const tr = document.createElement("tr");
      let medal = "";
      if (r.rank === 1) medal = '<span class="rank-medal">🥇</span> ';
      else if (r.rank === 2) medal = '<span class="rank-medal">🥈</span> ';
      else if (r.rank === 3) medal = '<span class="rank-medal">🥉</span> ';
      tr.innerHTML = `<td>${medal}${r.rank}</td><td>${r.name}</td><td>${formatTime(r.timeSeconds)}</td>`;
      tbody.appendChild(tr);
    });
  }

  function fillMeetFilter(swimmerId) {
    const results = currentResults();
    const mine = results.filter((r) => r.swimmerId === swimmerId);
    const meetIds = [...new Set(mine.map((r) => r.meetId))];
    const sel = document.getElementById("meet-filter");
    sel.innerHTML = "";
    meetIds.forEach((mid) => {
      const m = meetById(mid);
      const opt = document.createElement("option");
      opt.value = mid;
      opt.textContent = m ? `${m.name} · ${m.date}` : mid;
      sel.appendChild(opt);
    });
    if (meetIds.length) sel.value = meetIds[0];
  }

  function renderMeetTable(swimmerId, meetId) {
    const results = currentResults();
    const pbMap = computePersonalBests(results);
    const rows = results.filter((r) => r.swimmerId === swimmerId && r.meetId === meetId);
    const tbody = document.getElementById("meet-body");
    tbody.innerHTML = "";
    rows.forEach((r) => {
      const ev = eventById(r.eventId);
      const pb = isPBForResult(r, pbMap);
      const tr = document.createElement("tr");
      const timeCell = `${formatTime(r.timeSeconds)}${pb ? '<span class="pb-flag">PB</span>' : ""}`;
      tr.innerHTML = `<td>${ev?.label || r.eventId}</td><td>${timeCell}</td><td>${r.points ?? "—"}</td>`;
      tbody.appendChild(tr);
    });
  }

  function refreshAll() {
    const id = swimmerSelect.value;
    if (!id) return;
    renderStats(id);
    renderPBs(id);
    renderBadges(id);
    renderLeaderboard(id);
    fillMeetFilter(id);
    renderMeetTable(id, document.getElementById("meet-filter").value);
  }

  swimmerSelect.addEventListener("change", refreshAll);
  document.getElementById("meet-filter").addEventListener("change", (e) => {
    renderMeetTable(swimmerSelect.value, e.target.value);
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => {
        t.classList.toggle("tab--active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      const name = tab.dataset.tab;
      document.getElementById("panel-overview").hidden = name !== "overview";
      document.getElementById("panel-leaderboard").hidden = name !== "leaderboard";
      document.getElementById("panel-meets").hidden = name !== "meets";
    });
  });

  if (allowedSwimmers.length) refreshAll();
  else {
    document.querySelector(".shell").insertAdjacentHTML(
      "beforeend",
      '<div class="card"><p class="empty-state">No swimmers linked to this parent in demo data.</p></div>'
    );
  }
})();
