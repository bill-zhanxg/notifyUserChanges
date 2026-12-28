/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const WEB_SERVER_PAGE = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>Notify User History</title>
<style>
:root{font:15px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#f2f3f5;background:#1e1f22;color-scheme:dark;--muted:#aeb2b9;--panel:#2b2d31;--line:#3f4147;--accent:#5865f2}
*{box-sizing:border-box}body{margin:0}header{position:sticky;top:0;z-index:2;background:#1e1f22ed;backdrop-filter:blur(14px);border-bottom:1px solid var(--line);padding:20px max(20px,calc((100vw - 1200px)/2))}
main{max-width:1200px;margin:auto;padding:24px 20px 50px}.title{margin:0;font-size:clamp(24px,4vw,36px);line-height:1.15}.subtitle{margin:8px 0 0;color:var(--muted)}.controls{display:grid;grid-template-columns:minmax(180px,1fr) repeat(3,minmax(130px,170px));gap:10px;margin-top:18px}
input,select,button{font:inherit;color:inherit;background:#111214;border:1px solid var(--line);border-radius:8px;padding:10px 12px;min-width:0}input:focus,select:focus,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}.resultbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:18px 0;color:var(--muted)}.pages{display:flex;align-items:center;gap:10px}.pages button{padding:5px 12px;cursor:pointer}.pages button:disabled{opacity:.45;cursor:default}
.event{position:relative;display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;padding:17px;margin:0 0 12px;background:var(--panel);border:1px solid var(--line);border-radius:13px;overflow:hidden}.event:before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--tone,#3b7ee2)}.avatar{width:52px;height:52px;border-radius:50%;object-fit:cover;background:#3f4147}.body{min-width:0;display:flex;flex-direction:column;gap:8px}.top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.name{font-size:16px;font-weight:700}.tag{display:inline-flex;align-items:center;justify-content:center;padding:4px 10px;border:1px solid transparent;border-radius:999px;background:#3b3d44;color:#ddd;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.kind-status{background:rgb(88 101 242 / 16%);color:#7b89ff;border-color:rgb(88 101 242 / 28%)}.kind-game{background:rgb(250 166 26 / 16%);color:#f7ba54;border-color:rgb(250 166 26 / 28%)}.kind-voice-join{background:rgb(67 181 129 / 16%);color:#5dd699;border-color:rgb(67 181 129 / 28%)}.kind-voice-leave{background:rgb(240 71 71 / 16%);color:#f36d6d;border-color:rgb(240 71 71 / 28%)}.tag.watch{background:#493c70;color:#d9ccff;border-color:rgb(145 115 220 / 28%)}.copy-raw{margin-left:auto;padding:2px;background:transparent;border:0;color:var(--muted);cursor:pointer;line-height:0}.copy-raw:hover{color:#f2f3f5}.copy-raw svg{width:24px;height:24px}.time{display:flex;flex-direction:column;align-items:flex-end;text-align:right;color:#f2f3f5;font-weight:700;font-size:16px;cursor:help}.time-secondary{color:var(--muted);font-size:12px;font-weight:600;line-height:1.2}.description{color:#dcddde;overflow-wrap:anywhere}.status-description{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14px;line-height:1.35}.status-value{font-weight:700;text-transform:capitalize}.status-online{color:#5dd699}.status-idle{color:#f7ba54}.status-dnd{color:#f36d6d}.status-offline{color:#949ba4}.status-unknown{color:#dcddde}.subtext{color:var(--muted);font-size:13px;overflow-wrap:anywhere}.voice-summary{display:flex;gap:6px;align-items:center;color:var(--muted);line-height:1.4}.context-bold{color:#fff;font-weight:700}.context{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--muted)}.context-label{color:#dcddde}.context-separator{color:var(--muted)}.platforms{display:flex;flex-wrap:wrap;gap:8px}.platform{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--platform-color,#747f8d);border-radius:999px;background:#1e1f22;font-size:12px;text-transform:capitalize}.platform-icon{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;flex:0 0 auto;line-height:0}.platform-icon svg{display:block;width:20px;height:20px}.platform-status{color:var(--muted);text-transform:none}.activity{display:flex;justify-content:space-between;align-items:center;gap:12px}.activity-info{min-width:0;display:flex;flex-direction:column;gap:8px}.activity-heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.activity-name{font-size:16px;font-weight:700;color:#fff}.activity-status{display:inline-flex;align-items:center;padding:4px 8px;border:1px solid transparent;border-radius:6px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.activity-active{background:rgb(45 185 120 / 20%);color:#2db978;border-color:rgb(45 185 120 / 30%)}.activity-stopped{background:rgb(244 110 110 / 20%);color:#f46e6e;border-color:rgb(244 110 110 / 30%)}.activity-details{display:flex;flex-direction:column;gap:4px}.activity-detail{color:var(--muted);font-size:13px;line-height:1.3;overflow-wrap:anywhere}.activity img{width:80px;height:80px;flex:0 0 auto;object-fit:cover;border:1px solid var(--line);border-radius:14px;background:#111214}.empty,.error{padding:36px 16px;text-align:center;color:var(--muted);background:var(--panel);border:1px solid var(--line);border-radius:12px}.error{color:#ff8585}.hidden{display:none!important}
@media(max-width:760px){header{position:static;padding:18px 16px}.controls{grid-template-columns:1fr 1fr}.controls input{grid-column:1/-1}main{padding:18px 14px 36px}.resultbar{align-items:flex-start;flex-direction:column}.time{width:100%;align-items:flex-start;text-align:left}.event{grid-template-columns:42px minmax(0,1fr);gap:11px;padding:14px}.avatar{width:42px;height:42px}.activity img{width:56px;height:56px}}
@media(max-width:420px){.controls{grid-template-columns:1fr}.controls input{grid-column:auto}.activity{display:block}.activity img{margin-top:10px}.subtitle{font-size:13px}}
.history-tooltip{position:fixed;z-index:10;visibility:hidden;opacity:0;pointer-events:none;width:max-content;max-width:min(360px,calc(100vw - 24px));padding:8px 10px;border:1px solid #0b0c0e;border-radius:5px;background:#111214;color:#f2f3f5;box-shadow:0 8px 24px rgb(0 0 0 / 35%);font-size:14px;font-weight:600;line-height:1.35;white-space:normal;overflow-wrap:anywhere;transition:opacity .12s ease,visibility .12s ease}.history-tooltip.visible{visibility:visible;opacity:1}.history-tooltip:after{content:"";position:absolute;left:var(--arrow-left,50%);transform:translateX(-50%);border:6px solid transparent}.history-tooltip[data-placement="top"]:after{top:100%;border-top-color:#111214}.history-tooltip[data-placement="bottom"]:after{bottom:100%;border-bottom-color:#111214}
.event{overflow:visible}.event:before{border-radius:13px 0 0 13px}.voice-members{position:relative;display:flex;align-items:center;gap:8px;width:max-content;color:var(--muted);font-size:12px;cursor:pointer}.voice-members:hover,.voice-members:focus-within{z-index:4}.voice-avatar-stack{display:inline-flex;align-items:center;padding-left:6px}.voice-avatar{width:28px;height:28px;margin-left:-6px;border:2px solid var(--panel);border-radius:50%;object-fit:cover;background:#3f4147}.voice-avatar-empty,.voice-count,.voice-member-avatar{display:inline-flex;align-items:center;justify-content:center;color:#f2f3f5;font-size:11px;font-weight:700}.voice-avatar-empty,.voice-count,.voice-member-avatar{background:#3f4147}.voice-count{background:#1e1f22}.voice-member-popover{position:absolute;top:calc(100% + 8px);left:0;z-index:5;display:none;flex-direction:column;gap:8px;min-width:230px;max-width:min(360px,calc(100vw - 36px));max-height:320px;overflow:auto;padding:12px;border:1px solid var(--line);border-radius:8px;background:#111214;color:#f2f3f5;box-shadow:0 8px 24px rgb(0 0 0 / 35%)}.voice-members:hover .voice-member-popover,.voice-members:focus-within .voice-member-popover{display:flex}.voice-member{display:flex;align-items:center;gap:8px;min-width:0}.voice-member img,.voice-member-avatar{width:28px;height:28px;flex:0 0 auto;border-radius:50%;object-fit:cover}.voice-member-copy{display:flex;flex-direction:column;min-width:0}.voice-member-copy strong,.voice-member-copy span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.voice-member-copy span{color:var(--muted);font-size:12px}
</style>
</head>
<body>
<header><div class="header-inner">
<h1 class="title">Notify User History</h1>
<p class="subtitle">Locally recorded status, activity, and voice changes.</p>
<div class="controls">
<input id="search" type="search" placeholder="Search users, statuses, games, servers..." aria-label="Search history">
<select id="audience" aria-label="User list"><option value="normal">Normal</option><option value="all">All users</option><option value="watchlist">Watchlist</option></select>
<select id="kind" aria-label="Event type"><option value="all">All events</option><option value="status">Status changes</option><option value="game">Activity changes</option><option value="voice-change">Voice changes</option></select>
<select id="sort" aria-label="Sort order"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
</div></div></header>
<main><div class="resultbar"><span id="summary" aria-live="polite">Loading history...</span><div class="pages"><button id="previous" type="button" aria-label="Previous page">‹</button><span id="page"></span><button id="next" type="button" aria-label="Next page">›</button></div></div><section id="events" aria-live="polite"></section></main>
<script>
(() => {
const $ = id => document.getElementById(id);
const events = $("events"), summary = $("summary"), pageLabel = $("page");
const search = $("search"), audience = $("audience"), kind = $("kind"), sort = $("sort");
let perPage = 100;
const applicationIconCache = new Map();
const timestampTooltip = node("div", "history-tooltip");
timestampTooltip.id = "history-timestamp-tooltip";
timestampTooltip.setAttribute("role", "tooltip");
document.body.append(timestampTooltip);
let history = [], page = 0, secondaryTimezoneOffset = null;
const labels = { status:"Status", game:"Activity", "voice-join":"Voice join", "voice-leave":"Voice leave" };
const tone = { status:"#3b7ee2", game:"#2bc97f", "voice-join":"#e9e513", "voice-leave":"#e9e513" };
function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined && text !== null) item.textContent = text;
  return item;
}
function hideTimestampTooltip() {
  timestampTooltip.classList.remove("visible");
}
function showTimestampTooltip(target, text) {
  timestampTooltip.textContent = text;
  timestampTooltip.classList.add("visible");
  const targetRect = target.getBoundingClientRect();
  const tooltipRect = timestampTooltip.getBoundingClientRect();
  const left = Math.max(8, Math.min(
    targetRect.left + targetRect.width / 2 - tooltipRect.width / 2,
    window.innerWidth - tooltipRect.width - 8
  ));
  const above = targetRect.top - tooltipRect.height - 10 >= 8;
  const top = above ? targetRect.top - tooltipRect.height - 10 : targetRect.bottom + 10;
  const arrowLeft = Math.max(12, Math.min(targetRect.left + targetRect.width / 2 - left, tooltipRect.width - 12));
  timestampTooltip.dataset.placement = above ? "top" : "bottom";
  timestampTooltip.style.setProperty("--arrow-left", arrowLeft + "px");
  timestampTooltip.style.left = left + "px";
  timestampTooltip.style.top = top + "px";
}
window.addEventListener("scroll", hideTimestampTooltip, true);
function safeImage(url, alt, className) {
  if (typeof url !== "string") return null;
  let parsed;
  try { parsed = new URL(url); } catch { return null; }
  if (parsed.protocol !== "https:" || !["cdn.discordapp.com","media.discordapp.net"].includes(parsed.hostname)) return null;
  const image = node("img", className); image.src = parsed.href; image.alt = alt || ""; image.loading = "lazy";
  image.referrerPolicy = "no-referrer"; image.onerror = () => image.remove(); return image;
}
function getApplicationIconUrl(applicationId) {
  if (typeof applicationId !== "string" || !/^\d{1,20}$/.test(applicationId)) return Promise.resolve(null);
  const cached = applicationIconCache.get(applicationId);
  if (cached) {
    applicationIconCache.delete(applicationId);
    applicationIconCache.set(applicationId, cached);
    return cached;
  }
  const request = fetch("/api/app-icons/" + encodeURIComponent(applicationId), {cache:"no-store"})
    .then(async response => {
      if (!response.ok) return null;
      const body = await response.json();
      if (typeof body.url !== "string") return null;
      let iconUrl;
      try { iconUrl = new URL(body.url); } catch { return null; }
      return iconUrl.protocol === "https:" && iconUrl.hostname === "cdn.discordapp.com" ? iconUrl.href : null;
    })
    .catch(error => {
      console.error("Could not load application icon", error);
      return null;
    });
  applicationIconCache.set(applicationId, request);
  while (applicationIconCache.size > 100) {
    const oldestApplicationId = applicationIconCache.keys().next().value;
    if (!oldestApplicationId) break;
    applicationIconCache.delete(oldestApplicationId);
  }
  return request;
}
function safeDate(value) {
  if (value === null || value === undefined) return null;
  const timestamp = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(timestamp)) return null;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? null : date;
}
function formatClock(date) {
  return date.toLocaleTimeString("en-US", {hour:"numeric",minute:"2-digit",hour12:true});
}
function formatHistoryTimestamp(value) {
  const date = safeDate(value);
  if (!date) return "Unknown time";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const difference = Math.floor((today - day) / 86400000);
  const clock = formatClock(date);
  if (difference === 0) return clock;
  if (difference === 1) return "Yesterday at " + clock;
  if (difference > 1 && difference < 7) return date.toLocaleDateString([], {weekday:"short"}) + " at " + clock;
  if (date.getFullYear() === now.getFullYear())
    return date.toLocaleDateString([], {day:"numeric",month:"short"}) + " at " + clock;
  return date.toLocaleDateString([], {day:"numeric",month:"short",year:"numeric"}) + " at " + clock;
}
function formatHistoryTimestampInOffset(value, offset) {
  const date = safeDate(value);
  if (!date) return "Unknown time";
  const now = new Date();
  const shiftedDate = new Date(date.getTime() + offset * 60000);
  const shiftedNow = new Date(now.getTime() + offset * 60000);
  const dateStart = Date.UTC(shiftedDate.getUTCFullYear(), shiftedDate.getUTCMonth(), shiftedDate.getUTCDate());
  const nowStart = Date.UTC(shiftedNow.getUTCFullYear(), shiftedNow.getUTCMonth(), shiftedNow.getUTCDate());
  const difference = Math.floor((nowStart - dateStart) / 86400000);
  const clock = shiftedDate.toLocaleTimeString("en-US", {hour:"numeric",minute:"2-digit",hour12:true,timeZone:"UTC"});
  if (difference === 0) return clock;
  if (difference === 1) return "Yesterday at " + clock;
  if (difference > 1 && difference < 7)
    return shiftedDate.toLocaleDateString([], {weekday:"short",timeZone:"UTC"}) + " at " + clock;
  if (shiftedDate.getUTCFullYear() === shiftedNow.getUTCFullYear())
    return shiftedDate.toLocaleDateString([], {day:"numeric",month:"short",timeZone:"UTC"}) + " at " + clock;
  return shiftedDate.toLocaleDateString([], {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}) + " at " + clock;
}
function formatUtcOffset(offset) {
  const sign = offset < 0 ? "-" : "+";
  const absoluteOffset = Math.abs(offset);
  const hours = Math.floor(absoluteOffset / 60);
  const minutes = absoluteOffset % 60;
  return "UTC" + sign + hours + (minutes ? ":" + String(minutes).padStart(2, "0") : "");
}
function formatHistoryTimestampTooltip(value) {
  const date = safeDate(value);
  if (!date) return "Unknown time";
  return date.toLocaleString([], {
    weekday:"long",year:"numeric",month:"long",day:"numeric",
    hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true
  });
}
function statusColor(status) {
  switch (String(status || "").toLowerCase()) {
    case "online": return "#43b581";
    case "idle": return "#faa61a";
    case "dnd": return "#f04747";
    default: return "#747f8d";
  }
}
function statusClass(status) {
  switch (String(status || "").toLowerCase()) {
    case "online": return "status-online";
    case "idle": return "status-idle";
    case "dnd": return "status-dnd";
    case "invisible":
    case "offline": return "status-offline";
    default: return "status-unknown";
  }
}
const platformIcons = {
  desktop: {path:"M4 2.5c-1.103 0-2 .897-2 2v11c0 1.104.897 2 2 2h7v2H7v2h10v-2h-4v-2h7c1.103 0 2-.896 2-2v-11c0-1.103-.897-2-2-2H4Zm16 2v9H4v-9h16Z"},
  web: {path:"M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z"},
  mobile: {path:"M 187 0 L 813 0 C 916.277 0 1000 83.723 1000 187 L 1000 1313 C 1000 1416.277 916.277 1500 813 1500 L 187 1500 C 83.723 1500 0 1416.277 0 1313 L 0 187 C 0 83.723 83.723 0 187 0 Z M 125 1000 L 875 1000 L 875 250 L 125 250 Z M 500 1125 C 430.964 1125 375 1180.964 375 1250 C 375 1319.036 430.964 1375 500 1375 C 569.036 1375 625 1319.036 625 1250 C 625 1180.964 569.036 1125 500 1125 Z",viewBox:"0 0 1000 1500",width:17,height:17},
  embedded: {path:"M3.06 20.4q-1.53 0-2.37-1.065T.06 16.74l1.26-9q.27-1.8 1.605-2.97T6.06 3.6h11.88q1.8 0 3.135 1.17t1.605 2.97l1.26 9q.21 1.53-.63 2.595T20.94 20.4q-.63 0-1.17-.225T18.78 19.5l-2.7-2.7H7.92l-2.7 2.7q-.45.45-.99.675t-1.17.225Zm14.94-7.2q.51 0 .855-.345T19.2 12q0-.51-.345-.855T18 10.8q-.51 0-.855.345T16.8 12q0 .51.345 .855T18 13.2Zm-2.4-3.6q.51 0 .855-.345T16.8 8.4q0-.51-.345-.855T15.6 7.2q-.51 0-.855.345T14.4 8.4q0 .51.345 .855T15.6 9.6ZM6.9 13.2h1.8v-2.1h2.1v-1.8h-2.1v-2.1h-1.8v2.1h-2.1v1.8h2.1v2.1Z"},
  vr: {path:"M8.46 8.64a1 1 0 0 1 1 1c0 .44-.3.8-.72.92l-.11.07c-.08.06-.2.19-.2.41a.99.99 0 0 1-.98.86h-.06a1 1 0 0 1-.94-1.05l.02-.32c.05-1.06.92-1.9 1.99-1.9ZM15.55 5a5.5 5.5 0 0 1 5.15 3.67h.3a2 2 0 0 1 2 2v3.18a2 2 0 0 1-2 1.99h-.2A4.54 4.54 0 0 1 16.55 19a4.45 4.45 0 0 1-3.6-1.83 1.2 1.2 0 0 0-1.9 0 4.44 4.44 0 0 1-3.9 1.82 4.54 4.54 0 0 1-3.94-3.15H3a2 2 0 0 1-2-2v-3.18c0-1.1.9-1.99 2-1.99h.3A5.5 5.5 0 0 1 8.46 5h7.09Zm-7.1 2C6.6 7 5.06 8.5 4.97 10.41l-.02.66v3.18c0 1.43 1.05 2.66 2.34 2.74.85.06 1.63-.32 2.14-1.01a3.2 3.2 0 0 1 2.57-1.3c1 0 1.97.48 2.57 1.3.5.69 1.3 1.08 2.14 1.01 1.3-.08 2.34-1.31 2.34-2.74l-.02-3.84a3.54 3.54 0 0 0-3.49-3.43H8.45Z",viewBox:"0 4 24 16",width:20,height:20}
};
const platformLabels = {embedded:"Embedded (Console or Game)",vr:"VR"};
function platformBadge(platform, status) {
  const label = platformLabels[platform] || String(platform).charAt(0).toUpperCase() + String(platform).slice(1);
  const badge = node("span", "platform");
  badge.title = label;
  badge.style.setProperty("--platform-color", statusColor(status));
  const icon = node("span", "platform-icon");
  const definition = platformIcons[platform] || platformIcons.desktop;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", definition.viewBox || "0 0 24 24");
  svg.setAttribute("width", definition.width || 20);
  svg.setAttribute("height", definition.height || 20);
  svg.setAttribute("fill", statusColor(status));
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", definition.path);
  svg.append(path);
  icon.append(svg);
  badge.append(icon, node("span", "platform-status", status));
  return badge;
}
async function copyRaw(entry, button) {
  const text = JSON.stringify(entry, null, 2);
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const field = node("textarea", "");
      field.value = text;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.append(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      if (!copied) throw new Error("Clipboard access was denied");
    }
    button.title = "Copied";
    button.setAttribute("aria-label", "Copied raw history");
  } catch (error) {
    button.title = "Copy failed: " + String(error);
    button.setAttribute("aria-label", button.title);
  }
  setTimeout(() => {
    button.title = "Copy Raw";
    button.setAttribute("aria-label", "Copy raw history");
  }, 1600);
}
function appendText(parent, tag, className, text) {
  const item = node(tag, className, text);
  if (text) parent.append(item);
  return item;
}
function formatVoiceDuration(member, timestamp) {
  if (typeof member.connectedAt !== "number" || !Number.isFinite(member.connectedAt))
    return "Duration unavailable";
  let seconds = Math.floor(Math.max(0, timestamp - member.connectedAt) / 1000);
  const days = Math.floor(seconds / 86400);
  seconds %= 86400;
  const hours = Math.floor(seconds / 3600);
  seconds %= 3600;
  const minutes = Math.floor(seconds / 60);
  seconds %= 60;
  if (days) return days + "d " + hours + "h";
  if (hours) return hours + "h " + minutes + "m";
  if (minutes) return minutes + "m " + seconds + "s";
  return seconds + "s";
}
function voiceMembers(members, timestamp) {
  if (!Array.isArray(members)) return null;
  if (!members.length) return node("span", "voice-summary", "No members in channel");
  const stack = node("div", "voice-avatar-stack");
  for (const member of members.slice(0, 5)) {
    const avatar = safeImage(member.avatarUrl, "", "voice-avatar");
    stack.append(avatar || node("span", "voice-avatar voice-avatar-empty", (member.displayName || "?").slice(0, 1)));
  }
  if (members.length > 5)
    stack.append(node("span", "voice-avatar voice-count", "+" + (members.length - 5)));
  const trigger = node("div", "voice-members");
  trigger.tabIndex = 0;
  trigger.setAttribute("role", "button");
  trigger.setAttribute("aria-label", members.length + " members in voice channel");
  trigger.append(stack, node("span", "", members.length + " in voice"));
  const popover = node("div", "voice-member-popover");
  popover.setAttribute("role", "tooltip");
  popover.append(node("strong", "", members.length + " in voice"));
  for (const member of members) {
    const row = node("div", "voice-member");
    const avatar = safeImage(member.avatarUrl, "", "");
    row.append(avatar || node("span", "voice-member-avatar", (member.displayName || "?").slice(0, 1)));
    const copy = node("div", "voice-member-copy");
    copy.append(node("strong", "", member.displayName || member.username || member.userId || "Unknown user"));
    const flags = [
      member.mute && "Server muted",
      member.selfMute && "Self-muted",
      member.deaf && "Server deafened",
      member.selfDeaf && "Self-deafened",
      member.selfVideo && "Camera on",
      member.selfStream && "Streaming",
      member.stream && "Sharing stream",
      member.suppress && "Suppressed",
      member.requestToSpeakTimestamp && "Requesting to speak"
    ].filter(Boolean);
    copy.append(node("span", "", formatVoiceDuration(member, timestamp) + (flags.length ? " · " + flags.join(", ") : "")));
    row.append(copy);
    popover.append(row);
  }
  trigger.append(popover);
  return trigger;
}
function card(entry) {
  const article = node("article", "event");
  article.style.setProperty("--tone", tone[entry.kind] || "#5865f2");
  const avatar = safeImage(entry.avatarUrl, "", "avatar");
  article.append(avatar || node("div", "avatar"));
  const body = node("div", "body"), top = node("div", "top");
  top.append(node("strong", "name", entry.displayName || entry.username || "Unknown user"));
  top.append(node("span", "tag kind-" + entry.kind, labels[entry.kind] || entry.kind || "Event"));
  if (entry.watchOnly) top.append(node("span", "tag watch", "Watchlist"));
  const copy = node("button", "copy-raw");
  copy.type = "button";
  copy.title = "Copy Raw";
  copy.setAttribute("aria-label", "Copy raw history");
  const copyIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  copyIcon.setAttribute("viewBox", "0 0 24 24");
  copyIcon.setAttribute("fill", "none");
  copyIcon.setAttribute("stroke", "currentColor");
  copyIcon.setAttribute("stroke-width", "2");
  copyIcon.setAttribute("stroke-linecap", "round");
  copyIcon.setAttribute("stroke-linejoin", "round");
  const copyRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  copyRect.setAttribute("width", "14");
  copyRect.setAttribute("height", "14");
  copyRect.setAttribute("x", "8");
  copyRect.setAttribute("y", "8");
  copyRect.setAttribute("rx", "2");
  copyRect.setAttribute("ry", "2");
  const copyPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  copyPath.setAttribute("d", "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2");
  copyIcon.append(copyRect, copyPath);
  copy.append(copyIcon);
  copy.addEventListener("click", () => void copyRaw(entry, copy));
  top.append(copy);
  const timestamp = node("time", "time");
  timestamp.append(node("span", "", formatHistoryTimestamp(entry.timestamp)));
  if (secondaryTimezoneOffset !== null) {
    timestamp.append(node(
      "span",
      "time-secondary",
      formatHistoryTimestampInOffset(entry.timestamp, secondaryTimezoneOffset) + " (" + formatUtcOffset(secondaryTimezoneOffset) + ")"
    ));
  }
  const tooltipText = formatHistoryTimestampTooltip(entry.timestamp);
  timestamp.tabIndex = 0;
  timestamp.setAttribute("aria-label", tooltipText);
  timestamp.setAttribute("aria-describedby", timestampTooltip.id);
  timestamp.addEventListener("mouseenter", () => showTimestampTooltip(timestamp, tooltipText));
  timestamp.addEventListener("mouseleave", hideTimestampTooltip);
  timestamp.addEventListener("focus", () => showTimestampTooltip(timestamp, tooltipText));
  timestamp.addEventListener("blur", hideTimestampTooltip);
  const date = safeDate(entry.timestamp);
  if (date) timestamp.dateTime = date.toISOString();
  top.append(timestamp);
  body.append(top);
  if (entry.kind === "status") {
    const description = node("div", "description status-description");
    const isPlatformChange = entry.previous === entry.current;
    description.append(document.createTextNode((entry.displayName || entry.username || "User") + " changed their " + (isPlatformChange ? "platform" : "status")));
    if (!isPlatformChange) {
      if (entry.previous) {
        description.append(document.createTextNode(" from "));
        description.append(node("span", "status-value " + statusClass(entry.previous), entry.previous));
      }
      description.append(document.createTextNode(" to "));
      description.append(node("span", "status-value " + statusClass(entry.current), entry.current || "unknown"));
    }
    body.append(description);
    if (Array.isArray(entry.platformSnapshot) && entry.platformSnapshot.length) {
      const platforms = node("div", "platforms");
      for (const item of entry.platformSnapshot) {
        platforms.append(platformBadge(item.platform, item.status));
      }
      body.append(platforms);
    }
  } else if (entry.kind === "voice-join" || entry.kind === "voice-leave") {
    const voice = entry.voice || {};
    const joining = entry.kind === "voice-join";
    const summary = node("div", "voice-summary");
    if (joining && voice.channelName) {
      summary.append(document.createTextNode("Joined Voice Channel "));
      summary.append(node("span", "context-bold", voice.channelName));
      if (voice.guildName) {
        summary.append(document.createTextNode(" in "));
        summary.append(node("span", "context-bold", voice.guildName));
      }
    } else if (voice.channelName) {
      summary.append(document.createTextNode(joining ? "Joined " : "Left "));
      summary.append(node("span", "context-bold", voice.channelName));
      if (voice.guildName) {
        summary.append(document.createTextNode(" in "));
        summary.append(node("span", "context-bold", voice.guildName));
      }
    } else {
      summary.textContent = joining ? "Joined a voice channel" : "Left a voice channel";
    }
    body.append(summary);
    const context = node("div", "context");
    context.append(node("span", "context-label", voice.guildName || "Unknown server"));
    context.append(node("span", "context-separator", "•"));
    context.append(node("span", "context-label", voice.channelName || entry.current || "Unknown channel"));
    body.append(context);
    const roster = voiceMembers(entry.voiceMembers, entry.timestamp);
    if (roster) body.append(roster);
  } else if (entry.kind === "game") {
    const activity = entry.activity || {};
    const verb = ({0:"Playing",1:"Streaming",2:"Listening",3:"Watching",5:"Competing"})[activity.type] || "Active";
    const row = node("div", "activity"), info = node("div", "activity-info");
    const heading = node("div", "activity-heading");
    appendText(heading, "strong", "activity-name", activity.name || "Activity");
    appendText(heading, "span", "activity-status " + (entry.current ? "activity-active" : "activity-stopped"), entry.current ? verb : "Stopped");
    info.append(heading);
    const details = node("div", "activity-details");
    appendText(details, "div", "activity-detail", activity.assets && activity.assets.large_text);
    appendText(details, "div", "activity-detail", activity.details);
    appendText(details, "div", "activity-detail", activity.state);
    if (activity.timestamps && activity.timestamps.start)
      appendText(details, "div", "activity-detail", "Started " + formatHistoryTimestamp(activity.timestamps.start));
    if (details.childNodes.length) info.append(details);
    row.append(info);
    let asset = activity.assets && activity.assets.large_image;
    if (typeof asset === "string" && asset.startsWith("mp:")) asset = "https://media.discordapp.net/" + asset.slice(3).replace(/^\/+/, "");
    else if (typeof asset === "string" && activity.application_id && !asset.includes(":"))
      asset = "https://cdn.discordapp.com/app-assets/" + encodeURIComponent(activity.application_id) + "/" + encodeURIComponent(asset) + ".png";
    const image = safeImage(asset, activity.assets && activity.assets.large_text, "");
    if (image) {
      image.onerror = () => {
        if (image.dataset.appIconFallback) {
          image.remove();
          return;
        }
        image.dataset.appIconFallback = "true";
        void getApplicationIconUrl(activity.application_id).then(url => {
          if (url) image.src = url;
          else image.remove();
        });
      };
      row.append(image);
    } else if (activity.application_id) {
      const icon = node("img", "");
      icon.alt = activity.name || "Application icon";
      icon.loading = "lazy";
      icon.referrerPolicy = "no-referrer";
      icon.onerror = () => icon.remove();
      row.append(icon);
      void getApplicationIconUrl(activity.application_id).then(url => {
        if (url) icon.src = url;
        else icon.remove();
      });
    }
    body.append(row);
  }
  article.append(body);
  return article;
}
function render() {
  hideTimestampTooltip();
  const term = search.value.trim().toLowerCase();
  const rows = history.filter(entry => {
    if (audience.value === "watchlist" && !entry.watchOnly) return false;
    if (audience.value === "normal" && entry.watchOnly) return false;
    if (kind.value === "voice-change" ? !entry.kind.startsWith("voice-") : kind.value !== "all" && entry.kind !== kind.value) return false;
    if (!term) return true;
    const activity = entry.activity || {}, voice = entry.voice || {};
    return [entry.username,entry.displayName,entry.previous,entry.current,labels[entry.kind],activity.name,activity.details,activity.state,voice.channelName,voice.guildName]
      .some(value => String(value || "").toLowerCase().includes(term));
  }).sort((a,b) => sort.value === "newest" ? b.timestamp - a.timestamp : a.timestamp - b.timestamp);
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  page = Math.min(page, pages - 1);
  const start = page * perPage;
  summary.textContent = "Showing " + (rows.length ? start + 1 : 0) + "–" + Math.min(start + perPage, rows.length) + " of " + rows.length + " filtered events (" + history.length + " total).";
  pageLabel.textContent = rows.length > perPage ? "Page " + (page + 1) + " / " + pages : "";
  $("previous").disabled = page === 0;
  $("next").disabled = page >= pages - 1;
  events.replaceChildren();
  if (!rows.length) events.append(node("div", "empty", "No matching history entries."));
  else for (const entry of rows.slice(start, start + perPage)) events.append(card(entry));
}
async function load() {
  try {
    const [historyResponse,settingsResponse] = await Promise.all([
      fetch("/api/history", {cache:"no-store"}),
      fetch("/api/settings", {cache:"no-store"})
    ]);
    if (!historyResponse.ok) throw new Error("History request failed (" + historyResponse.status + ")");
    if (!settingsResponse.ok) throw new Error("Settings request failed (" + settingsResponse.status + ")");
    const [data,serverSettings] = await Promise.all([historyResponse.json(),settingsResponse.json()]);
    if (
      !Array.isArray(data)
      || !Number.isFinite(serverSettings.eventsPerPage)
      || (serverSettings.secondaryTimezoneOffset !== null && !Number.isFinite(serverSettings.secondaryTimezoneOffset))
    )
      throw new Error("Invalid history response");
    history = data;
    perPage = Math.max(1, Math.min(500, Math.floor(serverSettings.eventsPerPage)));
    secondaryTimezoneOffset = serverSettings.secondaryTimezoneOffset;
    render();
  } catch (error) {
    summary.textContent = "Could not load history.";
    events.replaceChildren(node("div", "error", String(error)));
  }
}
for (const control of [search,audience,kind,sort]) control.addEventListener("input", () => { page = 0; render(); });
$("previous").addEventListener("click", () => { page = Math.max(0, page - 1); render(); });
$("next").addEventListener("click", () => { page++; render(); });
load(); setInterval(load, 10000);
})();
</script>
</body>
</html>`;
