const MAIN_ORIGIN = "https://taxicity.onrender.com";
const MIAMI_ORIGIN = "https://taxicity-miami-v2.onrender.com";
const TAXI2_RELEASE_AT = Date.parse("2027-01-01T00:00:00+02:00");
const SUPABASE_URL = "https://pzxupuryrjgbboldfrna.supabase.co";
const SUPABASE_KEY = "sb_publishable_DfP264XeZ6SIO2zlyLZOVg_HtMk0a_h";
const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm";

const $ = (selector) => document.querySelector(selector);
const bootScreen = $("#bootScreen");
const authView = $("#authView");
const appShell = $("#appShell");
const playerView = $("#playerView");
const gameFrame = $("#gameFrame");
const authStatus = $("#authStatus");
const authForm = $("#authForm");
const rememberInput = $("#rememberAccount");
const usernameInput = $("#username");
const passwordInput = $("#password");

const games = {
  city: {
    id: "city",
    name: "Taxi City 1",
    subtitle: "MetroDrive · City Simulator",
    url: MAIN_ORIGIN + "/taxi-1/",
    origin: MAIN_ORIGIN,
    userLabel: "המשחק הראשון"
  },
  miami: {
    id: "miami",
    name: "Taxi City 2",
    subtitle: "MetroDrive · Miami",
    url: MIAMI_ORIGIN + "/",
    origin: MIAMI_ORIGIN,
    userLabel: "המשחק השני"
  }
};

let supabase = null;
let activeSession = null;
let activeGame = null;
let createMode = false;
let deferredInstallPrompt = null;

function isTaxi2Released() {
  return Date.now() >= TAXI2_RELEASE_AT;
}
function releaseCountdown() {
  const remaining = Math.max(0, TAXI2_RELEASE_AT - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return [days ? days + " ימים" : "", hours + " שעות", minutes + " דקות", seconds + " שניות"].filter(Boolean).join(" ");
}
function updateGameInstallActions() {
  const taxi2Unlocked = isTaxi2Released();
  document.querySelectorAll('[data-launch="miami"]').forEach((button) => { button.disabled = !taxi2Unlocked; });
  document.querySelectorAll("[data-game-card]").forEach((card) => {
    const isMiami = (card.dataset.search || "").toLowerCase().includes("miami");
    let link = card.querySelector("[data-game-install]");
    if (!link) {
      link = document.createElement("a");
      link.className = "game-install-action";
      link.dataset.gameInstall = isMiami ? "miami" : "city";
      link.target = "_blank";
      link.rel = "noopener";
      card.append(link);
    }
    if (isMiami && !isTaxi2Released()) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.tabIndex = -1;
      link.textContent = "Taxi City 2 · התקנה בעוד " + releaseCountdown();
      card.querySelectorAll('[data-launch="miami"]').forEach((button) => { button.disabled = true; });
      const status = card.querySelector(".game-card-foot > span:first-child");
      if (status) status.textContent = "ההשקה ב־1 בינואר 2027";
    } else {
      link.href = isMiami ? MIAMI_ORIGIN + "/install.html" : "/taxi-1/install.html";
      link.removeAttribute("aria-disabled");
      link.tabIndex = 0;
      link.textContent = isMiami ? "↓ התקן את Taxi City 2" : "↓ התקן את Taxi City 1";
      card.querySelectorAll('[data-launch="' + (isMiami ? "miami" : "city") + '"]').forEach((button) => { button.disabled = false; });
      const status = card.querySelector(".game-card-foot > span:first-child");
      if (status) status.textContent = isMiami ? "זמין להתקנה ולמשחק" : "זמין להתקנה ולמשחק";
    }
  });
}
function showTaxi2ReleaseNotice() {
  let notice = document.getElementById("taxi2ReleaseNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "taxi2ReleaseNotice";
    notice.className = "taxi2-release-notice";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    document.body.append(notice);
  }
  notice.textContent = "Taxi City 2 ייפתח למשחק ולהתקנה ב־1 בינואר 2027 בשעה 00:00 לפי שעון ישראל.";
  notice.classList.add("is-visible");
  clearTimeout(showTaxi2ReleaseNotice.timer);
  showTaxi2ReleaseNotice.timer = setTimeout(() => notice.classList.remove("is-visible"), 4200);
}


const rememberedChoice = (() => {
  try { return localStorage.getItem("taxi-remember") !== "no"; }
  catch { return true; }
})();
rememberInput.checked = rememberedChoice;
try {
  if (rememberedChoice) usernameInput.value = localStorage.getItem("metro-last-nickname") || "";
} catch {}

const authStorage = {
  getItem(key) {
    try { return localStorage.getItem(key) || sessionStorage.getItem(key) || null; }
    catch { return null; }
  },
  setItem(key, value) {
    try {
      if (rememberInput.checked) {
        localStorage.setItem(key, value);
        sessionStorage.removeItem(key);
      } else {
        sessionStorage.setItem(key, value);
        localStorage.removeItem(key);
      }
    } catch {}
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {}
  }
};

let introMinimumElapsed = false;
let consoleReady = false;
function finishIntro(force = false) {
  if (!bootScreen || bootScreen.classList.contains("is-done")) return;
  if (!force && !(introMinimumElapsed && consoleReady)) return;
  bootScreen.classList.add("is-done");
  window.setTimeout(() => { bootScreen.hidden = true; }, 480);
}
window.setTimeout(() => {
  introMinimumElapsed = true;
  finishIntro();
}, 1700);
$("#skipIntro").addEventListener("click", () => finishIntro(true));

function setAuthStatus(message, success) {
  authStatus.textContent = message || "";
  authStatus.classList.toggle("is-success", !!success);
}

function showAuth(message) {
  authView.hidden = false;
  appShell.hidden = true;
  playerView.hidden = true;
  if (message) setAuthStatus(message, false);
  consoleReady = true;
  finishIntro();
}

function profileName(session) {
  const metadata = session && session.user && session.user.user_metadata;
  const saved = (() => {
    try { return localStorage.getItem("metro-last-nickname") || ""; } catch { return ""; }
  })();
  return String(metadata && (metadata.nickname || metadata.username) || saved || "השחקן שלי");
}

function updateAccount(session) {
  const name = profileName(session);
  const initial = (name.trim().charAt(0) || "T").toUpperCase();
  $("#accountNameTop").textContent = name;
  $("#profileName").textContent = name;
  $("#avatarSmall").textContent = initial;
  $("#profileAvatar").textContent = initial;
  const profileSelectName = $("#profileSelectName");
  const profileSelectAvatar = $("#profileSelectAvatar");
  if (profileSelectName) profileSelectName.textContent = name;
  if (profileSelectAvatar) profileSelectAvatar.textContent = initial;
}

function showHub(session) {
  activeSession = session;
  authView.hidden = true;
  appShell.hidden = false;
  playerView.hidden = true;
  updateAccount(session);
  consoleReady = true;
  finishIntro();
  const wantedGame = new URLSearchParams(location.search).get("game");
  renderRoute(wantedGame === "city" || wantedGame === "miami" ? "home" : "profile");
  requestAnimationFrame(() => {
    const initialControl = appShell.dataset.route === "profile" ? $("#existingProfileCard") : document.querySelector(".ps5-game-tile.is-active");
    initialControl?.focus();
  });
  const homeAccountName = $("#homeAccountName");
  if (homeAccountName) homeAccountName.textContent = profileName(session);
  $("#storePlayerName").textContent = profileName(session);
  $("#storePlayerInitial").textContent = profileName(session).slice(0, 1).toUpperCase();
  setAuthStatus("", false);
  if (wantedGame === "city" || wantedGame === "miami") launchGame(wantedGame);
}

function applySession(session) {
  activeSession = session || null;
  if (session) showHub(session);
  else {
    closeGame();
    showAuth("");
  }
}

async function initializeAuth() {
  try {
    const module = await import(SUPABASE_JS);
    const createClient = module.createClient;
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        storage: authStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      }
    });
    supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        activeSession = session;
        updateAccount(session);
        if (authView.hidden) return;
        showHub(session);
      } else if (event === "SIGNED_OUT") {
        activeSession = null;
        closeGame();
        showAuth("");
      }
    });
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (data.session) showHub(data.session);
    else showAuth("");
  } catch (error) {
    console.error("Taxi City account service unavailable.", error);
    showAuth("לא הצלחנו להתחבר לשירות החשבונות. בדוק את החיבור לאינטרנט ונסה שוב.");
  }
}

function setCreateMode(nextMode) {
  createMode = !!nextMode;
  const loginTab = $("#authModeLogin");
  const createTab = $("#createAccount");
  loginTab.classList.toggle("is-selected", !createMode);
  loginTab.setAttribute("aria-selected", String(!createMode));
  createTab.classList.toggle("is-selected", createMode);
  createTab.setAttribute("aria-selected", String(createMode));
  $("#authExistingNote").hidden = createMode;
  $("#authHeading").textContent = createMode ? "יוצרים פרופיל Taxi City" : "ברוך הבא בחזרה";
  $("#authSubtitle").textContent = createMode
    ? "נבדוק אם חשבון Taxi שלך כבר קיים. אם כן, נתחבר אליו; אם לא, ניצור עבורך פרופיל חדש."
    : "התחבר עם פרטי החשבון שכבר יש לך במשחק Taxi City 1.";
  $("#authSubmit").innerHTML = createMode
    ? "יצירת פרופיל וכניסה <span aria-hidden=\"true\">←</span>"
    : "התחברות <span aria-hidden=\"true\">←</span>";
  usernameInput.autocomplete = "username";
  passwordInput.autocomplete = createMode ? "new-password" : "current-password";
  passwordInput.value = "";
  setAuthStatus("", false);
}
function validCredentials() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
    setAuthStatus("שם המשתמש צריך להכיל 3–20 אותיות באנגלית, מספרים, קו או קו תחתון.", false);
    usernameInput.focus();
    return null;
  }
  if (password.length < 8 || password.length > 72) {
    setAuthStatus("הסיסמה צריכה להכיל לפחות 8 תווים.", false);
    passwordInput.focus();
    return null;
  }
  return { username, password };
}

async function authenticate(register) {
  if (!supabase) {
    setAuthStatus("שירות החשבונות עדיין נטען. נסה שוב בעוד רגע.", false);
    return;
  }
  const credentials = validCredentials();
  if (!credentials) return;
  const { username, password } = credentials;
  const email = username.toLowerCase() + "@accounts.taxicity.invalid";
  rememberInput.checked = !!rememberInput.checked;
  try {
    localStorage.setItem("taxi-remember", rememberInput.checked ? "yes" : "no");
    if (!rememberInput.checked) localStorage.removeItem("metro-last-nickname");
  } catch {}
  const submit = $("#authSubmit");
  submit.disabled = true;
  $("#createAccount").disabled = true;
  setAuthStatus(register ? "בודקים את חשבון Taxi שלך…" : "מתחברים לחשבון Taxi שלך…", false);
  try {
    // Try the shared Taxi login first so an existing game account is reused.
    let result = await supabase.auth.signInWithPassword({ email, password });
    let session = !result.error ? result.data.session : null;
    if (!session) {
      if (!register) {
        if (result.error && ![400, 401].includes(Number(result.error.status))) throw new Error("service");
        throw new Error("credentials");
      }
      if (result.error && ![400, 401].includes(Number(result.error.status))) throw new Error("service");
      const registration = await supabase.functions.invoke("taxi-register", {
        body: { username, password }
      });
      if (registration.error || !registration.data || !registration.data.ok) {
        console.warn("Taxi City account registration failed.", registration.error || registration.data?.error);
        throw new Error("registration");
      }
      result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error || !result.data.session) throw new Error("registration-login");
      session = result.data.session;
    }
    try {
      if (rememberInput.checked) localStorage.setItem("metro-last-nickname", username);
      else localStorage.removeItem("metro-last-nickname");
    } catch {}
    passwordInput.value = "";
    showHub(session);
  } catch (error) {
    console.error("Taxi City sign-in failed.", error);
    if (error.message === "credentials") {
      setAuthStatus("שם המשתמש או הסיסמה אינם נכונים. אם זה החשבון שלך במשחק Taxi, בדוק את הסיסמה המקורית ונסה שוב.", false);
    } else if (error.message === "service") {
      setAuthStatus("לא הצלחנו להתחבר לשירות החשבונות. בדוק את החיבור ונסה שוב בעוד רגע.", false);
    } else if (error.message === "registration-login") {
      setAuthStatus("החשבון נוצר, אבל הכניסה לא הושלמה. נסה להיכנס עם אותם פרטים.", false);
    } else {
      setAuthStatus("לא הצלחנו ליצור חשבון חדש. אם כבר יש לך חשבון Taxi, חזור לכניסה והשתמש בשם המשתמש והסיסמה הקיימים.", false);
    }
  } finally {
    submit.disabled = false;
    $("#createAccount").disabled = false;
  }
}

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  authenticate(createMode);
});
$("#authModeLogin").addEventListener("click", () => setCreateMode(false));
$("#createAccount").addEventListener("click", () => setCreateMode(true));
rememberInput.addEventListener("change", () => {
  try { localStorage.setItem("taxi-remember", rememberInput.checked ? "yes" : "no"); } catch {}
});

function renderRoute(route) {
  const validRoutes = ["profile", "home", "media", "library", "store", "account"];
  const nextRoute = validRoutes.includes(route) ? route : "profile";
  appShell.dataset.route = nextRoute;
  const consoleTopbar = $(".console-topbar");
  if (consoleTopbar) consoleTopbar.hidden = nextRoute === "store" || nextRoute === "profile";
  document.querySelectorAll(".page-view").forEach((page) => {
    page.classList.toggle("is-visible", page.dataset.page === nextRoute);
  });
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.route === nextRoute);
  });
  $("#noResults").hidden = true;
  const sidebar = $("#sidebar");
  if (sidebar) sidebar.classList.remove("is-mobile-open");
  const mobileMenu = $("#mobileMenu");
  if (mobileMenu) mobileMenu.setAttribute("aria-expanded", "false");
  $("#mainContent").scrollTop = 0;
  $("#gameSearch").dispatchEvent(new Event("input"));
  if (location.hash !== "#" + nextRoute) history.replaceState(null, "", "#" + nextRoute);
}

function launchGame(id) {
  if (id === "miami" && !isTaxi2Released()) {
    showTaxi2ReleaseNotice();
    return;
  }
  const game = games[id];
  if (!game || !activeSession) {
    showAuth("התחבר עם החשבון הקיים שלך כדי להיכנס למשחקים.");
    return;
  }
  activeGame = game;
  $("#playerTitle").textContent = game.name;
  $("#playerSubtitle").textContent = game.subtitle;
  gameFrame.title = "משחק: " + game.name;
  playerView.hidden = false;
  document.querySelectorAll(".page-view").forEach((page) => page.classList.remove("is-visible"));
  $("#noResults").hidden = true;
  gameFrame.src = game.url;
  try {
    localStorage.setItem("george-games-last-played", id);
    localStorage.setItem("george-games-last-played-at", String(Date.now()));
  } catch {}
  document.body.classList.add("is-playing");
}

function closeGame() {
  if (!playerView) return;
  playerView.hidden = true;
  if (gameFrame && gameFrame.src !== "about:blank") gameFrame.src = "about:blank";
  activeGame = null;
  document.body.classList.remove("is-playing");
}

$("#backToHub").addEventListener("click", () => {
  closeGame();
  renderRoute("home");
});
$("#playerFullscreen").addEventListener("click", async () => {
  try {
    if (playerView.requestFullscreen) await playerView.requestFullscreen();
    else if (gameFrame.requestFullscreen) await gameFrame.requestFullscreen();
  } catch {}
});
$("#appFullscreen").addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (appShell.requestFullscreen) await appShell.requestFullscreen();
  } catch {}
});
document.addEventListener("fullscreenchange", () => {
  const button = $("#appFullscreen");
  if (!button) return;
  const isFullscreen = document.fullscreenElement === appShell;
  button.setAttribute("aria-pressed", String(isFullscreen));
  button.title = isFullscreen ? "יציאה ממסך מלא" : "פתיחה במסך מלא";
  button.setAttribute("aria-label", button.title);
});
const systemClock = $("#systemClock");
if (systemClock) {
  const updateSystemClock = () => {
    systemClock.textContent = new Intl.DateTimeFormat("he-IL", {
      weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"
    }).format(new Date());
  };
  updateSystemClock();
  window.setInterval(updateSystemClock, 30000);
}
function visibleConsoleControls() {
  return [...document.querySelectorAll("#appShell:not([hidden]) .page-view.is-visible button:not([disabled]), #appShell:not([hidden]) .page-view.is-visible a[href], #appShell:not([hidden]) .page-view.is-visible input:not([disabled])")]
    .filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");
}

function moveConsoleFocus(dx, dy) {
  const controls = visibleConsoleControls();
  if (!controls.length) return;
  const active = document.activeElement;
  if (!controls.includes(active)) {
    const preferred = appShell.dataset.route === "profile"
      ? $("#existingProfileCard")
      : appShell.dataset.route === "home"
        ? document.querySelector(".ps5-game-tile.is-active")
        : controls[0];
    (preferred || controls[0]).focus();
    if (preferred && preferred.matches("[data-focus-game]")) focusGame(preferred.dataset.focusGame);
    return;
  }
  const current = active.getBoundingClientRect();
  const cx = current.left + current.width / 2;
  const cy = current.top + current.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const candidate of controls) {
    if (candidate === active) continue;
    const box = candidate.getBoundingClientRect();
    const vx = box.left + box.width / 2 - cx;
    const vy = box.top + box.height / 2 - cy;
    const forward = vx * dx + vy * dy;
    if (forward <= 4) continue;
    const side = Math.abs(vx * dy - vy * dx);
    const score = forward + side * 1.35;
    if (score < bestScore) { best = candidate; bestScore = score; }
  }
  if (best) {
    best.focus({ preventScroll: false });
    if (best.matches("[data-focus-game]")) focusGame(best.dataset.focusGame);
  }
}

function returnToConsoleHome() {
  if (!playerView.hidden) {
    if (document.fullscreenElement === playerView) document.exitFullscreen().catch(() => {});
    closeGame();
    renderRoute("home");
    return;
  }
  if (!appShell.hidden && appShell.dataset.route !== "home" && appShell.dataset.route !== "profile") {
    renderRoute("home");
  }
}

document.addEventListener("keydown", (event) => {
  const typing = event.target.closest("input, textarea, [contenteditable='true']");
  if (event.key === "Escape") {
    if (!playerView.hidden && document.fullscreenElement !== playerView) {
      closeGame();
      renderRoute("home");
    } else if (playerView.hidden) {
      returnToConsoleHome();
    }
  }
  if (typing || appShell.hidden || !playerView.hidden) return;
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (directions[event.key]) {
    event.preventDefault();
    moveConsoleFocus(...directions[event.key]);
  } else if (event.key === "Enter" && document.activeElement === document.body) {
    moveConsoleFocus(1, 0);
  } else if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    $("#gameSearch").focus();
  }
});

let lastGamepadNavigation = 0;
let previousGamepadButtons = new Set();
function pollConsoleGamepad() {
  if (!appShell.hidden && playerView.hidden && navigator.getGamepads) {
    const gamepad = [...navigator.getGamepads()].find(Boolean);
    if (gamepad) {
      const now = performance.now();
      const axisX = gamepad.axes[0] || 0;
      const axisY = gamepad.axes[1] || 0;
      if (now - lastGamepadNavigation > 210) {
        if (axisX < -0.55 || gamepad.buttons[14]?.pressed) {
          moveConsoleFocus(-1, 0); lastGamepadNavigation = now;
        } else if (axisX > 0.55 || gamepad.buttons[15]?.pressed) {
          moveConsoleFocus(1, 0); lastGamepadNavigation = now;
        } else if (axisY < -0.55 || gamepad.buttons[12]?.pressed) {
          moveConsoleFocus(0, -1); lastGamepadNavigation = now;
        } else if (axisY > 0.55 || gamepad.buttons[13]?.pressed) {
          moveConsoleFocus(0, 1); lastGamepadNavigation = now;
        }
      }
      const pressed = new Set(gamepad.buttons.map((button, index) => button.pressed ? index : -1).filter((index) => index >= 0));
      const justPressed = (index) => pressed.has(index) && !previousGamepadButtons.has(index);
      if (justPressed(0)) {
        let active = document.activeElement;
        if (active === document.body) {
          active = appShell.dataset.route === "profile" ? $("#existingProfileCard") : document.querySelector(".ps5-game-tile.is-active");
          active?.focus();
        }
        if (active && active !== document.body && typeof active.click === "function") active.click();
      }
      if (justPressed(1)) returnToConsoleHome();
      previousGamepadButtons = pressed;
    } else {
      previousGamepadButtons = new Set();
    }
  }
  window.setTimeout(pollConsoleGamepad, 100);
}
window.setTimeout(pollConsoleGamepad, 100);

function focusGame(id) {
  const tile = document.querySelector('[data-focus-game="' + id + '"]');
  const art = $("#focusedGameArt");
  const title = $("#focusedGameTitle");
  const description = $("#focusedGameDescription");
  const label = $("#focusedGameLabel");
  const status = $("#focusedGameStatus");
  const play = $("#focusedGamePlay");
  if (!tile || !art || !title || !play) return;
  const isMiami = id === "miami";
  document.querySelectorAll(".ps5-game-tile").forEach((item) => {
    const selected = item === tile;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  art.src = isMiami ? "/george-games/cover-miami.svg" : "/george-games/cover-city.svg";
  title.textContent = isMiami ? "Taxi City 2 · Miami" : "Taxi City 1";
  description.textContent = isMiami
    ? "המשך את הנסיעה במיאמי עם העולם החדש של Taxi City."
    : "חזור למטרודרייב והמשך לשחק עם החשבון וההתקדמות שלך.";
  label.textContent = isMiami ? "TAXI CITY · MIAMI" : "TAXI CITY · METRODRIVE";
  status.innerHTML = isMiami
    ? "<i></i> יוצא ב־1 בינואר 2027 · החשבון שלך ימשיך איתך"
    : "<i></i> זמין עכשיו · החשבון שלך נשמר";
  play.dataset.launch = id;
  play.innerHTML = isMiami ? "<span aria-hidden=\"true\">▶</span> לפרטי המשחק" : "<span aria-hidden=\"true\">▶</span> שחק עכשיו";
}
document.addEventListener("click", (event) => {
  const focus = event.target.closest("[data-focus-game]");
  if (focus) {
    focusGame(focus.dataset.focusGame);
    return;
  }
  const launch = event.target.closest("[data-launch]");
  if (launch) {
    launchGame(launch.dataset.launch);
    return;
  }
  const route = event.target.closest("[data-route]");
  if (route) {
    event.preventDefault();
    if (appShell.dataset.route === "profile" && route.dataset.route === "home" && appShell.requestFullscreen && !document.fullscreenElement) {
      appShell.requestFullscreen().catch(() => {});
    }
    closeGame();
    renderRoute(route.dataset.route);
  }
});

$("#accountChip").addEventListener("click", () => {
  closeGame();
  renderRoute("account");
});
$("#settingsButton").addEventListener("click", () => {
  closeGame();
  renderRoute("account");
});
$("#signOutButton").addEventListener("click", async () => {
  if (!supabase) return;
  closeGame();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) setAuthStatus("לא הצלחנו לצאת מהחשבון. נסה שוב.", false);
});
function activeStoreFilterMatches(card, filter) {
  if (!card.closest("#storePage")) return true;
  if (filter === "deals" || filter === "addons") return false;
  if (filter === "available") return card.dataset.storeGame === "city";
  if (filter === "coming") return card.dataset.storeGame === "miami" && !card.classList.contains("ps4-feature-card");
  return true;
}
function setStoreFilter(filter) {
  const page = $("#storePage");
  if (!page) return;
  const valid = ["featured", "trending", "popular", "deals", "for-you", "games", "free", "available", "coming", "addons"];
  page.dataset.storeFilter = valid.includes(filter) ? filter : "featured";
  const titles = {
    featured: ["חדש", "חדש בחנות"],
    trending: ["במגמה", "משחקים שעולים עכשיו"],
    popular: ["פופולריים", "המשחקים הפופולריים"],
    deals: ["מבצעים", "מבצעים בחנות"],
    "for-you": ["בשבילך", "נבחר עבורך"],
    games: ["משחקים", "כל המשחקים"],
    free: ["משחקים חינמיים", "משחקים שאפשר להוריד בחינם"],
    available: ["זמין עכשיו", "אפשר לשחק ולהתקין"],
    coming: ["בקרוב", "המשחק הבא"],
    addons: ["תוספות", "תוספות למשחקים"]
  };
  const empty = {
    deals: ["אין מבצעים כרגע", "כרגע אין מבצעים פעילים בחנות."],
    addons: ["אין תוספות כרגע", "עדיין לא נוספו תוספות למשחקים."]
  };
  const selected = titles[page.dataset.storeFilter];
  $("#ps4StorePageTitle").textContent = selected[0];
  const breadcrumb = $("#ps4StoreBreadcrumb");
  if (breadcrumb) breadcrumb.textContent = selected[0];
  $("#ps4StoreListingTitle").textContent = selected[1];
  const isEmptySection = Object.hasOwn(empty, page.dataset.storeFilter);
  $("#ps4StoreListing").hidden = isEmptySection;
  $("#ps4StoreEmptyState").hidden = !isEmptySection;
  if (isEmptySection) {
    $("#ps4StoreEmptyTitle").textContent = empty[page.dataset.storeFilter][0];
    $("#ps4StoreEmptyCopy").textContent = empty[page.dataset.storeFilter][1];
  }
  document.querySelectorAll(".ps4-side-link[data-store-filter], .ps4-store-tab[data-store-filter]").forEach((button) => {
    const active = button.dataset.storeFilter === page.dataset.storeFilter;
    button.classList.toggle("is-selected", active);
    button.setAttribute("aria-pressed", String(active));
    if (button.getAttribute("role") === "tab") button.setAttribute("aria-selected", String(active));
  });
  const feature = $("#ps4StoreFeature");
  const featureAllowed = ["featured", "available", "for-you"].includes(page.dataset.storeFilter);
  if (feature) feature.hidden = !featureAllowed;
  if (page.dataset.storeFilter === "trending") setStoreSort(true);
  else if (page.dataset.storeFilter === "popular" || page.dataset.storeFilter === "featured" || page.dataset.storeFilter === "for-you") setStoreSort(false);
  $("#gameSearch").dispatchEvent(new Event("input"));
}
$("#storeSearchInput")?.addEventListener("input", () => {
  $("#gameSearch").value = $("#storeSearchInput").value;
  $("#gameSearch").dispatchEvent(new Event("input"));
});
$("#gameSearch").addEventListener("input", () => {
  const storeInput = $("#storeSearchInput");
  if (storeInput && document.activeElement !== storeInput) storeInput.value = $("#gameSearch").value;
  const query = $("#gameSearch").value.trim().toLowerCase();
  const filter = $("#storePage").dataset.storeFilter || "featured";
  const cards = [...document.querySelectorAll("[data-game-card], .ps5-game-tile")];
  let found = false;
  cards.forEach((card) => {
    const match = !query || ((card.dataset.search || "") + " " + card.textContent).toLowerCase().includes(query);
    const filterMatch = activeStoreFilterMatches(card, filter);
    card.hidden = !match || !filterMatch;
    if (!card.hidden && card.closest(".page-view.is-visible")) found = true;
  });
  const feature = $("#ps4StoreFeature");
  if (feature && query) {
    const featureMatches = ((feature.dataset.search || "") + " " + feature.textContent).toLowerCase().includes(query);
    const featureAllowed = ["featured", "available", "for-you"].includes(filter);
    feature.hidden = !featureMatches || !featureAllowed;
    if (!feature.hidden && feature.closest(".page-view.is-visible")) found = true;
  }
  if (appShell.dataset.route === "store") {
    const count = [...document.querySelectorAll("#storePage .ps4-game-card")].filter((card) => !card.hidden).length;
    $("#ps4StoreResultCount").textContent = count === 1 ? "1 משחק" : count + " משחקים";
  }
  $("#noResults").hidden = !query || found;
});
let storeNewestFirst = false;
function setStoreSort(newestFirst) {
  const grid = $("#ps4GameGrid");
  if (!grid) return;
  storeNewestFirst = !!newestFirst;
  const cards = [...grid.querySelectorAll(".ps4-game-card")];
  cards.sort((a, b) => {
    const order = { city: 0, miami: 1 };
    return storeNewestFirst
      ? order[b.dataset.storeGame] - order[a.dataset.storeGame]
      : order[a.dataset.storeGame] - order[b.dataset.storeGame];
  }).forEach((card) => grid.append(card));
  $("#ps4StoreSortLabel").textContent = storeNewestFirst ? "חדשים תחילה" : "מומלצים";
}
function toggleStoreSort() { setStoreSort(!storeNewestFirst); }
document.addEventListener("click", (event) => {
  const filter = event.target.closest(".ps4-side-link[data-store-filter], .ps4-store-tab[data-store-filter]");
  if (filter) {
    event.preventDefault();
    setStoreFilter(filter.dataset.storeFilter);
    return;
  }
  if (event.target.closest("[data-store-cart]")) {
    event.preventDefault();
    $("#ps4CartDialog").hidden = false;
    return;
  }
  if (event.target.closest("[data-store-cart-close]") || event.target.id === "ps4CartDialog") {
    $("#ps4CartDialog").hidden = true;
    return;
  }
  if (event.target.closest("[data-store-sort]")) {
    event.preventDefault();
    toggleStoreSort();
    return;
  }
});
window.addEventListener("message", (event) => {
  if (!activeGame || activeGame.id !== "miami" || event.origin !== MIAMI_ORIGIN || event.source !== gameFrame.contentWindow) return;
  if (!event.data || event.data.type !== "george-games:auth-request" || !activeSession) return;
  const session = {
    access_token: activeSession.access_token,
    refresh_token: activeSession.refresh_token
  };
  event.source.postMessage({ type: "george-games:auth-session", session }, MIAMI_ORIGIN);
});
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $("#installApp").hidden = false;
});
$("#installApp").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice.catch(() => null);
  deferredInstallPrompt = null;
  $("#installApp").hidden = true;
});

updateGameInstallActions();
setInterval(updateGameInstallActions, 1000);
initializeAuth();

