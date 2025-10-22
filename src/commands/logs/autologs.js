import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import LogsConfig from '../../database/models/LogsConfig.js';

export default {
  name: 'channellog',
  description: 'Set channel for channel events logging',
  category: 'logs',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    const channel = message.mentions.channels.first();

    if (!channel) {
      return message.reply({ embeds: [errorEmbed('Invalid Channel', 'Please mention a channel to set as channel log.')] });
    }

    let config = await LogsConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await LogsConfig.create({ guildId: message.guild.id });
    }

    config.channelLogs = channel.id;
    await config.save();

    return message.reply({
      embeds: [successEmbed('Channel Log Set', `${emojis.success} Channel logs will now be sent to ${channel}`)]
    });
  }
};
