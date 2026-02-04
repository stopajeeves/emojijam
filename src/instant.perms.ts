// Docs: https://www.instantdb.com/docs/permissions

import type { InstantRules } from "@instantdb/react";

const rules = {
  emojis: {
    allow: {
      view: "true",
      create: "true",
      update: "false",
      delete: "false",
    },
  },

  // Keep user records readable; useful for demos.
  $users: {
    allow: {
      view: "true",
    },
  },
} satisfies InstantRules;

export default rules;
