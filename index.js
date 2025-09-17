const { Client, GatewayIntentBits } = require("discord.js");
const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

// API: Roblox manda mensaje → Discord
app.post("/sendMessage", async (req, res) => {
  const { message, username } = req.body;
  try {
    const channel = await client.channels.fetch(CHANNEL_ID);
    await channel.send(`📢 **${username} (Roblox):** ${message}`);
    res.send({ success: true });
  } catch (err) {
    console.error(err);
    res.send({ success: false, error: err.message });
  }
});

// Guardar mensajes de Discord → Roblox
let lastMessages = [];

client.on("messageCreate", (msg) => {
  if (msg.channel.id === CHANNEL_ID && !msg.author.bot) {
    lastMessages.push({
      username: msg.author.username,
      message: msg.content,
    });
    if (lastMessages.length > 20) lastMessages.shift();
  }
});

// API: Roblox pide mensajes
app.get("/messages", (req, res) => {
  res.send(lastMessages);
  lastMessages = [];
});

client.login(DISCORD_TOKEN);
app.listen(3000, () => console.log("🚀 Bot conectado en Koyeb"));
