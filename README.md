# NotifyUserChanges

Adds a notify option in the user context menu to get notified when a user changes voice channels, online status, or game activity

This is a reimplimentation of [BetterDiscord's FriendNotifications](https://github.com/mwittrien/BetterDiscordAddons/tree/c561c50fadf8ce7e7862e6a090e48196f6069b9b/Plugins/FriendNotifications) plugin and a fork of [NotifyUserStatus](https://github.com/D3SOX/Vencord/tree/plugin/notifyUserChanges) with updated compatibility for latest Vencord versions and userplugins folder support.

The settings include an optional read-only status history web server. It is disabled by default; when enabled, it listens on `0.0.0.0:18080` unless changed. Open `http://127.0.0.1:18080` on the same machine, or use the machine's LAN address from another device. Anyone who can reach the listening address can view the logged history, so only enable it on a trusted network.

Voice history entries for known server voice and stage channels include a captured member roster with connection duration and voice-state details. Hover over the avatar stack in either history view to inspect it; unknown channels and DM calls are excluded.

![Context Menu](./context-menu.png)
![Screenshot](./screenshot.png)

## Installation

You probably already know this, but just in case:

1. Make sure you have [Vencord](https://github.com/Vendicated/Vencord) repository cloned and have the userplugins folder created in root/src directory.
2. Clone this repository to your userplugins folder.
3. run `pnpm install`, `pnpm build` and `pnpm inject` in the root of the Vencord repository.
