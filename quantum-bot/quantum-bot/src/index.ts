import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  GuildMember,
  Interaction,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  TextChannel,
} from "discord.js";
import { TICKET_CATEGORIES, TICKET_PANEL_DESCRIPTION, TICKET_PANEL_TITLE, type TicketType } from "./config.js";
import { closeTicketChannel, createTicketChannel, findStaffRoles } from "./ticket-manager.js";
import { sendWelcomeMessage, setWelcomeChannel } from "./welcomer.js";
import { deployCommands } from "./deploy-commands.js";
import { logger } from "./logger.js";

const token = process.env["DISCORD_BOT_TOKEN"];
if (!token) throw new Error("DISCORD_BOT_TOKEN must be set.");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
  ],
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
  await readyClient.user.setUsername("quantum bot").catch(() => {
    console.warn("Could not update username — Discord rate limit, will retry on next start.");
  });
  await deployCommands();
});

client.on("error", (err) => logger.error({ err }, "Discord client error"));

client.on(Events.GuildMemberAdd, async (member) => {
  try {
    await sendWelcomeMessage(member as GuildMember);
  } catch (err) {
    logger.error({ err }, "Error sending welcome message");
  }
});

client.on(Events.InteractionCreate, async (interaction: Interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === "ticket-panel") {
        const selectMenu = new StringSelectMenuBuilder()
          .setCustomId("ticket_select")
          .setPlaceholder("Make a selection")
          .addOptions(
            TICKET_CATEGORIES.map((cat) =>
              new StringSelectMenuOptionBuilder()
                .setLabel(cat.label)
                .setValue(cat.value)
                .setEmoji(cat.emoji)
                .setDescription(cat.description),
            ),
          );

        const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu);

        const embed = new EmbedBuilder()
          .setTitle(TICKET_PANEL_TITLE)
          .setDescription(TICKET_PANEL_DESCRIPTION)
          .setColor(0x5865f2)
          .setFooter({ text: "Ticketing — Support without clutter" });

        await interaction.reply({ embeds: [embed], components: [row] });

      } else if (interaction.commandName === "close") {
        const channel = interaction.channel as TextChannel;
        await interaction.reply({ content: "Closing this ticket...", flags: 64 });
        await closeTicketChannel(channel);

      } else if (interaction.commandName === "set-welcome") {
        if (!interaction.guild) {
          await interaction.reply({ content: "This command must be used in a server.", flags: 64 });
          return;
        }
        setWelcomeChannel(interaction.guild.id, interaction.channelId);
        await interaction.reply({
          content: `✅ Welcome channel set to <#${interaction.channelId}>!`,
          flags: 64,
        });
      }
    }

    if (interaction.isStringSelectMenu() && interaction.customId === "ticket_select") {
      const ticketType = interaction.values[0] as TicketType;
      const ticketConfig = TICKET_CATEGORIES.find((c) => c.value === ticketType);

      if (!ticketConfig || !interaction.guild || !interaction.member) {
        await interaction.reply({ content: "Something went wrong. Please try again.", flags: 64 });
        return;
      }

      const member = interaction.member as GuildMember;
      await interaction.deferReply({ flags: 64 });

      const staffRoles = findStaffRoles(interaction.guild);
      const result = await createTicketChannel(interaction.guild, member, ticketType, staffRoles);

      if (!result) {
        await interaction.editReply({ content: "Failed to create ticket channel." });
        return;
      }

      const { channel, isNew } = result;

      if (isNew) {
        const closeButton = new ButtonBuilder()
          .setCustomId("close_ticket")
          .setLabel("Close Ticket")
          .setStyle(ButtonStyle.Danger)
          .setEmoji("🔒");

        const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(closeButton);

        const ticketEmbed = new EmbedBuilder()
          .setTitle(`${ticketConfig.emoji} ${ticketConfig.label}`)
          .setDescription(
            `Welcome <@${member.id}>! A staff member will be with you shortly.\n\nPlease describe your issue in as much detail as possible.`,
          )
          .setColor(0x57f287)
          .setTimestamp()
          .setFooter({ text: `Ticket opened by ${member.user.tag}` });

        await channel.send({ embeds: [ticketEmbed], components: [buttonRow] });

        const staffMentions = staffRoles.length > 0
          ? staffRoles.map((r) => `<@&${r.id}>`).join(" ")
          : null;

        if (staffMentions) {
          await channel.send({
            content: `${staffMentions} — a new **${ticketConfig.label}** has been opened by <@${member.id}>.`,
            allowedMentions: { roles: staffRoles.map((r) => r.id) },
          });
        }
      }

      await interaction.editReply({ content: `Your ticket has been created: <#${channel.id}>` });

      const freshMenu = new StringSelectMenuBuilder()
        .setCustomId("ticket_select")
        .setPlaceholder("Make a selection")
        .addOptions(
          TICKET_CATEGORIES.map((cat) =>
            new StringSelectMenuOptionBuilder()
              .setLabel(cat.label)
              .setValue(cat.value)
              .setEmoji(cat.emoji)
              .setDescription(cat.description),
          ),
        );

      await interaction.message
        .edit({ components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(freshMenu)] })
        .catch(() => {});
    }

    if (interaction.isButton() && interaction.customId === "close_ticket") {
      const channel = interaction.channel as TextChannel;
      await interaction.reply({ content: "Closing ticket...", flags: 64 });
      await closeTicketChannel(channel);
    }
  } catch (err) {
    logger.error({ err }, "Error handling interaction");
    try {
      if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: "Something went wrong. Please try again.", flags: 64 });
      }
    } catch { /* ignore */ }
  }
});

client.login(token).catch((err) => {
  console.error("Failed to login:", err);
  process.exit(1);
});
