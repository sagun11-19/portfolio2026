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

const abcMenu = document.querySelector(".abc-menu");
const abcTranslations = {
  en: {
    metaDescription: "Annapurna Base Camp — a Himalayan trekking journey into the Annapurna Sanctuary.",
    pageTitle: "Annapurna Base Camp — Himalayan Trek",
    brandHome: "Annapurna Base Camp home",
    brandName: "Annapurna",
    brandSubtitle: "HIMALAYAN TREKKING",
    mainNavigation: "Main navigation",
    navJourney: "The journey",
    navPhotos: "Photos",
    navItinerary: "Itinerary",
    navNearby: "More hikes",
    navEssentials: "Essentials",
    planTrek: "Plan your trek",
    languageLabel: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    heroImageAlt: "A mountain lake reflecting the snow-covered peaks of the Annapurna region",
    mountainCaption: "ANNAPURNA SANCTUARY · 4,130 M",
    heroEyebrow: "ANNAPURNA CONSERVATION AREA · NEPAL",
    heroTitle: "Annapurna",
    heroTitleAccent: "Base Camp",
    heroLead: "Follow forest paths and stone stairways into a natural amphitheatre ringed by the high Himalaya.",
    exploreTrek: "Explore the 10-day trek",
    tripEssentials: "Trip essentials",
    factDays: "days · sample route",
    factAltitude: "base camp",
    factDifficulty: "Moderate",
    factChallenge: "challenge",
    overviewEyebrow: "INTO THE ANNAPURNA SANCTUARY",
    overviewTitle: "Walk deep into",
    overviewTitleAccent: "the mountains.",
    overviewBodyOne: "The trail climbs from Pokhara’s green foothills through terraced farms, Gurung villages and rhododendron forest before opening into the high alpine sanctuary.",
    overviewBodyTwo: "At base camp, a sweeping ring of peaks surrounds the valley. Take the ascent slowly, leave room for acclimatization and enjoy the changing landscapes along the way.",
    experienceLabel: "Highlights along the trek",
    forestImageAlt: "Trekkers following a forest trail toward a Himalayan peak",
    forestEyebrow: "LOWER TRAIL",
    forestTitle: "Forest & waterfalls",
    forestDescription: "Stone steps wind through bamboo and rhododendron.",
    villageEyebrow: "GHANDRUK VILLAGE",
    villageTitle: "Ghandruk village",
    villageDescription: "A hillside village stop on the ABC trail, with Annapurna views.",
    villageImageAlt: "Traditional stone houses in Ghandruk village at sunset",
    sanctuaryImageAlt: "Snowy Annapurna peaks above the high-altitude sanctuary",
    sanctuaryEyebrow: "THE SANCTUARY",
    sanctuaryTitle: "Peaks all around",
    sanctuaryDescription: "Enter a high valley beneath Annapurna I and Machhapuchhre.",
    galleryEyebrow: "MORE FROM THE TRAIL",
    galleryTitle: "The mountains,",
    galleryTitleAccent: "frame by frame.",
    galleryDescription: "More views from the photos you shared, from sunrise over the peaks to the stone steps on the trail.",
    sunriseImageAlt: "Sunrise lighting the snowy Annapurna peaks above the camp",
    lakeImageAlt: "Annapurna peaks and the trail near the high-altitude sanctuary",
    valleyImageAlt: "Trekkers walking through a green valley beneath Machhapuchhre",
    stepsImageAlt: "Hikers following stone steps through the mountain landscape",
    trailStepsImageAlt: "Hikers climbing stone steps on a mountain trail",
    steepStepsImageAlt: "Trekkers climbing steep stone steps beneath snow-covered peaks",
    prayerFlagsImageAlt: "Prayer flags and alpine flowers above a Himalayan valley",
    itineraryEyebrow: "A SAMPLE 10-DAY ROUTE",
    itineraryTitle: "From Pokhara",
    itineraryTitleAccent: "to the sanctuary.",
    itineraryIntroOne: "A flexible outline via Ghandruk",
    itineraryIntroTwo: "and Chhomrong.",
    dayOneTitle: "Kathmandu to Pokhara & Ghandruk",
    dayOneMeta: "1,940 m · Travel and trek",
    dayOneDescription: "Travel to Pokhara, continue to the trailhead and walk to Ghandruk, a traditional village with mountain views.",
    dayTwoTitle: "Ghandruk to Chhomrong",
    dayTwoMeta: "2,170 m · 5–6 hours",
    dayTwoDescription: "Descend to the river and climb through terraced hillsides to the gateway village of Chhomrong.",
    dayThreeTitle: "Chhomrong to Bamboo",
    dayThreeMeta: "2,310 m · 5–6 hours",
    dayThreeDescription: "Follow stone stairways down to the Chhomrong Khola, then ascend through shaded forest.",
    dayFourTitle: "Bamboo to Deurali",
    dayFourMeta: "3,230 m · 5–6 hours",
    dayFourDescription: "Continue gradually up the narrow valley, taking breaks as the trail rises above the tree line.",
    dayFiveTitle: "Machhapuchhre Base Camp to ABC",
    dayFiveMeta: "4,130 m · 4–5 hours",
    dayFiveDescription: "Move carefully into the sanctuary and reach Annapurna Base Camp, surrounded by a panorama of Himalayan peaks.",
    daySixTitle: "Return to Bamboo & Jhinu Danda",
    daySixMeta: "Hot springs · Optional stop",
    daySixDescription: "Retrace the valley at a comfortable pace. If conditions and time allow, rest near the natural hot springs at Jhinu Danda.",
    daySevenTitle: "Walk out & return to Pokhara",
    daySevenMeta: "Trailhead · Journey’s end",
    daySevenDescription: "Finish the trek to the road and return to Pokhara. Add a buffer day for weather or travel changes.",
    mapImageAlt: "Annapurna Base Camp trekking route map from Kathmandu and Pokhara to ABC",
    mapTitle: "Route map · Annapurna Base Camp",
    mapDescription: "The supplied map shows a 14-day route variant; this page's itinerary is a 10-day sample. Confirm the best route and current conditions with a local guide.",
    nearbyEyebrow: "MORE WAYS TO HIKE",
    nearbyTitle: "Stay a little",
    nearbyTitleAccent: "longer.",
    nearbyDescription: "Have extra days? These nearby routes offer a different view of the Annapurna region. They are separate treks, not detours on the ABC trail.",
    nearbyOneLabel: "01 · SHORTER",
    nearbyOneTitle: "Ghandruk village walk",
    nearbyOneDescription: "A relaxed cultural hike among stone lanes, terraces and mountain views.",
    nearbyTwoLabel: "02 · SUNRISE",
    nearbyTwoTitle: "Ghorepani & Poon Hill",
    nearbyTwoDescription: "A classic ridge walk for sunrise over the Annapurna and Dhaulagiri ranges.",
    nearbyThreeLabel: "03 · RIDGE TREK",
    nearbyThreeTitle: "Mardi Himal",
    nearbyThreeDescription: "A quieter high-ridge route with close-up views toward Machhapuchhre.",
    nearbyFourLabel: "04 · CUSTOM",
    nearbyFourTitle: "Build in a rest day",
    nearbyFourDescription: "Slow down in Pokhara or add an acclimatization day to your itinerary.",
    beforeEyebrow: "BEFORE YOU GO",
    beforeTitle: "Ready for",
    beforeTitleAccent: "the trail.",
    beforeDescription: "Conditions change with the season and weather. Plan with a licensed local guide and check current conservation-area entry requirements before departure.",
    essentialOneTitle: "Best season",
    essentialOneDescription: "Spring and autumn are popular; expect changing mountain weather.",
    essentialTwoTitle: "Permits",
    essentialTwoDescription: "Check current Annapurna Conservation Area entry requirements.",
    essentialThreeTitle: "Difficulty",
    essentialThreeDescription: "Moderate to challenging, with long uphill and downhill sections.",
    essentialFourTitle: "Go prepared",
    essentialFourDescription: "Take warm layers, rain protection, water and time to acclimatize.",
    inquiryEyebrow: "YOUR NEXT HORIZON",
    inquiryTitle: "See you in the",
    inquiryTitleAccent: "Sanctuary?",
    startPlanning: "Start planning",
    footerBrand: "Annapurna Base Camp",
    footerLocation: "NEPAL · ANNAPURNA SANCTUARY",
    portfolioLink: "← PORTFOLIO",
  },
  ja: {
    metaDescription: "アンナプルナ・ベースキャンプ。アンナプルナ・サンクチュアリを目指すヒマラヤのトレッキング。",
    pageTitle: "アンナプルナ・ベースキャンプ｜ヒマラヤ・トレッキング",
    brandHome: "アンナプルナ・ベースキャンプのトップ",
    brandName: "アンナプルナ",
    brandSubtitle: "ヒマラヤ・トレッキング",
    mainNavigation: "メインナビゲーション",
    navJourney: "トレッキング",
    navPhotos: "写真",
    navItinerary: "行程",
    navNearby: "周辺のハイキング",
    navEssentials: "準備ガイド",
    planTrek: "トレッキングを計画",
    languageLabel: "言語",
    openMenu: "メニューを開く",
    closeMenu: "メニューを閉じる",
    heroImageAlt: "雪をまとったアンナプルナの峰々を映す山上の湖",
    mountainCaption: "アンナプルナ・サンクチュアリ · 4,130 m",
    heroEyebrow: "ネパール · アンナプルナ保護区",
    heroTitle: "アンナプルナ",
    heroTitleAccent: "ベースキャンプ",
    heroLead: "森の小道や石段を進み、ヒマラヤの高峰に囲まれた自然の円形谷を目指します。",
    exploreTrek: "10日間のモデルコースを見る",
    tripEssentials: "旅の準備ガイド",
    factDays: "日間 · モデルコース",
    factAltitude: "ベースキャンプ",
    factDifficulty: "中級",
    factChallenge: "難易度",
    overviewEyebrow: "アンナプルナ・サンクチュアリへ",
    overviewTitle: "山の奥深くへ",
    overviewTitleAccent: "歩いていく。",
    overviewBodyOne: "ポカラの緑豊かな丘陵から棚田やグルン族の村、シャクナゲの森を抜け、標高の高い山岳地帯へと進みます。",
    overviewBodyTwo: "ベースキャンプでは、峰々が谷をぐるりと囲みます。ゆっくり登って順応の時間を取り、移り変わる景色を楽しみましょう。",
    experienceLabel: "トレッキングの見どころ",
    forestImageAlt: "ヒマラヤの峰を目指して森の道を歩くトレッカー",
    forestEyebrow: "山麓のトレイル",
    forestTitle: "森と滝",
    forestDescription: "石段が竹林やシャクナゲの森を縫うように続きます。",
    villageEyebrow: "ガンドルク村",
    villageTitle: "ガンドルクの村",
    villageDescription: "アンナプルナを望む、ABCルート沿いの山あいの村です。",
    villageImageAlt: "夕暮れのガンドルク村に並ぶ伝統的な石造りの家",
    sanctuaryImageAlt: "高地のサンクチュアリにそびえる雪のアンナプルナ",
    sanctuaryEyebrow: "サンクチュアリ",
    sanctuaryTitle: "峰々に囲まれて",
    sanctuaryDescription: "アンナプルナI峰とマチャプチャレの麓に広がる高地の谷へ。",
    galleryEyebrow: "トレイルの風景",
    galleryTitle: "山の眺めを、",
    galleryTitleAccent: "一枚ずつ。",
    galleryDescription: "朝日に染まる峰々から山道の石段まで、共有いただいた写真から風景を紹介します。",
    sunriseImageAlt: "朝日に照らされるキャンプ地上空のアンナプルナの峰々",
    lakeImageAlt: "高地のサンクチュアリ近くのトレイルとアンナプルナの峰々",
    valleyImageAlt: "マチャプチャレの麓に広がる緑の谷を歩くトレッカー",
    stepsImageAlt: "山の風景の中に続く石段を歩くハイカー",
    trailStepsImageAlt: "山道の石段を登るハイカー",
    steepStepsImageAlt: "雪山の麓に続く急な石段を登るトレッカー",
    prayerFlagsImageAlt: "ヒマラヤの谷を見下ろす祈祷旗と高山植物",
    itineraryEyebrow: "10日間のモデルコース",
    itineraryTitle: "ポカラから",
    itineraryTitleAccent: "山の聖域へ。",
    itineraryIntroOne: "ガンドルクを経由する",
    itineraryIntroTwo: "柔軟なモデルコースです。",
    dayOneTitle: "カトマンズからポカラ、ガンドルクへ",
    dayOneMeta: "1,940 m · 移動・トレッキング",
    dayOneDescription: "ポカラへ移動し、登山口から山の眺めが広がる伝統的な村、ガンドルクまで歩きます。",
    dayTwoTitle: "ガンドルクからチョムロンへ",
    dayTwoMeta: "2,170 m · 5〜6時間",
    dayTwoDescription: "川まで下り、棚田の広がる丘を登ってチョムロンへ。ここはトレイルの要所です。",
    dayThreeTitle: "チョムロンからバンブーへ",
    dayThreeMeta: "2,310 m · 5〜6時間",
    dayThreeDescription: "石段を下ってチョムロン・コーラを渡り、木陰の森を登ります。",
    dayFourTitle: "バンブーからデウラリへ",
    dayFourMeta: "3,230 m · 5〜6時間",
    dayFourDescription: "狭い谷を少しずつ登ります。森林限界へ向かう道中、こまめに休憩を取りましょう。",
    dayFiveTitle: "マチャプチャレ・ベースキャンプからABCへ",
    dayFiveMeta: "4,130 m · 4〜5時間",
    dayFiveDescription: "慎重にサンクチュアリへ進み、ヒマラヤの峰々に囲まれたアンナプルナ・ベースキャンプを目指します。",
    daySixTitle: "バンブーとジヌ・ダンダへ戻る",
    daySixMeta: "温泉 · 立ち寄り自由",
    daySixDescription: "無理のないペースで谷を戻ります。時間と状況が許せば、ジヌ・ダンダの天然温泉で休みましょう。",
    daySevenTitle: "登山口まで下山し、ポカラへ",
    daySevenMeta: "登山口 · 行程終了",
    daySevenDescription: "道路まで下山してポカラへ戻ります。天候や交通の変更に備えて予備日を設けましょう。",
    mapImageAlt: "カトマンズとポカラからABCへ向かうアンナプルナ・ベースキャンプのルートマップ",
    mapTitle: "ルートマップ · アンナプルナ・ベースキャンプ",
    mapDescription: "掲載の地図は14日間のルート例です。このページの行程は10日間のモデルコースです。現地ガイドに相談し、最新の状況を確認してください。",
    nearbyEyebrow: "周辺のハイキング",
    nearbyTitle: "もう少し",
    nearbyTitleAccent: "足を延ばして。",
    nearbyDescription: "日程に余裕があれば、アンナプルナ地域の別の景色を楽しめるルートもあります。ABCルートの寄り道ではなく、それぞれ独立したトレッキングです。",
    nearbyOneLabel: "01 · 短め",
    nearbyOneTitle: "ガンドルク村の散策",
    nearbyOneDescription: "石畳の路地や棚田、山の眺めを楽しむ、ゆったりとした文化散策です。",
    nearbyTwoLabel: "02 · ご来光",
    nearbyTwoTitle: "ゴレパニとプーンヒル",
    nearbyTwoDescription: "アンナプルナ山群とダウラギリ山群のご来光で知られる定番の尾根道です。",
    nearbyThreeLabel: "03 · 尾根歩き",
    nearbyThreeTitle: "マルディ・ヒマール",
    nearbyThreeDescription: "マチャプチャレを間近に望む、比較的静かな高所の尾根道です。",
    nearbyFourLabel: "04 · 自由に調整",
    nearbyFourTitle: "休養日を加える",
    nearbyFourDescription: "ポカラでゆっくり過ごすか、高度順応のための一日を行程に加えましょう。",
    beforeEyebrow: "出発前の準備",
    beforeTitle: "準備を整えて",
    beforeTitleAccent: "トレイルへ。",
    beforeDescription: "山の天候や道の状況は季節によって変わります。認可を受けた現地ガイドと計画し、保護区への最新の入域要件を出発前に確認してください。",
    essentialOneTitle: "おすすめの季節",
    essentialOneDescription: "春と秋が人気ですが、山の天候は変わりやすいので注意しましょう。",
    essentialTwoTitle: "許可証",
    essentialTwoDescription: "アンナプルナ保護区への最新の入域要件を確認してください。",
    essentialThreeTitle: "難易度",
    essentialThreeDescription: "長い上り下りが続く、中級から上級向けのコースです。",
    essentialFourTitle: "装備を整える",
    essentialFourDescription: "防寒着、雨具、水を用意し、高度順応の時間を確保しましょう。",
    inquiryEyebrow: "次の旅の目的地",
    inquiryTitle: "サンクチュアリで",
    inquiryTitleAccent: "会いましょう。",
    startPlanning: "旅の計画を始める",
    footerBrand: "アンナプルナ ABC",
    footerLocation: "ネパール · アンナプルナ・サンクチュアリ",
    portfolioLink: "← ポートフォリオ",
  },
};

const abcLanguageButtons = [...document.querySelectorAll("[data-language]")];
let abcCurrentLanguage = "en";

if (abcLanguageButtons.length) {
  const translationElements = [...document.querySelectorAll("[data-i18n]")];
  const translationKeys = [
    ...translationElements.map((element) => element.dataset.i18n),
    ...[...document.querySelectorAll("[data-i18n-alt]")].map((element) => element.dataset.i18nAlt),
    ...[...document.querySelectorAll("[data-i18n-aria]")].map((element) => element.dataset.i18nAria),
    "openMenu",
    "closeMenu",
  ];
  const missingTranslations = Object.keys(abcTranslations).flatMap((language) =>
    [...new Set(translationKeys)].filter((key) => !abcTranslations[language][key]),
  );

  if (missingTranslations.length) {
    console.error("ABC page is missing translations.", [...new Set(missingTranslations)]);
  } else {
    const setAbcLanguage = (language) => {
      const translations = abcTranslations[language];
      document.documentElement.lang = language;

      translationElements.forEach((element) => {
        const translation = translations[element.dataset.i18n];
        if (element.tagName === "META") element.content = translation;
        else element.textContent = translation;
      });

      document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
        element.alt = translations[element.dataset.i18nAlt];
      });
      document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
        element.setAttribute("aria-label", translations[element.dataset.i18nAria]);
      });
      abcLanguageButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.language === language));
      });

      const menuOpen = abcMenu && abcMenu.getAttribute("aria-expanded") === "true";
      if (abcMenu) {
        abcMenu.setAttribute("aria-label", translations[menuOpen ? "closeMenu" : "openMenu"]);
      }
      abcCurrentLanguage = language;
    };

    abcLanguageButtons.forEach((button) => {
      button.addEventListener("click", () => setAbcLanguage(button.dataset.language));
    });
  }
}

const abcNav = document.querySelector("#abc-nav");

if (abcMenu && abcNav) {
  abcMenu.addEventListener("click", () => {
    const isOpen = abcMenu.getAttribute("aria-expanded") === "true";
    abcMenu.setAttribute("aria-expanded", String(!isOpen));
    abcMenu.setAttribute("aria-label", abcTranslations[abcCurrentLanguage][isOpen ? "openMenu" : "closeMenu"]);
    abcNav.classList.toggle("is-open", !isOpen);
  });

  abcNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      abcMenu.setAttribute("aria-expanded", "false");
      abcMenu.setAttribute("aria-label", abcTranslations[abcCurrentLanguage].openMenu);
      abcNav.classList.remove("is-open");
    });
  });
}
