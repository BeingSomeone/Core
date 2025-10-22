import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import LogsConfig from '../../database/models/LogsConfig.js';

export default {
  name: 'memberlog',
  description: 'Set channel for member events logging',
  category: 'logs',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    const channel = message.mentions.channels.first();

    if (!channel) {
      return message.reply({ embeds: [errorEmbed('Invalid Channel', 'Please mention a channel to set as member log.')] });
    }

    let config = await LogsConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await LogsConfig.create({ guildId: message.guild.id });
    }

    config.memberLogs = channel.id;
    await config.save();

    return message.reply({
      embeds: [successEmbed('Member Log Set', `${emojis.success} Member logs will now be sent to ${channel}`)]
    });
  }
};
