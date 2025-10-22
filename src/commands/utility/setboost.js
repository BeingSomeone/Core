import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import GuildConfig from '../../database/models/GuildConfig.js';

export default {
  name: 'setboost',
  description: 'Set boost message',
  category: 'utility',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    const channel = message.mentions.channels.first();
    const content = args.slice(1).join(' ');

    if (!channel) {
      return message.reply({ embeds: [errorEmbed('Invalid Channel', 'Please mention a channel for boost messages.')] });
    }

    if (!content) {
      return message.reply({ embeds: [errorEmbed('Invalid Content', 'Please provide boost message content.')] });
    }

    let config = await GuildConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await GuildConfig.create({ guildId: message.guild.id });
    }

    config.boostChannel = channel.id;
    config.boostMessage = content;
    await config.save();

    return message.reply({
      embeds: [successEmbed('Boost Message Set', `${emojis.success} Boost messages will be sent to ${channel}\n\n**Message:** ${content}`)]
    });
  }
};
