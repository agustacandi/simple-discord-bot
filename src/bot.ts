import 'dotenv/config';
import { Client, GatewayIntentBits, Partials, Events, TextChannel } from 'discord.js';
import { ENV } from './env';
import { pingCommand } from './commands/ping';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // diperlukan untuk event guildMemberAdd
  ],
  partials: [Partials.GuildMember, Partials.User],
});

// simple registry di memori
const commandMap = new Map<string, (i: any) => Promise<void>>([
  [pingCommand.data.name, pingCommand.execute],
]);

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (!interaction.isChatInputCommand()) return;
    const handler = commandMap.get(interaction.commandName);
    if (!handler) {
      await interaction.reply({ content: 'Unknown command', ephemeral: true });
      return;
    }
    await handler(interaction);
  } catch (err) {
    console.error('Interaction error:', err);
    if (interaction.isRepliable()) {
      await interaction.reply({ content: '❌ Terjadi error saat menjalankan command.', ephemeral: true }).catch(() => { });
    }
  }
});

// sambutan member baru
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const channelId = ENV.WELCOME_CHANNEL_ID;
    const message = `Selamat datang, ${member}! 🎉`;

    if (channelId) {
      const ch = member.guild.channels.cache.get(channelId) as TextChannel | undefined;
      if (ch && ch.isTextBased()) {
        await ch.send(message);
        return;
      }
    }

    // fallback: DM bila tak ada channel welcome
    await member.send(`Welcome ke **${member.guild.name}**! 🙌`).catch(() => { });
  } catch (e) {
    console.error('Welcome handler error:', e);
  }
});

client.login(ENV.DISCORD_TOKEN).catch((e) => {
  console.error('Login failed:', e);
  process.exit(1);
});
