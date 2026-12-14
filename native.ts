/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { IpcMainInvokeEvent } from "electron";
import { createServer } from "http";
import type { IncomingMessage, Server, ServerResponse } from "http";
import { isIP } from "net";

import type { HistoryEntry } from "./history";
import { WEB_SERVER_PAGE } from "./webServerPage";

let server: Server | undefined;
let history: HistoryEntry[] = [];
let eventsPerPage = 100;
let secondaryTimezoneOffset: number | null = null;
let currentConfig: { host: string; port: number } | undefined;
let operation = Promise.resolve();
const applicationIconCache = new Map<string, Promise<string | null>>();
const APPLICATION_ICON_CACHE_LIMIT = 100;

function send(response: ServerResponse, status: number, contentType: string, body: string, headOnly: boolean) {
	response.writeHead(status, {
		"Content-Type": contentType,
		"Cache-Control": "no-store",
		"X-Content-Type-Options": "nosniff",
		"Referrer-Policy": "no-referrer",
		"Content-Security-Policy":
			"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' https://cdn.discordapp.com https://media.discordapp.net data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
	});
	response.end(headOnly ? undefined : body);
}

function isAllowedHost(request: IncomingMessage, bindHost: string, port: number) {
	const header = request.headers.host;
	if (!header) return false;

	try {
		const parsed = new URL(`http://${header}`);
		if (parsed.port && Number(parsed.port) !== port) return false;

		const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
		const isIpAddress = isIP(hostname) !== 0;
		const isLocalhost = hostname === "localhost";
		const isWildcard = bindHost === "0.0.0.0" || bindHost === "::";

		return isIpAddress || isLocalhost || (!isWildcard && hostname === bindHost.toLowerCase());
	} catch {
		return false;
	}
}

function getApplicationIcon(applicationId: string) {
	const cached = applicationIconCache.get(applicationId);
	if (cached) {
		applicationIconCache.delete(applicationId);
		applicationIconCache.set(applicationId, cached);
		return cached;
	}

	const request = fetch(`https://discord.com/api/v10/applications/${applicationId}/rpc`)
		.then(async response => {
			if (!response.ok) return null;

			const body = (await response.json()) as { icon?: unknown };
			if (typeof body.icon !== "string" || !body.icon) return null;

			return `https://cdn.discordapp.com/app-icons/${applicationId}/${encodeURIComponent(body.icon)}.png`;
		});
	const cachedRequest = request.catch(error => {
		if (applicationIconCache.get(applicationId) === cachedRequest) {
			applicationIconCache.delete(applicationId);
		}
		throw error;
	});

	applicationIconCache.set(applicationId, cachedRequest);
	while (applicationIconCache.size > APPLICATION_ICON_CACHE_LIMIT) {
		const oldestApplicationId = applicationIconCache.keys().next().value;
		if (!oldestApplicationId) break;
		applicationIconCache.delete(oldestApplicationId);
	}

	return cachedRequest;
}

async function handleRequest(request: IncomingMessage, response: ServerResponse, host: string, port: number) {
	const headOnly = request.method === "HEAD";
	if (request.method !== "GET" && !headOnly) {
		send(response, 405, "text/plain; charset=utf-8", "Method not allowed", false);
		return;
	}

	if (!isAllowedHost(request, host, port)) {
		send(response, 403, "text/plain; charset=utf-8", "Forbidden", headOnly);
		return;
	}

	let pathname: string;
	try {
		pathname = new URL(request.url ?? "/", "http://localhost").pathname;
	} catch {
		send(response, 400, "text/plain; charset=utf-8", "Bad request", headOnly);
		return;
	}

	if (pathname === "/") {
		send(response, 200, "text/html; charset=utf-8", WEB_SERVER_PAGE, headOnly);
	} else if (pathname === "/api/history") {
		send(response, 200, "application/json; charset=utf-8", JSON.stringify(history), headOnly);
	} else if (pathname === "/api/settings") {
		send(
			response,
			200,
			"application/json; charset=utf-8",
			JSON.stringify({ eventsPerPage, secondaryTimezoneOffset }),
			headOnly,
		);
	} else {
		const iconRequest = pathname.match(/^\/api\/app-icons\/(\d{1,20})$/);
		if (!iconRequest) {
			send(response, 404, "text/plain; charset=utf-8", "Not found", headOnly);
			return;
		}

		const iconUrl = await getApplicationIcon(iconRequest[1]);
		if (!iconUrl) {
			send(response, 404, "application/json; charset=utf-8", JSON.stringify({ error: "Application icon not found" }), headOnly);
			return;
		}

		send(response, 200, "application/json; charset=utf-8", JSON.stringify({ url: iconUrl }), headOnly);
	}
}

async function stopServer() {
	if (!server) return;

	const previousServer = server;
	server = undefined;
	currentConfig = undefined;
	previousServer.closeAllConnections();
	await new Promise<void>((resolve, reject) => {
		previousServer.close(error => error ? reject(error) : resolve());
	});
}

async function startServer(host: string, port: number) {
	const nextServer = createServer((request, response) => {
		void handleRequest(request, response, host, port).catch(error => {
			console.error("[NotifyUserChanges] Failed to resolve application icon", error);
			if (response.headersSent) {
				response.destroy(error);
			} else {
				send(response, 502, "text/plain; charset=utf-8", "Failed to resolve application icon", request.method === "HEAD");
			}
		});
	});
	nextServer.on("error", error => console.error("[NotifyUserChanges] Status history web server error", error));

	await new Promise<void>((resolve, reject) => {
		const onError = (error: Error) => reject(error);
		nextServer.once("error", onError);
		nextServer.listen(port, host, () => {
			nextServer.off("error", onError);
			resolve();
		});
	});

	server = nextServer;
	currentConfig = { host, port };
}

export function configureWebServer(_event: IpcMainInvokeEvent, enabled: boolean, host: string, port: number) {
	const nextOperation = operation.then(async () => {
		if (!enabled) {
			await stopServer();
			return;
		}

		if (!host.trim() || !Number.isInteger(port) || port < 1 || port > 65535) {
			throw new Error("Invalid listening address or port.");
		}

		if (server && currentConfig?.host === host && currentConfig.port === port) return;

		await stopServer();
		await startServer(host, port);
	});

	operation = nextOperation.catch(() => { });
	return nextOperation;
}

export function setHistory(
	_event: IpcMainInvokeEvent,
	entries: HistoryEntry[],
	pageSize: number,
	timezoneOffset: number | null,
) {
	history = entries;
	eventsPerPage = Number.isFinite(pageSize) ? Math.max(1, Math.min(500, Math.floor(pageSize))) : 100;
	secondaryTimezoneOffset = Number.isFinite(timezoneOffset) ? timezoneOffset : null;
}
