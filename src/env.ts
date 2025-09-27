import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  DISCORD_TOKEN: z.string().min(1, 'DISCORD_TOKEN wajib diisi'),
  DISCORD_CLIENT_ID: z.string().min(1, 'DISCORD_CLIENT_ID wajib diisi'),
  GUILD_ID: z.string().optional(),
  WELCOME_CHANNEL_ID: z.string().optional(),
});

export const ENV = EnvSchema.parse(process.env);
