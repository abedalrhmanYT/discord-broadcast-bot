require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  PermissionsBitField
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const PREFIX = "!";
const CHANNEL_ID = "PUT_CHANNEL_ID_HERE";

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (!message.content.startsWith(PREFIX) || message.author.bot) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === "broadcast") {

    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply("❌ No permission");
    }

    const msg = args.join(" ");
    if (!msg) return message.reply("❌ Write a message");

    await message.reply("Type YES to confirm");

    const filter = m => m.author.id === message.author.id;

    const collector = message.channel.createMessageCollector({
      filter,
      time: 15000,
      max: 1
    });

    collector.on("collect", async (m) => {
      if (m.content !== "YES") {
        return message.channel.send("Cancelled");
      }

      const channel = message.guild.channels.cache.get(CHANNEL_ID);
      if (!channel) return message.channel.send("Channel not found");

      const embed = new EmbedBuilder()
        .setTitle("📢 Announcement")
        .setDescription(msg)
        .setColor(0x2b2d31)
        .setFooter({ text: `Sent by ${message.author.tag}` })
        .setTimestamp();

      await channel.send({ embeds: [embed] });

      message.channel.send("✅ Sent!");
    });

    collector.on("end", (collected) => {
      if (collected.size === 0) {
        message.channel.send("Time expired");
      }
    });
  }
});

client.login(process.env.TOKEN);