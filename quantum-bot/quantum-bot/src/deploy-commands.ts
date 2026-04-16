import { REST, Routes, SlashCommandBuilder } from "discord.js";

const token = process.env["DISCORD_BOT_TOKEN"];
const clientId = process.env["DISCORD_CLIENT_ID"];

if (!token || !clientId) {
  throw new Error("DISCORD_BOT_TOKEN and DISCORD_CLIENT_ID must be set.");
}

const commands = [
  new SlashCommandBuilder()
    .setName("ticket-panel")
    .setDescription("Post the ticket creation panel in this channel")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("close")
    .setDescription("Close the current ticket channel")
    .toJSON(),
  new SlashCommandBuilder()
    .setName("set-welcome")
    .setDescription("Set this channel as the welcome channel for new members")
    .toJSON(),
];

const rest = new REST({ version: "10" }).setToken(token);

export async function deployCommands() {
  try {
    console.log("Registering global slash commands...");
    await rest.put(Routes.applicationCommands(clientId!), { body: commands });
    console.log("Global slash commands registered.");
  } catch (err) {
    console.error("Failed to register commands:", err);
  }
}
