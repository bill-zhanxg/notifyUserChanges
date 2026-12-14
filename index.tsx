/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import definePlugin from "@utils/types";

import { flux, resetEventCaches, UserContext } from "./eventHandlers";
import { openStatusLoggerModal, StatusLoggerSettingsButton } from "./loggerModal";
import { settings, syncWebServer } from "./settings";
import { configureWebServer } from "./webServer";

export default definePlugin({
    name: "NotifyUserChanges",
    description: "Adds a notify option in the user context menu to get notified when a user changes voice channels, online status, or game activity",
    authors: [{
        name: "Bill.IHCha",
        id: 768367429973704714n
    }],

    settings,

    start() {
        resetEventCaches();
        syncWebServer();
    },

    stop() {
        resetEventCaches();
        void configureWebServer(false, settings.store.webServerHost, settings.store.webServerPort)
            .catch(error => console.error("[NotifyUserChanges] Failed to stop status history web server", error));
    },

    contextMenus: {
        "user-context": UserContext as NavContextMenuPatchCallback,
    },

    toolboxActions: {
        "Open Status Logger": openStatusLoggerModal,
    },

    flux,

    settingsAboutComponent: StatusLoggerSettingsButton,
});
