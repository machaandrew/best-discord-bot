import { EmbedBuilder, GuildMember, TextChannel } from "discord.js";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { logger } from "./logger.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "../data");
const CONFIG_PATH = join(DATA_DIR, "welcome-config.json");

type WelcomeConfig = Record<string, string>;

function loadConfig(): WelcomeConfig {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    if (!existsSync(CONFIG_PATH)) return {};
    return JSON.parse(readFileSync(CONFIG_PATH, "utf-8")) as WelcomeConfig;
  } catch {
    return {};
  }
}

function saveConfig(config: WelcomeConfig): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), "utf-8");
  } catch (err) {
    logger.error({ err }, "Failed to save welcome config");
  }
}

let welcomeConfig: WelcomeConfig = loadConfig();

export function setWelcomeChannel(guildId: string, channelId: string): void {
  welcomeConfig[guildId] = channelId;
  saveConfig(welcomeConfig);
}

export function getWelcomeChannelId(guildId: string): string | undefined {
  return welcomeConfig[guildId];
}

export async function sendWelcomeMessage(member: GuildMember): Promise<void> {
  const memberRole = member.guild.roles.cache.find(
    (r) => r.name.toLowerCase() === "member",
  );
  if (memberRole) {
    await member.roles.add(memberRole).catch((err) => {
      logger.error({ err, userId: member.id }, "Failed to assign member role");
    });
    logger.info({ userId: member.id }, "Assigned Member role");
  }

  const channelId = getWelcomeChannelId(member.guild.id);
  if (!channelId) return;

  const channel = member.guild.channels.cache.get(channelId) as TextChannel | undefined;
  if (!channel) return;

  const memberCount = member.guild.memberCount;
  const avatarUrl = member.user.displayAvatarURL({ size: 256 });

  const embed = new EmbedBuilder()
    .setTitle("Welcome to the server!")
    .setDescription(
      `Hey <@${member.id}>, welcome to **${member.guild.name}**! 🎉\n\nYou are our **${memberCount.toLocaleString()}${ordinal(memberCount)}** member. We're glad to have you here!\n\nMake sure to read the rules and enjoy your stay.`,
    )
    .setThumbnail(avatarUrl)
    .setColor(0x5865f2)
    .setTimestamp()
    .setFooter({ text: `Member #${memberCount.toLocaleString()}` });

  await channel.send({ content: `Welcome <@${member.id}>!`, embeds: [embed] });
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] ?? s[v] ?? s[0] ?? "th";
}
