// dashboard.js — Dashboard Logic (Contentstack-powered)

const CONTENT_TYPE = "task_name";

document.addEventListener("DOMContentLoaded", async () => {
  requireAuth();
  const student = getStudent();
  initSidebar("dashboard");

  // Welcome text
  document.getElementById("welcomeText").textContent =
    `Welcome back, ${student.name} 👋 · ${student.branch} · ${student.semester}`;

  // Date
  document.getElementById("dateText").textContent =
    new Date().toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

  // Show loading state
  showLoadingState();

  try {
    const tasks = await fetchEntries(CONTENT_TYPE);
    buildStats(tasks);
    buildGPA(tasks);
    buildDeadlines(tasks);
    buildActivity(tasks);
  } catch (err) {
    console.error("Contentstack fetch failed:", err);
    showToast("Could not load data from Contentstack: " + err.message, "error", 5000);
    // Fall back to empty state renders
    buildStats([]);
    buildGPA([]);
    buildDeadlines([]);
    buildActivity([]);
  }
});

function showLoadingState() {
  const spinner = `<div style="text-align:center;padding:20px;color:var(--text-muted);font-size:13px;">⏳ Loading...</div>`;
  ["topStats", "activityList", "deadlineList"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = spinner;
  });
}

// ─── Stats Cards ─────────────────────────────────────────────────────────────

function buildStats(tasks) {
  const counts = { assignment: 0, project: 0, seminar: 0, "lab exam": 0, "lab record": 0, overdue: 0 };

  tasks.forEach(task => {
    const type = (task.task_type || "").toLowerCase();
    if (type.includes("assignment"))  counts["assignment"]++;
    else if (type.includes("project"))    counts["project"]++;
    else if (type.includes("seminar"))    counts["seminar"]++;
    else if (type.includes("lab exam"))   counts["lab exam"]++;
    else if (type.includes("lab record")) counts["lab record"]++;

    if ((task.status || "").toLowerCase() === "overdue") counts["overdue"]++;
  });

  const stats = [
    { icon: "📝", label: "Assignments",  value: counts["assignment"],  cls: "blue" },
    { icon: "📁", label: "Projects",     value: counts["project"],     cls: "purple" },
    { icon: "🎤", label: "Seminars",     value: counts["seminar"],     cls: "teal" },
    { icon: "🧪", label: "Lab Exams",    value: counts["lab exam"],    cls: "orange" },
    { icon: "📋", label: "Lab Records",  value: counts["lab record"],  cls: "pink" },
    { icon: "⚠️", label: "Overdue",      value: counts["overdue"],     cls: "orange" },
  ];

  document.getElementById("topStats").innerHTML = stats.map(s => `
    <div class="stat-card ${s.cls}">
      <span class="stat-icon">${s.icon}</span>
      <div class="stat-value">${s.value}</div>
      <div class="stat-label">${s.label}</div>
    </div>
  `).join("");
}

// ─── GPA / Progress Bars ─────────────────────────────────────────────────────

function buildGPA(tasks) {
  const graded = tasks.filter(t =>
    (t.task_type || "").toLowerCase().includes("assignment") &&
    t.marks_obtained != null && t.max_marks != null
  );

  let gpa = "N/A";
  let pct = 0;

  if (graded.length > 0) {
    const totalObtained = graded.reduce((s, t) => s + parseFloat(t.marks_obtained || 0), 0);
    const totalMax      = graded.reduce((s, t) => s + parseFloat(t.max_marks || 0), 0);
    const percentage    = (totalObtained / totalMax) * 100;
    pct = Math.min(percentage, 100);
    const gpaVal = (pct / 100) * 10;
    gpa = gpaVal.toFixed(1);

    document.getElementById("gpaTrend").innerHTML = `📈 ${percentage.toFixed(1)}% avg`;
  }

  document.getElementById("gpaValue").textContent = gpa;
  document.getElementById("gpaRingText").textContent = gpa;

  const circumference = 251.2;
  const dash = circumference - (pct / 100) * circumference;
  setTimeout(() => {
    document.getElementById("gpaRing").style.strokeDashoffset = dash;
  }, 200);

  // Progress bars — assignment submitted vs total
  const assignments  = tasks.filter(t => (t.task_type || "").toLowerCase().includes("assignment"));
  const projects     = tasks.filter(t => (t.task_type || "").toLowerCase().includes("project"));
  const labRecords   = tasks.filter(t => (t.task_type || "").toLowerCase().includes("lab record"));

  const sub  = pct100(assignments.filter(t => ["submitted","graded"].includes((t.status||"").toLowerCase())).length, assignments.length);
  const proj = pct100(projects.filter(t => (t.status||"").toLowerCase() === "completed").length, projects.length);
  const lab  = pct100(labRecords.filter(t => ["submitted","accepted"].includes((t.status||"").toLowerCase())).length, labRecords.length);

  document.getElementById("pctAssign").textContent  = sub  + "%";
  document.getElementById("pctProject").textContent = proj + "%";
  document.getElementById("pctLab").textContent     = lab  + "%";

  setTimeout(() => {
    document.getElementById("barAssign").style.width  = sub  + "%";
    document.getElementById("barProject").style.width = proj + "%";
    document.getElementById("barLab").style.width     = lab  + "%";
  }, 300);
}

function pct100(done, total) {
  return total ? Math.round((done / total) * 100) : 0;
}

// ─── Upcoming Deadlines ───────────────────────────────────────────────────────

function buildDeadlines(tasks) {
  const now  = new Date();
  const in30 = new Date(now); in30.setDate(now.getDate() + 30);

  const typeColors = {
    assignment:  "#4f8ef7",
    project:     "#a855f7",
    seminar:     "#00d4aa",
    "lab exam":  "#f97316",
    "lab record":"#ec4899",
  };

  const items = tasks
    .filter(t => t.deadline_date)
    .map(t => {
      const d    = new Date(t.deadline_date);
      const type = (t.task_type || "").toLowerCase();
      const color = Object.entries(typeColors).find(([k]) => type.includes(k))?.[1] || "#4f8ef7";
      return { title: t.title, type: t.task_type || "Task", date: t.deadline_date, d, color };
    })
    .filter(t => t.d >= now && t.d <= in30)
    .sort((a, b) => a.d - b.d);

  const el = document.getElementById("deadlineList");

  if (!items.length) {
    el.innerHTML = `<div class="empty-state" style="padding:24px">
      <div class="empty-icon">🎉</div>
      <div class="empty-title" style="font-size:14px;">All clear!</div>
      <div class="empty-desc">No upcoming deadlines in the next 30 days.</div>
    </div>`;
    return;
  }

  el.innerHTML = items.slice(0, 8).map(item => `
    <div class="deadline-item">
      <div class="deadline-dot" style="background:${item.color}"></div>
      <div class="deadline-info">
        <div class="deadline-title">${escHtml(item.title)}</div>
        <div class="deadline-type">${item.type}</div>
      </div>
      <div class="deadline-date">${relativeDate(item.date)}</div>
    </div>
  `).join("");
}

// ─── Recent Activity ──────────────────────────────────────────────────────────

function buildActivity(tasks) {
  const typeIcon = (type) => {
    type = (type || "").toLowerCase();
    if (type.includes("assignment"))  return { icon: "📝", cls: "act-assign" };
    if (type.includes("project"))     return { icon: "📁", cls: "act-project" };
    if (type.includes("seminar"))     return { icon: "🎤", cls: "act-seminar" };
    if (type.includes("lab exam"))    return { icon: "🧪", cls: "act-lab" };
    if (type.includes("lab record"))  return { icon: "📋", cls: "act-record" };
    return { icon: "📌", cls: "act-assign" };
  };

  const el = document.getElementById("activityList");

  if (!tasks.length) {
    el.innerHTML = `<div class="empty-state" style="padding:24px">
      <div class="empty-icon">📭</div>
      <div class="empty-title" style="font-size:14px;">No activity yet</div>
      <div class="empty-desc">No entries found in Contentstack.</div>
    </div>`;
    return;
  }

  el.innerHTML = tasks.slice(0, 8).map(task => {
    const { icon, cls } = typeIcon(task.task_type);
    const status = task.status || "pending";
    return `
      <div class="activity-item">
        <div class="activity-icon ${cls}">${icon}</div>
        <div class="activity-info">
          <div class="activity-title">${escHtml(task.title || "Untitled")}</div>
          <div class="activity-sub">${escHtml(task.task_type || "Task")}${task.subject ? " · " + escHtml(task.subject) : ""}</div>
        </div>
        <div class="activity-right">
          ${statusBadge(status.toLowerCase())}
          ${task.deadline_date ? `<div style="margin-top:4px;font-size:11px;">${relativeDate(task.deadline_date)}</div>` : ""}
        </div>
      </div>`;
  }).join("");
}
