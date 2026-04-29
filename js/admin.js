(function () {
  const session = redirectIfRole("admin");
  if (!session) return;

  const user = DEMO_DATA.users.find((u) => u.id === session.userId);
  document.getElementById("user-pill").textContent = user ? user.name : session.name;
  document.getElementById("logout").addEventListener("click", () => clearSession());

  const flashEl = document.getElementById("flash");

  function flash(kind, msg) {
    flashEl.innerHTML = "";
    if (!msg) return;
    const d = document.createElement("div");
    d.className = "flash " + (kind === "ok" ? "flash--ok" : "flash--err");
    d.textContent = msg;
    flashEl.appendChild(d);
  }

  function refreshCounts() {
    const imp = loadImportedResults();
    document.getElementById("cnt-import").textContent = imp.length;
    document.getElementById("cnt-total").textContent = DEMO_DATA.results.length + imp.length;
    const tb = document.getElementById("import-preview");
    tb.innerHTML = "";
    imp
      .slice()
      .reverse()
      .slice(0, 12)
      .forEach((r) => {
        const s = swimmerById(r.swimmerId);
        const e = eventById(r.eventId);
        const m = meetById(r.meetId);
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${s ? swimmerName(s) : r.swimmerId}</td><td>${e?.label || ""}</td><td>${formatTime(
          r.timeSeconds
        )}</td><td>${m?.name || ""}</td><td>${r.points ?? ""}</td>`;
        tb.appendChild(tr);
      });
    if (!imp.length) {
      tb.innerHTML = '<tr><td colspan="5" class="empty-state">No imported rows yet.</td></tr>';
    }
  }

  document.getElementById("btn-merge").addEventListener("click", () => {
    const text = document.getElementById("csv-input").value;
    const { rows, errors } = parseCSV(text);
    if (errors.length) {
      flash("err", errors.slice(0, 4).join(" · "));
      return;
    }
    if (!rows.length) {
      flash("err", "No rows parsed. Check headers and commas.");
      return;
    }
    const prev = loadImportedResults();
    saveImportedResults(prev.concat(rows));
    flash("ok", `Merged ${rows.length} row(s). Parents and fantasy views will pick them up.`);
    document.getElementById("csv-input").value = "";
    refreshCounts();
  });

  document.getElementById("btn-clear-import").addEventListener("click", () => {
    saveImportedResults([]);
    flash("ok", "Imported rows cleared.");
    refreshCounts();
  });

  refreshCounts();
})();
