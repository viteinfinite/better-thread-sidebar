# Better Thread Sidebar

<img src="assets/sidebar.png" alt="Better Thread Sidebar on desktop, with private details covered" width="400">

A sidebar for Paseo with chat search, project filtering, and shelves for working, settled and snoozed chats.

## Install

Install from this repository with `paseo plugin install git:viteinfinite/better-thread-sidebar`, then select Better Thread Sidebar in Settings > Sidebar.

Coming from T3-Sidebar? Settled and snoozed chats carry over. The two are separate plugins, so you can remove T3-Sidebar once you have switched.

## Use

Hover a chat on desktop and click the checkmark to settle it, or swipe it left on a touch screen. Restore it the same way from the Settled section. Snooze a chat from its menu to hide it until a time you choose. A settled or snoozed chat also returns by itself when you start a new draft in it or it begins a new turn.

Right-click a chat on desktop, or long-press it on a touch screen, for actions including settling, snoozing, renaming, copying its workspace path, pinning its workspace, editing workspace labels, and archiving its workspace. Workspace actions affect all chats in that workspace. Renaming a chat that has a card to itself renames its workspace too. Clear the name to bring back the chat's original title.

## Requirements and data

Requires a Paseo nightly from 25 December 2026 or later (0.22.5-nightly.20261225.1); the next stable release will do. Paseo's own sidebar toggle, Search and New workspace buttons stay above the inbox. On desktop web, the menu button appears only when another plugin adds items to the sidebar header, and it opens those items. The sidebar stores settlement, snoozes and chat names in agent metadata on the originating host. It reads project, workspace and agent data from connected hosts.

## Credits

Better Thread Sidebar began as a fork of [T3-Sidebar](https://github.com/safouane2de-del/paseo-T3-Sidebar) by safouane2de-del and still contains code from it. The 1.1.0 release below is theirs.

Remembering the Settled section's state per device comes from [XDwanj's pull request](https://github.com/safouane2de-del/paseo-T3-Sidebar/pull/8) to T3-Sidebar.

The provider icon assets are from Paseo and are covered by LICENSE.paseo. The initial sidebar design was informed by bb-plugin-t3sidebar, whose license is included in LICENSE.upstream.

## Unreleased

- Subagents that Claude Code and other providers run inside a chat, such as Tasks, appear under the chat's chevron with their status, next to the chats it spawned. Tapping one opens its chat, since Paseo does not let plugins open a provider subagent yet.
- A chat that ended its turn while its subagents still work moves to Working and shows a spinner with how many are running.
- The Settled section starts closed and remembers whether you left it open on each device.

## What's new in 1.3.1

- Renamed to Better Thread Sidebar.
- Cards use the text sizes, weights and spacing of Paseo's own sidebar rows, and follow the font size set in Settings > Appearance.
- Machine names are colored. Paseo does not share the color you gave a machine with plugins, so it may differ.
- Bold titles mark only the chats waiting for your answer or approval.

## What's new in 1.3.0

- Open chats in the same workspace share one card, "2 tabs in ...", with a row for each chat.
- Simpler two-line cards: the title with its time or status, then the agent, project, host and branch.
- A chevron opens a chat's subagents, including on settled and snoozed chats.
- Rename a chat from its menu. Paseo's own tabs keep the original title, which plugins cannot change.
- Sections and subagent lists open and close with an animation.
- On desktop, pin and settle appear over the end of the title on hover. On touch layouts, swipe to settle and long-press for the menu.
- Removed the background task indicator.

## What's new in 1.2.0

- On phones and other touch layouts, swipe a chat left to settle it. Swipe a settled chat to restore it, or a snoozed one to wake it. The action lights up once the swipe passes halfway; let go and the row folds away.
- Larger text and touch targets on mobile.
- Long-press a chat on a mobile browser to open its menu.

## What's new in 1.1.0

- Right-click a chat to open its context menu; left-click to open the chat.
- Settle or restore a chat, copy its workspace path, and manage workspace names, pins, labels, and archiving from the menu.
- Removed the sidebar divider lines for a cleaner layout.
