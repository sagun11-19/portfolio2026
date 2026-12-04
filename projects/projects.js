const periodSelect = document.querySelector("#period-select");

const dashboardDate = document.querySelector(".dashboard-heading .demo-kicker");
if (dashboardDate) {
  const now = new Date();
  dashboardDate.textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now).toUpperCase();

  const greeting = document.querySelector("#greeting");
  if (greeting) {
    const hour = now.getHours();
    greeting.textContent = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  }

  document.querySelectorAll(".chart-x-labels span").forEach((label, index) => {
    const chartDate = new Date(now);
    chartDate.setDate(now.getDate() - (4 - index) * 7);
    label.textContent = new Intl.DateTimeFormat("en", {
      month: "short",
      day: "2-digit",
    }).format(chartDate).toUpperCase();
  });
}

if (periodSelect) {
  const periods = {
    week: {
      revenue: "Rs. 21,480",
      revenueChange: "↗ 6.4%",
      customers: "61",
      customersChange: "↗ 4.1%",
      conversion: "4.52%",
      conversionChange: "↗ 0.8%",
      bars: [30, 45, 37, 61, 52, 74, 66, 88, 59, 96, 77, 89],
    },
    month: {
      revenue: "Rs. 84,290",
      revenueChange: "↗ 12.8%",
      customers: "248",
      customersChange: "↗ 8.2%",
      conversion: "4.86%",
      conversionChange: "↗ 1.4%",
      bars: [35, 48, 42, 63, 55, 77, 68, 91, 74, 100, 84, 94],
    },
    year: {
      revenue: "Rs. 926,540",
      revenueChange: "↗ 18.3%",
      customers: "2,814",
      customersChange: "↗ 11.6%",
      conversion: "5.12%",
      conversionChange: "↗ 2.1%",
      bars: [38, 55, 47, 64, 59, 81, 72, 94, 78, 100, 88, 97],
    },
  };

  periodSelect.addEventListener("change", () => {
    const data = periods[periodSelect.value];
    if (!data) return;

    document.querySelector("#revenue-value").textContent = data.revenue;
    document.querySelector("#revenue-change").textContent = data.revenueChange;
    document.querySelector("#customers-value").textContent = data.customers;
    document.querySelector("#customers-change").textContent = data.customersChange;
    document.querySelector("#conversion-value").textContent = data.conversion;
    document.querySelector("#conversion-change").textContent = data.conversionChange;
    document.querySelector("#chart-total").textContent = data.revenue;
    document.querySelector("#chart-change").textContent = data.revenueChange;
    document.querySelectorAll("#chart-bars i").forEach((bar, index) => {
      bar.style.setProperty("--bar-height", `${data.bars[index]}%`);
    });
  });
}

const taskItems = [...document.querySelectorAll(".task-item input")];
if (taskItems.length) {
  const updateTasks = () => {
    const completed = taskItems.filter((task) => task.checked).length;
    const percentage = Math.round((completed / taskItems.length) * 100);
    document.querySelector("#task-count").textContent = `${completed} OF ${taskItems.length}`;
    document.querySelector("#task-progress-bar").style.width = `${percentage}%`;
    document.querySelector("#task-progress-text").textContent =
      percentage === 100 ? "Everything’s wrapped up." : percentage >= 50 ? "You’re more than halfway there." : "One step at a time.";
    taskItems.forEach((task) => {
      task.closest(".task-item").classList.toggle("is-done", task.checked);
    });
  };

  taskItems.forEach((task) => task.addEventListener("change", updateTasks));
  updateTasks();
}

const filterButtons = [...document.querySelectorAll("[data-sora-filter]")];
const soraProjects = [...document.querySelectorAll("[data-sora-category]")];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.soraFilter;
    filterButtons.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("is-selected", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    soraProjects.forEach((project) => {
      project.hidden = category !== "all" && project.dataset.soraCategory !== category;
    });
  });
});

const journalEntry = document.querySelector("#journal-entry");
if (journalEntry) {
  const storageKey = "fieldnotes.entries.v1";
  const status = document.querySelector("#journal-status");
  const recentEntries = document.querySelector("#recent-entries");
  const entryTotal = document.querySelector("#entry-total");
  const wordCount = document.querySelector("#word-count");
  let selectedMood = "";

  const readEntries = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return [];
      const entries = JSON.parse(saved);
      if (!Array.isArray(entries)) throw new TypeError("Saved notes are not a list.");
      return entries.filter((entry) =>
        entry && typeof entry.text === "string" && typeof entry.date === "string",
      );
    } catch (error) {
      status.textContent = "Could not read saved notes on this device. Your new note can still be written.";
      console.error("Fieldnotes could not read local notes.", error);
      return [];
    }
  };

  const renderEntries = (entries) => {
    recentEntries.replaceChildren();
    entryTotal.textContent = String(entries.length);
    if (!entries.length) {
      const empty = document.createElement("p");
      empty.className = "empty-notes";
      empty.textContent = "Your first note can start right here.";
      recentEntries.append(empty);
      return;
    }

    entries.slice(0, 4).forEach((entry) => {
      const article = document.createElement("article");
      article.className = "recent-entry";
      const date = document.createElement("time");
      date.textContent = entry.date;
      const note = document.createElement("p");
      note.textContent = entry.text;
      if (entry.mood) {
        const mood = document.createElement("span");
        mood.className = "entry-mood";
        const moodIcons = { calm: "☁", good: "☀", curious: "✳", tender: "♡" };
        mood.textContent = moodIcons[entry.mood] || "";
        mood.setAttribute("aria-label", `Mood: ${entry.mood}`);
        note.append(mood);
      }
      article.append(date, note);
      recentEntries.append(article);
    });
  };

  const updateWordCount = () => {
    wordCount.textContent = `${journalEntry.value.length} / 800`;
  };

  const entries = readEntries();
  renderEntries(entries);
  updateWordCount();
  document.querySelector("#journal-date").textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date()).toUpperCase();

  journalEntry.addEventListener("input", updateWordCount);
  document.querySelectorAll("[data-mood]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedMood = button.dataset.mood;
      document.querySelectorAll("[data-mood]").forEach((moodButton) => {
        moodButton.setAttribute("aria-pressed", String(moodButton === button));
      });
    });
  });

  document.querySelector("#save-entry").addEventListener("click", () => {
    const text = journalEntry.value.trim();
    if (!text) {
      status.textContent = "Write a few words first, then save your note.";
      journalEntry.focus();
      return;
    }

    const nextEntries = [{
      text,
      mood: selectedMood,
      date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date()),
    }, ...entries];

    try {
      localStorage.setItem(storageKey, JSON.stringify(nextEntries));
      entries.unshift(nextEntries[0]);
      renderEntries(entries);
      journalEntry.value = "";
      selectedMood = "";
      document.querySelectorAll("[data-mood]").forEach((button) => button.setAttribute("aria-pressed", "false"));
      updateWordCount();
      status.textContent = "Saved on this device. Thank you for taking a moment.";
    } catch (error) {
      status.textContent = "This browser could not save the note. Copy it somewhere safe before leaving.";
      console.error("Fieldnotes could not save a local note.", error);
    }
  });
}
