export const TICKET_CATEGORIES = [
  {
    label: "Support Ticket",
    value: "support",
    emoji: "🎫",
    description: "Get help with a general issue",
    channelPrefix: "support",
  },
  {
    label: "Ban Appeal",
    value: "ban_appeal",
    emoji: "⚒️",
    description: "Appeal a ban from the server",
    channelPrefix: "ban-appeal",
  },
  {
    label: "Donation Ticket",
    value: "donation",
    emoji: "💸",
    description: "Questions about donations or perks",
    channelPrefix: "donation",
  },
  {
    label: "Creator Program",
    value: "creator",
    emoji: "💥",
    description: "Apply for the creator program",
    channelPrefix: "creator",
  },
] as const;

export type TicketType = (typeof TICKET_CATEGORIES)[number]["value"];

export const TICKET_PANEL_TITLE = "Quantum Support";
export const TICKET_PANEL_DESCRIPTION =
  "To create a ticket, please select the 'Make a Selection' option.";

export const STAFF_ROLE_NAMES = ["owner", "dev", "support"];
