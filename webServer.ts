/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { PluginNative } from "@utils/types";

import type { HistoryEntry } from "./history";

const Native = !IS_WEB
	? VencordNative.pluginHelpers.NotifyUserChanges as PluginNative<typeof import("./native")>
	: undefined;

export function configureWebServer(enabled: boolean, host: string, port: number) {
	if (!Native) return Promise.resolve();
	return Native.configureWebServer(enabled, host, port);
}

export function publishWebServerHistory(history: HistoryEntry[], eventsPerPage: number, secondaryTimezoneOffset: number | null) {
	if (!Native) return Promise.resolve();
	return Native.setHistory(history, eventsPerPage, secondaryTimezoneOffset);
}
