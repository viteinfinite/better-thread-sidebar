import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

/** Layout choices that belong to this device, not to the chats, so they are not kept in agent metadata. */
export const sidebarPreferences = defineSettings({
  id: "sidebar-layout",
  scope: "device",
  version: 1,
  schema: z.object({ settledOpen: z.boolean().default(false) }),
});
