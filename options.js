import { FILTER_MODES, getFilterMode } from "./filter-settings.js";

const form = document.querySelector("#settings");
const apiKey = document.querySelector("#api-key");
const testButton = document.querySelector("#test-connection");
const testButtonLabel = document.querySelector("#test-connection-label");
const connectionCheck = document.querySelector("#connection-check");
const connectionFeedback = document.querySelector("#connection-feedback");
const filterStrength = document.querySelector("#filter-strength");
const filterLabels = document.querySelectorAll(".filter-levels span");
const filterHelp = document.querySelector("#filter-help");
const save = form.querySelector('button[type="submit"]');
const feedback = document.querySelector("#feedback");
let testing = false;

const filterDescriptions = [
  "高分评论和回复可展开，疑似评论只加标签。",
  "整串隐藏高分评论和回复，疑似评论只加标签。",
  "整串隐藏高分和疑似评论及其回复。"
];

const connectionErrors = {
  "missing-key": "请先填写 TypeSafe API Key。",
  auth: "API Key 无效或没有调用权限。",
  limited: "TypeSafe 暂时限流，请稍后重试。",
  timeout: "连接测试超时，请重试。",
  response: "Jev 返回了无法读取的响应。",
  unavailable: "暂时无法连接 TypeSafe，请重试。"
};

function updateFilterHelp() {
  const level = filterStrength.valueAsNumber;
  filterStrength.setAttribute("aria-valuetext", filterLabels[level].textContent);
  filterHelp.textContent = filterDescriptions[level];
}

function setFeedback(target, message, error = false) {
  target.toggleAttribute("data-error", error);
  target.textContent = message;
}

function setConnectionFeedback(message, state) {
  const success = state === "success";
  connectionCheck.hidden = !success;
  connectionFeedback.classList.toggle("visually-hidden", success);
  setFeedback(connectionFeedback, message, state === "error");
}

function updateTestButton() {
  testButton.disabled = apiKey.disabled || testing || !apiKey.value.trim();
  testButton.setAttribute("aria-busy", String(testing));
  testButtonLabel.textContent = testing ? "测试中…" : "测试连接";
}

async function loadSettings() {
  try {
    await chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
    const { settings = {} } = await chrome.storage.local.get("settings");
    apiKey.value = typeof settings.apiKey === "string" ? settings.apiKey.trim() : "";
    filterStrength.valueAsNumber = FILTER_MODES.indexOf(getFilterMode(settings));
    updateFilterHelp();
    apiKey.disabled = filterStrength.disabled = save.disabled = false;
    updateTestButton();
  } catch {
    setFeedback(feedback, "无法读取扩展设置。请刷新页面重试。", true);
  }
}

filterStrength.addEventListener("input", updateFilterHelp);

apiKey.addEventListener("input", () => {
  apiKey.removeAttribute("aria-invalid");
  setConnectionFeedback("");
  updateTestButton();
});

form.addEventListener("input", () => setFeedback(feedback, ""));

testButton.addEventListener("click", async () => {
  const key = apiKey.value.trim();
  testing = true;
  updateTestButton();
  apiKey.removeAttribute("aria-invalid");
  setConnectionFeedback("");
  let error;
  try {
    const result = await chrome.runtime.sendMessage({ type: "test-connection", apiKey: key });
    error = result?.error === null ? null : result?.error ?? "unavailable";
  } catch {
    error = "unavailable";
  } finally {
    testing = false;
    updateTestButton();
  }
  if (key !== apiKey.value.trim()) return;
  if (error === "auth") apiKey.setAttribute("aria-invalid", "true");
  if (error) {
    setConnectionFeedback(connectionErrors[error] ?? connectionErrors.unavailable, "error");
  } else {
    setConnectionFeedback("连接成功", "success");
  }
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const settings = {
    apiKey: apiKey.value.trim(),
    filterMode: FILTER_MODES[filterStrength.valueAsNumber]
  };
  save.disabled = true;
  try {
    await chrome.storage.local.set({ settings });
    setFeedback(feedback, settings.apiKey ? "已保存，自动分析已开启。" : "已保存，自动分析已关闭。");
  } catch {
    setFeedback(feedback, "保存失败，请重试。", true);
  } finally {
    save.disabled = false;
  }
});

void loadSettings();
