import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import LogsConfig from '../../database/models/LogsConfig.js';

export default {
  name: 'serverlog',
  description: 'Set channel for server events logging',
  category: 'logs',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    const channel = message.mentions.channels.first();

    if (!channel) {
      return message.reply({ embeds: [errorEmbed('Invalid Channel', 'Please mention a channel to set as server log.')] });
    }

    let config = await LogsConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await LogsConfig.create({ guildId: message.guild.id });
    }

    config.serverLogs = channel.id;
    await config.save();

    return message.reply({
      embeds: [successEmbed('Server Log Set', `${emojis.success} Server logs will now be sent to ${channel}`)]
    });
  }
};
