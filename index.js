require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const PREFIX = "!";
const CHANNEL_ID = "1491578839569268927"; // غيرها بالـ Channel ID

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (!message.content.startsWith(PREFIX) || message.author.bot) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === "broadcast") {

    // فقط للأدمن
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply("❌ No permission");
    }

    // الرسالة مباشرة من الأمر
    const content = args.join(" ");
    if (!content) return message.reply("❌ اكتب رسالة للبث!");

    const channel = message.guild.channels.cache.get(CHANNEL_ID);
    if (!channel) return message.channel.send("❌ Channel not found");

    // إرسال الرسالة كبث
    const embed = new EmbedBuilder()
      .setTitle("📢 Broadcast Message")
      .setDescription(content)
      .setColor(0x1F8B4C)
      .setFooter({ text: `Sent by ${message.author.tag}` })
      .setTimestamp();

    await channel.send({ embeds: [embed] });

    message.channel.send("✅ Broadcast sent successfully!");
  }
});

client.login(process.env.TOKEN);
