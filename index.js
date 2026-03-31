const { Client, GatewayIntentBits } = require("discord.js");
const { Manager } = require("erela.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// 🔥 ربط Lavalink
const manager = new Manager({
  nodes: [
    {
      host: "lavalink-production-e9fd.up.railway.app",
      port: 443,
      password: "youshallnotpass",
      secure: true
    }
  ],
  send(id, payload) {
    const guild = client.guilds.cache.get(id);
    if (guild) guild.shard.send(payload);
  }
});

client.once("ready", () => {
  console.log(`✅ ${client.user.tag}`);
  manager.init(client.user.id);
});

client.on("raw", (d) => manager.updateVoiceState(d));

// 🎵 تشغيل
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith("!")) return;

  const args = message.content.split(" ");
  const cmd = args[0];

  if (cmd === "!ش") {
    const query = args.slice(1).join(" ");
    const vc = message.member.voice.channel;

    if (!vc) return message.reply("❌ ادخل روم صوتي");

    let player = manager.create({
      guild: message.guild.id,
      voiceChannel: vc.id,
      textChannel: message.channel.id,
      selfDeafen: false
    });

    player.connect();

    const res = await manager.search(query, message.author);

    if (!res.tracks.length) return message.reply("❌ مافي نتيجة");

    player.queue.add(res.tracks[0]);

    if (!player.playing && !player.paused) player.play();

    message.reply(`🎶 شغلت: ${res.tracks[0].title}`);
  }

  // ⏭️ سكب
  if (cmd === "!س") {
    const player = manager.players.get(message.guild.id);
    if (!player) return message.reply("❌ مافي شيء");

    player.stop();
    message.reply("⏭️ سكب");
  }

  // 🔁 تكرار
  if (cmd === "!كرر") {
    const player = manager.players.get(message.guild.id);
    if (!player) return message.reply("❌ مافي شيء");

    player.setTrackRepeat(!player.trackRepeat);
    message.reply(player.trackRepeat ? "🔁 ON" : "⏹️ OFF");
  }

  // ⏹️ وقف
  if (cmd === "!وقف") {
    const player = manager.players.get(message.guild.id);
    if (!player) return;

    player.destroy();
    message.reply("🛑 تم الإيقاف");
  }
});

client.login(process.env.TOKEN);