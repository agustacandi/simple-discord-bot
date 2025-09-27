import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import { ENV } from './env';
import { pingCommand } from './commands/ping';

// daftar semua command di sini
const commands: SlashCommandBuilder[] = [pingCommand.data];

async function main(scope: 'guild' | 'global') {
  const rest = new REST({ version: '10' }).setToken(ENV.DISCORD_TOKEN);
  const body = commands.map((c) => c.toJSON());

  if (scope === 'guild') {
    if (!ENV.GUILD_ID) throw new Error('GUILD_ID belum di-set untuk register guild');
    await rest.put(
      Routes.applicationGuildCommands(ENV.DISCORD_CLIENT_ID, ENV.GUILD_ID),
      { body }
    );
    console.log(`Registered ${commands.length} command(s) to guild ${ENV.GUILD_ID}`);
  } else {
    await rest.put(Routes.applicationCommands(ENV.DISCORD_CLIENT_ID), { body });
    console.log(`Registered ${commands.length} global command(s)`);
  }
}

const scopeArg = (process.argv[2] as 'guild' | 'global') ?? 'guild';
main(scopeArg).catch((e) => {
  console.error('Failed to register commands:', e);
  process.exit(1);
});
