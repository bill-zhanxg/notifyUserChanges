/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { DiscordPlatform, OnlineStatus } from "@vencord/discord-types";
import { findStoreLazy } from "@webpack";
import { UserStore, VoiceStateStore, useEffect, useReducer, useState } from "@webpack/common";

import { settings } from "./settings";
import { PresenceUpdate } from "./types";
import { publishWebServerHistory } from "./webServer";

const ChannelStore = findStoreLazy("ChannelStore") as {
	getChannel(channelId: string):
		| {
			id: string;
			guild_id?: string;
			name?: string;
			type?: number;
		}
		| undefined;
};

const GuildStore = findStoreLazy("GuildStore") as {
	getGuild(guildId: string):
		| {
			id: string;
			name?: string;
			icon?: string | null;
		}
		| undefined;
};

export const HISTORY_KEY = "notify-user-changes-history";

export type NotificationKind = "voice-join" | "voice-leave" | "status" | "game";

export type PlatformSnapshot = {
	platform: DiscordPlatform;
	status: OnlineStatus;
};

export type VoiceContext = {
	channelId: string;
	channelName?: string;
	guildId?: string;
	guildName?: string;
	channelType?: number;
};

export type VoiceMemberSnapshot = {
	userId: string;
	username: string;
	displayName: string;
	avatarUrl?: string;
	connectedAt: number | null;
	mute: boolean;
	deaf: boolean;
	selfMute: boolean;
	selfDeaf: boolean;
	selfVideo: boolean;
	selfStream: boolean;
	stream: boolean;
	suppress: boolean;
	requestToSpeakTimestamp: string | null;
};

export type ActivitySnapshot = PresenceUpdate["activities"][number] & {
	application_id?: string;
	url?: string;
	flags?: number;
	timestamps?: {
		start?: number;
		end?: number;
	};
	assets?: {
		large_image?: string;
		large_text?: string;
		large_url?: string;
		small_image?: string;
		small_text?: string;
		small_url?: string;
	};
	party?: {
		id?: string;
		size?: [number, number];
	};
	buttons?: string[];
	metadata?: {
		button_urls?: string[];
	};
	emoji?: {
		id?: string;
		name?: string;
		animated?: boolean;
	};
};

export type HistoryEntry = HistoryEntryStatus | HistoryEntryVoice | HistoryEntryGame;

type HistoryEntryInput =
	| Omit<HistoryEntryStatus, "id" | "timestamp">
	| Omit<HistoryEntryVoice, "id" | "timestamp">
	| Omit<HistoryEntryGame, "id" | "timestamp">;

interface HistoryEntryBase {
	id: string;
	timestamp: number;
	kind: NotificationKind;
	userId: string;
	username: string;
	displayName: string;
	avatarUrl: string;
	watchOnly?: boolean;
}

export interface HistoryEntryStatus extends HistoryEntryBase {
	kind: "status";
	previous?: string | null;
	current: string;
	platformSnapshot: PlatformSnapshot[];
}

export interface HistoryEntryVoice extends HistoryEntryBase {
	kind: "voice-join" | "voice-leave";
	previous?: string | null;
	current?: string | null;
	voice?: VoiceContext;
	voiceMembers?: VoiceMemberSnapshot[];
}

export interface HistoryEntryGame extends HistoryEntryBase {
	kind: "game";
	previous?: string | null;
	current?: string | null;
	activity: ActivitySnapshot;
}

function safeDate(value: number | string | null | undefined) {
	if (value == null) return null;

	const parsed = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(parsed)) return null;

	const date = new Date(parsed);
	return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatClock(date: Date) {
	return date.toLocaleTimeString("en-US", {
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
	});
}

function sanitizeActivity(activity: ActivitySnapshot | undefined) {
	if (!activity) return undefined;

	const start = safeDate(activity.timestamps?.start);
	const end = safeDate(activity.timestamps?.end);

	return {
		...activity,
		timestamps:
			start || end ?
				{
					...(start ? { start: start.getTime() } : {}),
					...(end ? { end: end.getTime() } : {}),
				}
				: undefined,
	};
}

export function sanitizeHistoryEntry(entry: HistoryEntry): HistoryEntry | null {
	const timestamp = safeDate(entry.timestamp);
	if (!timestamp) return null;

	return {
		...entry,
		timestamp: timestamp.getTime(),
		...(entry.kind === "game" ?
			{
				activity: sanitizeActivity(entry.activity),
			}
			: {}),
	};
}

export function formatHistoryTimestamp(value: number | string | null | undefined) {
	const date = safeDate(value);
	if (!date) return "Unknown time";

	const now = new Date();
	const nowStart = startOfDay(now).getTime();
	const dateStart = startOfDay(date).getTime();
	const dayDiff = Math.floor((nowStart - dateStart) / 86400000);
	const clock = formatClock(date);

	if (dayDiff === 0) {
		return clock;
	}

	if (dayDiff === 1) {
		return `Yesterday at ${clock}`;
	}

	if (dayDiff > 1 && dayDiff < 7) {
		return `${date.toLocaleDateString([], { weekday: "short" })} at ${clock}`;
	}

	if (date.getFullYear() === now.getFullYear()) {
		return `${date.toLocaleDateString([], { day: "numeric", month: "short" })} at ${clock}`;
	}

	return `${date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })} at ${clock}`;
}

export function getSecondaryTimezoneOffset() {
	const offset = settings.store.secondaryTimezone;
	return typeof offset === "number" && Number.isFinite(offset) ? offset : null;
}

export function formatUtcOffset(offset: number) {
	const sign = offset < 0 ? "-" : "+";
	const absoluteOffset = Math.abs(offset);
	const hours = Math.floor(absoluteOffset / 60);
	const minutes = absoluteOffset % 60;
	return `UTC${sign}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
}

export function formatHistoryTimestampInOffset(value: number | string | null | undefined, offset: number) {
	const date = safeDate(value);
	if (!date) return "Unknown time";

	const now = new Date();
	const shiftedDate = new Date(date.getTime() + offset * 60000);
	const shiftedNow = new Date(now.getTime() + offset * 60000);
	const dateStart = Date.UTC(shiftedDate.getUTCFullYear(), shiftedDate.getUTCMonth(), shiftedDate.getUTCDate());
	const nowStart = Date.UTC(shiftedNow.getUTCFullYear(), shiftedNow.getUTCMonth(), shiftedNow.getUTCDate());
	const dayDiff = Math.floor((nowStart - dateStart) / 86400000);
	const clock = shiftedDate.toLocaleTimeString("en-US", {
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
		timeZone: "UTC",
	});

	if (dayDiff === 0) return clock;
	if (dayDiff === 1) return `Yesterday at ${clock}`;
	if (dayDiff > 1 && dayDiff < 7) {
		return `${shiftedDate.toLocaleDateString([], { weekday: "short", timeZone: "UTC" })} at ${clock}`;
	}

	if (shiftedDate.getUTCFullYear() === shiftedNow.getUTCFullYear()) {
		return `${shiftedDate.toLocaleDateString([], { day: "numeric", month: "short", timeZone: "UTC" })} at ${clock}`;
	}

	return `${shiftedDate.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })} at ${clock}`;
}

export function formatHistoryTimestampTooltip(value: number | string | null | undefined) {
	const date = safeDate(value);
	if (!date) return "Unknown time";

	return date.toLocaleString([], {
		weekday: "long",
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
		second: "2-digit",
		hour12: true,
	});
}

const historySignals = new Set<() => void>();

export async function getHistory() {
	const raw = (await DataStore.get(HISTORY_KEY)) as HistoryEntry[] | undefined;
	const sanitized = (raw ?? []).map(sanitizeHistoryEntry).filter(Boolean) as HistoryEntry[];

	if ((raw ?? []).length !== sanitized.length || sanitized.some((entry, index) => entry !== raw?.[index])) {
		await DataStore.set(HISTORY_KEY, sanitized);
	}

	return sanitized;
}

async function persistHistoryEntry(entry: HistoryEntryInput) {
	const configuredLimit = settings.store.historyLimit;
	const limit = Number.isFinite(configuredLimit) ? Math.max(1, Math.floor(configuredLimit)) : 500;

	await DataStore.update(HISTORY_KEY, (old: HistoryEntry[] | undefined) => {
		const history = old ?? [];

		history.unshift({
			...entry,
			id: crypto.randomUUID(),
			timestamp: Date.now(),
		});

		if (history.length > limit) {
			history.length = limit;
		}

		return history;
	});

	if (settings.store.webServerEnabled) {
		await publishWebServerHistory(
			await getHistory(),
			settings.store.eventsPerPage,
			getSecondaryTimezoneOffset(),
		);
	}
	historySignals.forEach(signal => signal());
}

export async function clearHistory() {
	await DataStore.set(HISTORY_KEY, []);
	if (settings.store.webServerEnabled) {
		await publishWebServerHistory([], settings.store.eventsPerPage, getSecondaryTimezoneOffset());
	}
	historySignals.forEach(signal => signal());
}

export function useHistory() {
	const [signal, bump] = useReducer(value => value + 1, 0);

	useEffect(() => {
		historySignals.add(bump);
		return () => void historySignals.delete(bump);
	}, []);

	const [history, setHistory] = useState<HistoryEntry[]>([]);

	useEffect(() => {
		let alive = true;
		getHistory().then(entries => {
			if (alive) {
				setHistory(entries ?? []);
			}
		});

		return () => {
			alive = false;
		};
	}, [signal]);

	return history;
}

export function getKindLabel(kind: NotificationKind) {
	switch (kind) {
		case "voice-join":
			return "Voice join";
		case "voice-leave":
			return "Voice leave";
		case "status":
			return "Status";
		case "game":
			return "Game";
	}
}

export function getKindTone(kind: NotificationKind) {
	switch (kind) {
		case "voice-join":
			return "success";
		case "voice-leave":
			return "danger";
		case "status":
			return "info";
		case "game":
			return "warning";
	}
}

export function getStatusColor(status: string) {
	switch (status) {
		case "online":
			return "#43b581";
		case "idle":
			return "#faa61a";
		case "dnd":
			return "#f04747";
		default:
			return "#747f8d";
	}
}

export function resolveVoiceContext(channelId: string | null): VoiceContext | undefined {
	if (!channelId) return undefined;

	const channel = ChannelStore.getChannel(channelId);
	const guild = channel?.guild_id ? GuildStore.getGuild(channel.guild_id) : undefined;

	return {
		channelId,
		channelName: channel?.name,
		guildId: channel?.guild_id,
		guildName: guild?.name,
		channelType: channel?.type,
	};
}

export function captureVoiceMembers(channelId: string | null, changedUserId: string, joining: boolean) {
	if (!channelId) return undefined;

	const channel = ChannelStore.getChannel(channelId);
	if (!channel || !channel.guild_id || (channel.type !== 2 && channel.type !== 13)) return undefined;

	const states = Object.values(VoiceStateStore.getVoiceStatesForChannel(channelId));
	const members = states
		.filter(state => joining || state.userId !== changedUserId)
		.map(state => {
			const user = UserStore.getUser(state.userId);
			return {
				userId: state.userId,
				username: user?.username ?? state.userId,
				displayName: user?.globalName ?? user?.username ?? state.userId,
				avatarUrl: user?.getAvatarURL(void 0, 64, true),
				connectedAt: typeof state.connectedAt === "number" && Number.isFinite(state.connectedAt) ?
					state.connectedAt * 1000
				:	state.userId === changedUserId && joining ? Date.now() : null,
				mute: state.mute,
				deaf: state.deaf,
				selfMute: state.selfMute,
				selfDeaf: state.selfDeaf,
				selfVideo: state.selfVideo,
				selfStream: state.selfStream ?? false,
				stream: state.stream,
				suppress: state.suppress,
				requestToSpeakTimestamp: state.requestToSpeakTimestamp ?? null,
			};
		});

	if (joining && !members.some(member => member.userId === changedUserId)) {
		const user = UserStore.getUser(changedUserId);
		members.push({
			userId: changedUserId,
			username: user?.username ?? changedUserId,
			displayName: user?.globalName ?? user?.username ?? changedUserId,
			avatarUrl: user?.getAvatarURL(void 0, 64, true),
			connectedAt: Date.now(),
			mute: false,
			deaf: false,
			selfMute: false,
			selfDeaf: false,
			selfVideo: false,
			selfStream: false,
			stream: false,
			suppress: false,
			requestToSpeakTimestamp: null,
		});
	}

	return members;
}

export function getActivitySummary(activity: ActivitySnapshot) {
	if (activity.type === 2) {
		const track = activity.details ?? activity.state;
		if (track) return `Listening to ${track}`;
	}

	const summary = activity.state ?? activity.details;
	if (summary) return summary;

	if (activity.type === 0) return `Playing ${activity.name}`;
	if (activity.type === 1) return `Streaming ${activity.name}`;
	if (activity.type === 2) return `Listening to ${activity.name}`;
	if (activity.type === 3) return `Watching ${activity.name}`;
	if (activity.type === 5) return `Competing in ${activity.name}`;
	return activity.name;
}

export function recordStatusEntry(
	userId: string,
	username: string,
	displayName: string,
	status: string,
	previousStatus: string | null,
	avatarUrl: string,
	platformSnapshot: PlatformSnapshot[],
	watchOnly = false,
) {
	void persistHistoryEntry({
		kind: "status",
		userId,
		username,
		displayName,
		avatarUrl,
		previous: previousStatus,
		current: status,
		platformSnapshot,
		watchOnly,
	});
}

export function recordVoiceEntry(entry: HistoryEntryInput) {
	void persistHistoryEntry(entry);
}

export function recordGameEntry(
	userId: string,
	username: string,
	displayName: string,
	activity: ActivitySnapshot | null,
	previousActivity: ActivitySnapshot | null,
	avatarUrl: string,
	watchOnly = false,
) {
	const storedActivity = activity ?? previousActivity;
	if (!storedActivity) return;

	const activitySummary =
		activity ? getActivitySummary(activity)
			: previousActivity ? getActivitySummary(previousActivity)
				: getActivitySummary(storedActivity);

	void persistHistoryEntry({
		kind: "game",
		userId,
		username,
		displayName,
		avatarUrl,
		previous:
			previousActivity ? getActivitySummary(previousActivity)
				: activity ? null
					: activitySummary,
		current: activity ? activitySummary : null,
		activity: storedActivity,
		watchOnly,
	});
}
