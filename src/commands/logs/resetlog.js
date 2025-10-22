import { PermissionFlagsBits } from 'discord.js';
import { successEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import LogsConfig from '../../database/models/LogsConfig.js';

export default {
  name: 'resetlog',
  description: 'Reset all logging configuration',
  category: 'logs',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    await LogsConfig.findOneAndDelete({ guildId: message.guild.id });

    return message.reply({
      embeds: [successEmbed('Logs Reset', `${emojis.success} All logging configuration has been reset.`)]
    });
  }
};
