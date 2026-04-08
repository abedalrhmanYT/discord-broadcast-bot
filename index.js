require('dotenv').config();
const { Client, GatewayIntentBits, PermissionsBitField, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const PREFIX = "!";

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (!message.content.startsWith(PREFIX) || message.author.bot) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === "broadcast") {
    // Only Admins
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply("❌ You don't have permission");
    }

    const content = args.join(" ");
    if (!content) return message.reply("❌ Write a message to broadcast");

    message.channel.send("📤 Sending DMs to all members...");

    const members = await message.guild.members.fetch();

    let successCount = 0;
    let failCount = 0;

    for (const [id, member] of members) {
      if (member.user.bot) continue; // skip bots
      try {
        await member.send({
          embeds: [
            new EmbedBuilder()
              .setTitle("📢 Broadcast Message")
              .setDescription(content)
              .setColor(0x1F8B4C)
              .setFooter({ text: `Sent by ${message.author.tag}` })
              .setTimestamp()
          ]
        });
        successCount++;
      } catch (err) {
        failCount++;
      }

      // small delay to avoid hitting Discord rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    message.channel.send(`✅ Broadcast complete! Sent to ${successCount} members. Failed: ${failCount}`);
  }
});

client.login(process.env.TOKEN);
