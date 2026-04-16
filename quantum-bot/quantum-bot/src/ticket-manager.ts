import {
  CategoryChannel,
  ChannelType,
  Guild,
  GuildMember,
  OverwriteType,
  PermissionFlagsBits,
  Role,
  TextChannel,
} from "discord.js";
import { STAFF_ROLE_NAMES, TICKET_CATEGORIES, type TicketType } from "./config.js";
import { logger } from "./logger.js";

const TICKET_CATEGORY_NAME = "TICKETS";

async function getOrCreateTicketCategory(guild: Guild): Promise<CategoryChannel> {
  let category = guild.channels.cache.find(
    (ch) =>
      ch.type === ChannelType.GuildCategory &&
      ch.name.toUpperCase() === TICKET_CATEGORY_NAME,
  ) as CategoryChannel | undefined;

  if (!category) {
    category = await guild.channels.create({
      name: TICKET_CATEGORY_NAME,
      type: ChannelType.GuildCategory,
    });
    logger.info({ categoryId: category.id }, "Created ticket category");
  }

  return category;
}

export function findStaffRoles(guild: Guild): Role[] {
  return guild.roles.cache
    .filter((role) => STAFF_ROLE_NAMES.includes(role.name.toLowerCase()))
    .map((role) => role);
}

export async function createTicketChannel(
  guild: Guild,
  member: GuildMember,
  ticketType: TicketType,
  staffRoles: Role[],
): Promise<{ channel: TextChannel; isNew: boolean } | null> {
  const ticketConfig = TICKET_CATEGORIES.find((c) => c.value === ticketType);
  if (!ticketConfig) return null;

  const existingChannel = guild.channels.cache.find(
    (ch) =>
      ch.type === ChannelType.GuildText &&
      ch.name.startsWith(`${ticketConfig.channelPrefix}-${member.user.username}`),
  );

  if (existingChannel) {
    return { channel: existingChannel as TextChannel, isNew: false };
  }

  const category = await getOrCreateTicketCategory(guild);

  const channelName = `${ticketConfig.channelPrefix}-${member.user.username}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .slice(0, 100);

  const botId = guild.client.user?.id;

  const staffOverwrites = staffRoles.map((role) => ({
    id: role.id,
    type: OverwriteType.Role,
    allow: [
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.ReadMessageHistory,
      PermissionFlagsBits.AttachFiles,
      PermissionFlagsBits.ManageMessages,
    ],
  }));

  const channel = await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: category.id,
    permissionOverwrites: [
      {
        id: guild.roles.everyone.id,
        type: OverwriteType.Role,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: member.id,
        type: OverwriteType.Member,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.AttachFiles,
        ],
      },
      ...(botId
        ? [
            {
              id: botId,
              type: OverwriteType.Member,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.EmbedLinks,
                PermissionFlagsBits.ManageChannels,
              ],
            },
          ]
        : []),
      ...staffOverwrites,
    ],
  });

  logger.info({ channelId: channel.id, userId: member.id, ticketType }, "Created ticket channel");
  return { channel: channel as TextChannel, isNew: true };
}

export async function closeTicketChannel(channel: TextChannel): Promise<void> {
  logger.info({ channelId: channel.id }, "Closing ticket channel");
  await channel.delete("Ticket closed");
}
