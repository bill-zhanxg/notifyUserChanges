/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getStatusColor, PlatformSnapshot } from "./history";
import { PlatformIcon } from "./platformIndicators";

export function HistoryPlatformIndicators({ platforms }: { platforms: NonNullable<PlatformSnapshot[]> }) {
	if (!platforms.length) return null;

	return (
		<div className="notify-history-platforms">
			{platforms.map(({ platform, status }) => {
				return (
					<span className="notify-history-platform-pill" style={{ borderColor: getStatusColor(status) }} key={platform + status}>
						<span className="notify-history-platform-icon">
							<PlatformIcon platform={platform} status={status} small={false} />
						</span>
						<span className="notify-history-platform-status">{status}</span>
					</span>
				);
			})}
		</div>
	);
}
