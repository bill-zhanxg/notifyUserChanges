/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import { showNotification } from "@api/Notifications";
import type { Channel, DiscordPlatform,User } from "@vencord/discord-types";
import { Menu, React, SelectedChannelStore, UserStore } from "@webpack/common";

import { NotificationsOffIcon } from "./components/NotificationsOffIcon";
import { NotificationsOnIcon } from "./components/NotificationsOnIcon";
import { WatchlistAddIcon, WatchlistRemoveIcon } from "./components/WatchlistIcons";
import { captureVoiceMembers, getStatusColor, PlatformSnapshot, recordGameEntry, recordStatusEntry, recordVoiceEntry, resolveVoiceContext } from "./history";
import { PlatformIndicators } from "./platformIndicators";
import { settings } from "./settings";
import { PresenceUpdate, VoiceState } from "./types";

function getUserIdList() {
	try {
		return settings.store.userIds.split(",").filter(Boolean);
	} catch {
		settings.store.userIds = "";
		return [];
	}
}

function getWatchlistUserIdList() {
	try {
		return settings.store.watchlistUserIds.split(",").filter(Boolean);
	} catch {
		settings.store.watchlistUserIds = "";
		return [];
	}
}

function toggleUserNotify(userId: string) {
	const userIds = getUserIdList();
	if (userIds.includes(userId)) {
		userIds.splice(userIds.indexOf(userId), 1);
	} else {
		userIds.push(userId);
		const watchlistUserIds = getWatchlistUserIdList();
		const watchlistIndex = watchlistUserIds.indexOf(userId);
		if (watchlistIndex !== -1) {
			watchlistUserIds.splice(watchlistIndex, 1);
			settings.store.watchlistUserIds = watchlistUserIds.join(",");
		}
	}
	settings.store.userIds = userIds.join(",");
}

function toggleUserWatchlist(userId: string) {
	const watchlistUserIds = getWatchlistUserIdList();
	if (watchlistUserIds.includes(userId)) {
		watchlistUserIds.splice(watchlistUserIds.indexOf(userId), 1);
	} else {
		watchlistUserIds.push(userId);
		const userIds = getUserIdList();
		const userIndex = userIds.indexOf(userId);
		if (userIndex !== -1) {
			userIds.splice(userIndex, 1);
			settings.store.userIds = userIds.join(",");
		}
	}
	settings.store.watchlistUserIds = watchlistUserIds.join(",");
}

function getRichBody(user: User, text: string | React.ReactNode, platformSnapshot?: PlatformSnapshot[]) {
	return (
		<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
			<span>{text}</span>
			{platformSnapshot && (
				<div style={{ position: "relative" }}>
					<PlatformIndicators statusMap={platformSnapshot.reduce((acc, { platform, status }) => { acc[platform] = status; return acc; }, {})} small={true} style={{ position: "absolute", top: "-8px", right: "-10px" }} />
				</div>
			)}
		</div>
	);
}

function triggerVoiceNotification(
	userId: string,
	userChannelId: string | null,
	watchOnly = false,
	leftChannelId?: string | null,
) {
	const user = UserStore.getUser(userId);
	const myChanId = SelectedChannelStore.getVoiceChannelId();
	const displayName = user.globalName ?? user.username;
	const title = `${displayName} changed voice status`;

	if (userChannelId) {
		if (userChannelId !== myChanId) {
			const voice = resolveVoiceContext(userChannelId);
			const voiceMembers = captureVoiceMembers(userChannelId, userId, true);
			const body =
				voice?.channelName ?
					voice.guildName ?
						`Joined ${voice.channelName} in ${voice.guildName}`
					:	`Joined ${voice.channelName}`
				:	"Joined a voice channel";

			recordVoiceEntry({
				kind: "voice-join",
				userId,
				username: user.username ?? userId,
				displayName,
				avatarUrl: user.getAvatarURL(void 0, 80, true),
				current: voice?.channelName ?? userChannelId,
				previous: null,
				voice,
				voiceMembers,
				watchOnly,
			});

			if (!watchOnly)
				showNotification({
					title,
					body,
					noPersist: !settings.store.persistNotifications,
					richBody: getRichBody(user, body),
					icon: user.getAvatarURL(void 0, 80, true),
					color: "#43b581",
				});
		}
	} else {
		const channelId = leftChannelId ?? myChanId ?? null;
		const voice = resolveVoiceContext(channelId);
		const voiceMembers = captureVoiceMembers(channelId, userId, false);
		const body =
			voice?.channelName ?
				voice.guildName ?
					`Left ${voice.channelName} in ${voice.guildName}`
				:	`Left ${voice.channelName}`
			:	"Left a voice channel";

		recordVoiceEntry({
			kind: "voice-leave",
			userId,
			username: user.username ?? userId,
			displayName,
			avatarUrl: user.getAvatarURL(void 0, 80, true),
			current: null,
			previous: voice?.channelName ?? leftChannelId ?? myChanId,
			voice,
			voiceMembers,
			watchOnly,
		});

		if (!watchOnly)
			showNotification({
				title,
				body,
				noPersist: !settings.store.persistNotifications,
				richBody: getRichBody(user, body),
				icon: user.getAvatarURL(void 0, 80, true),
				color: "#f04747",
			});
	}
}

interface UserContextProps {
	channel?: Channel;
	guildId?: string;
	user: User;
}

export const UserContext: NavContextMenuPatchCallback = (children, { user }: UserContextProps) => {
	if (!user || user.id === UserStore.getCurrentUser().id) return;
	const isNotifyOn = getUserIdList().includes(user.id);
	const isWatchlisted = getWatchlistUserIdList().includes(user.id);
	const label = isNotifyOn ? "Don't Notify on Changes" : "Notify on Changes";
	const icon = isNotifyOn ? NotificationsOffIcon : NotificationsOnIcon;

	children.splice(
		-1,
		0,
		<Menu.MenuGroup>
			{!isWatchlisted && (
				<Menu.MenuItem
					id="toggle-notify-user"
					label={label}
					action={() => toggleUserNotify(user.id)}
					icon={icon}
					leadingAccessory={{ type: "icon", icon: icon }}
				/>
			)}
			{!isNotifyOn && (
				<Menu.MenuItem
					id="toggle-notify-watchlist-user"
					label={isWatchlisted ? "Remove from Watchlist" : "Add to Watchlist"}
					action={() => toggleUserWatchlist(user.id)}
					leadingAccessory={{ type: "icon", icon: isWatchlisted ? WatchlistRemoveIcon : WatchlistAddIcon }}
				/>
			)}
		</Menu.MenuGroup>,
	);
};

const lastStatuses = new Map<string, string>();
const lastPlatformSnapshots = new Map<string, string>();
const lastActivityKeys = new Map<string, string | null>();
const lastActivities = new Map<string, PresenceUpdate["activities"][number] | null>();
const lastVoiceChannels = new Map<string, string | null>();

export function resetEventCaches() {
	lastStatuses.clear();
	lastPlatformSnapshots.clear();
	lastActivityKeys.clear();
	lastActivities.clear();
	lastVoiceChannels.clear();
}

function getActivityLabel(activities: PresenceUpdate["activities"]) {
	const activity = activities.find(activity => activity.type !== 4);
	if (!activity) return null;

	if (activity.type === 2) {
		const track = activity.details ?? activity.state;
		return track ? `Listening to ${track}` : activity.name ?? null;
	}

	return activity.state ?? activity.details ?? activity.name ?? null;
}

function getActivityKey(activity: PresenceUpdate["activities"][number] | null) {
	if (!activity) return null;

	return JSON.stringify([
		activity.type,
		activity.name,
		activity.details ?? null,
		activity.state ?? null,
		activity.application_id ?? null,
	]);
}

function getActivitySettings(type: number | null) {
	switch (type) {
		case null:
			return { log: false, notify: false };
		case 0:
			return { log: settings.store.logPlaying, notify: settings.store.notifyPlaying };
		case 1:
			return { log: settings.store.logStreaming, notify: settings.store.notifyStreaming };
		case 2:
			return { log: settings.store.logListening, notify: settings.store.notifyListening };
		case 3:
			return { log: settings.store.logWatching, notify: settings.store.notifyWatching };
		case 5:
			return { log: settings.store.logCompeting, notify: settings.store.notifyCompeting };
		default:
			return { log: true, notify: true };
	}
}

function getPlatformSnapshot(clientStatus: NonNullable<PresenceUpdate["clientStatus"]>): PlatformSnapshot[] {
	return Object.entries(clientStatus)
		.map(([platform, platformStatus]) => ({ platform: platform as DiscordPlatform, status: platformStatus }))
		.sort((a, b) => a.platform.localeCompare(b.platform));
}

export const flux = {
	VOICE_STATE_UPDATES({ voiceStates }: { voiceStates: VoiceState[] }) {
		const userIds = getUserIdList();
		const watchlistUserIds = getWatchlistUserIdList();
		if (!userIds.length && !watchlistUserIds.length) return;

		for (const { userId, channelId, oldChannelId, sessionId } of voiceStates) {
			const voiceStateKey = `${userId}:${sessionId}`;
			const hasChannelUpdate = channelId !== undefined;
			const eventOldChannelId = oldChannelId ?? null;
			if (!hasChannelUpdate && !eventOldChannelId) continue;

			const currentChannelId = channelId ?? null;
			const hadPreviousChannel = lastVoiceChannels.has(voiceStateKey);
			const previousChannelId = lastVoiceChannels.get(voiceStateKey);

			if (hadPreviousChannel && previousChannelId === currentChannelId) continue;
			if (currentChannelId === null && !eventOldChannelId && !hadPreviousChannel) continue;
			lastVoiceChannels.set(voiceStateKey, currentChannelId);

			const isWatchOnly = watchlistUserIds.includes(userId);
			const isFollowed = userIds.includes(userId) || isWatchOnly;
			if (!isFollowed || (!isWatchOnly && !settings.store.notifyVoice)) continue;

			if (currentChannelId) {
				triggerVoiceNotification(userId, currentChannelId, isWatchOnly);
			} else if (previousChannelId || eventOldChannelId) {
				triggerVoiceNotification(userId, null, isWatchOnly, previousChannelId ?? eventOldChannelId);
			}
		}
	},
	PRESENCE_UPDATES({ updates }: { updates: PresenceUpdate[] }) {
		const userIds = getUserIdList();
		const watchlistUserIds = getWatchlistUserIdList();
		if (!userIds.length && !watchlistUserIds.length) return;

		for (const {
			user: { id: userId, username },
			status,
			clientStatus,
			activities,
		} of updates) {
			const isWatchOnly = watchlistUserIds.includes(userId);
			const isFollowed = userIds.includes(userId) || isWatchOnly;
			if (!isFollowed) continue;

			const platformSnapshot = clientStatus ? getPlatformSnapshot(clientStatus) : [];
			const platformSnapshotKey = clientStatus ? JSON.stringify(platformSnapshot) : null;
			const statusChanged = lastStatuses.has(userId) && lastStatuses.get(userId) !== status;
			const platformChanged =
				platformSnapshotKey !== null &&
				lastPlatformSnapshots.has(userId) &&
				lastPlatformSnapshots.get(userId) !== platformSnapshotKey;

			if ((settings.store.notifyStatus || isWatchOnly) && (statusChanged || platformChanged)) {
				const user = UserStore.getUser(userId);
				const name = user.globalName || user.username || username || user.id;

				recordStatusEntry(
					userId,
					user.username ?? username ?? user.id,
					name,
					status,
					lastStatuses.get(userId) ?? null,
					user.getAvatarURL(void 0, 80, true),
					platformSnapshot,
					isWatchOnly,
				);

				if (!isWatchOnly && statusChanged)
					showNotification({
						title: `${name} changed status`,
						body: `They are now ${status}`,
						noPersist: !settings.store.persistNotifications,
						richBody: getRichBody(user, `${name}'s status is now ${status}`, platformSnapshot),
						icon: user.getAvatarURL(void 0, 80, true),
						color: getStatusColor(status),
					});
				else if (!isWatchOnly && platformChanged)
					showNotification({
						title: `${name} changed platform`,
						body: `${name}'s connected platforms changed`,
						noPersist: !settings.store.persistNotifications,
						richBody: getRichBody(user, `${name}'s connected platforms changed`, platformSnapshot),
						icon: user.getAvatarURL(void 0, 80, true),
						color: "#5865f2",
					});
			}
			lastStatuses.set(userId, status);
			if (platformSnapshotKey !== null) lastPlatformSnapshots.set(userId, platformSnapshotKey);

			const activity = getActivityLabel(activities);
			const currentActivity = activities.find(activity => activity.type !== 4) ?? null;
			const previousActivity = lastActivities.get(userId) ?? null;
			const previousActivityLabel = getActivityLabel(previousActivity ? [previousActivity] : []);
			const currentActivityKey = getActivityKey(currentActivity);
			const currentActivitySettings = getActivitySettings(currentActivity?.type ?? null);
			const previousActivitySettings = getActivitySettings(previousActivity?.type ?? null);
			const shouldLogActivity = currentActivitySettings.log || previousActivitySettings.log;
			const shouldNotifyActivity = currentActivity ?
				currentActivitySettings.notify
			:	previousActivitySettings.notify;
			if ((shouldLogActivity || isWatchOnly) && lastActivityKeys.has(userId) && lastActivityKeys.get(userId) !== currentActivityKey) {
				const user = UserStore.getUser(userId);
				const name = user.globalName || user.username || username || user.id;

				recordGameEntry(
					userId,
					user.username ?? username ?? user.id,
					name,
					currentActivity,
					previousActivity,
					user.getAvatarURL(void 0, 80, true),
					isWatchOnly,
				);

				if (!isWatchOnly && shouldNotifyActivity) {
					showNotification({
						title: `${name} changed activity`,
						body:
							activity ? `They are now ${activity}`
							: previousActivityLabel ? `They stopped ${previousActivityLabel}`
							: "They stopped their activity",
						noPersist: !settings.store.persistNotifications,
						richBody: getRichBody(
							user,
							activity ? `${name} is now ${activity}` : `${name} stopped ${previousActivityLabel ?? "their activity"}`,
                            platformSnapshot,
						),
						icon: user.getAvatarURL(void 0, 80, true),
						color: activity ? "#5865f2" : "#747f8d",
					});
				}
			}
			lastActivityKeys.set(userId, currentActivityKey);
			lastActivities.set(userId, currentActivity);
		}
	},
};
