/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { OptionType } from "@utils/types";
import { showToast } from "@webpack/common";

import { getHistory, getSecondaryTimezoneOffset } from "./history";
import { configureWebServer, publishWebServerHistory } from "./webServer";

const secondaryTimezoneOffsets = [
	-720, -660, -600, -570, -540, -480, -420, -360, -300, -240, -210, -180, -120, -60,
	0, 60, 120, 180, 210, 240, 270, 300, 330, 345, 360, 390, 420, 480, 525, 540, 570, 600, 630, 660, 720, 765, 780, 825, 840,
];

function formatTimezoneOption(offset: number) {
	const sign = offset < 0 ? "-" : "+";
	const absoluteOffset = Math.abs(offset);
	const hours = Math.floor(absoluteOffset / 60);
	const minutes = absoluteOffset % 60;
	return `UTC${sign}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
}

const secondaryTimezoneOptions = [
	{ label: "No secondary timezone", value: "none", default: true },
	...secondaryTimezoneOffsets.map(offset => ({
		label: formatTimezoneOption(offset),
		value: offset,
	})),
];

export function syncWebServer() {
	const enabled = settings.store.webServerEnabled;
	void configureWebServer(enabled, settings.store.webServerHost, settings.store.webServerPort)
		.then(async () => {
			if (enabled) {
				await publishWebServerHistory(
					await getHistory(),
					settings.store.eventsPerPage,
					getSecondaryTimezoneOffset(),
				);
			}
		})
		.catch(error => {
			console.error("[NotifyUserChanges] Failed to update status history web server", error);
			showToast({
				text: `Failed to update status history web server: ${error instanceof Error ? error.message : String(error)}`,
				variant: "critical",
			});
		});
}

export const settings = definePluginSettings({
	webServerEnabled: {
		type: OptionType.BOOLEAN,
		description: "Serve the status history as a read-only website. Anyone who can reach the listening address can view it.",
		displayName: "Enable status history web server",
		restartNeeded: false,
		target: "DESKTOP",
		default: false,
		onChange: syncWebServer,
	},
	webServerHost: {
		type: OptionType.STRING,
		description: "Address to listen on. 0.0.0.0 listens on all network interfaces.",
		displayName: "Web server listening address",
		restartNeeded: false,
		target: "DESKTOP",
		default: "0.0.0.0",
		onChange: syncWebServer,
		isValid: (value: string) =>
			value.trim().length > 0 && !/[\s/]/.test(value) || "Enter a valid listening address.",
	},
	webServerPort: {
		type: OptionType.NUMBER,
		description: "TCP port used by the status history web server.",
		displayName: "Web server port",
		restartNeeded: false,
		target: "DESKTOP",
		default: 18080,
		min: 1,
		max: 65535,
		onChange: syncWebServer,
	},
	notifyStatus: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users change status or connected platforms",
		restartNeeded: false,
		default: true,
	},
	notifyVoice: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users join or leave voice channels",
		restartNeeded: false,
		default: false,
	},
	logPlaying: {
		type: OptionType.BOOLEAN,
		description: "Record Playing activity changes in the status logger",
		restartNeeded: false,
		default: true,
	},
	logStreaming: {
		type: OptionType.BOOLEAN,
		description: "Record Streaming activity changes in the status logger",
		restartNeeded: false,
		default: true,
	},
	logListening: {
		type: OptionType.BOOLEAN,
		description: "Record Listening activity changes in the status logger",
		restartNeeded: false,
		default: true,
	},
	logWatching: {
		type: OptionType.BOOLEAN,
		description: "Record Watching activity changes in the status logger",
		restartNeeded: false,
		default: true,
	},
	logCompeting: {
		type: OptionType.BOOLEAN,
		description: "Record Competing activity changes in the status logger",
		restartNeeded: false,
		default: true,
	},
	notifyPlaying: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users start or stop Playing activities",
		restartNeeded: false,
		default: true,
	},
	notifyStreaming: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users start or stop Streaming activities",
		restartNeeded: false,
		default: true,
	},
	notifyListening: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users start or stop Listening activities",
		restartNeeded: false,
		default: true,
	},
	notifyWatching: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users start or stop Watching activities",
		restartNeeded: false,
		default: true,
	},
	notifyCompeting: {
		type: OptionType.BOOLEAN,
		description: "Show notifications when followed users start or stop Competing activities",
		restartNeeded: false,
		default: true,
	},
	persistNotifications: {
		type: OptionType.BOOLEAN,
		description: "Keep these notifications in Discord after they are dismissed",
		restartNeeded: false,
		default: false,
	},
	historyLimit: {
		type: OptionType.NUMBER,
		description: "Maximum number of changes kept in the status logger",
		restartNeeded: false,
		default: 500,
		min: 1,
	},
	eventsPerPage: {
		type: OptionType.NUMBER,
		description: "Number of changes shown on each status logger page",
		restartNeeded: false,
		default: 100,
		onChange: syncWebServer,
	},
	secondaryTimezone: {
		type: OptionType.SELECT,
		description: "Show a second event time using a fixed UTC offset",
		displayName: "Secondary Timezone",
		options: secondaryTimezoneOptions,
		restartNeeded: false,
		onChange: syncWebServer,
	},
	userIds: {
		type: OptionType.STRING,
		description: "User IDs (comma separated)",
		hidden: true,
		restartNeeded: false,
		default: "",
	},
	watchlistUserIds: {
		type: OptionType.STRING,
		description: "Watchlist user IDs (comma separated)",
		hidden: true,
		restartNeeded: false,
		default: "",
	},
});
