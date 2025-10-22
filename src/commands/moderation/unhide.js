import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'unhide',
  description: 'Unhide a channel',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 2000,
  async execute(client, message, args) {
    const channel = message.mentions.channels.first() || message.channel;

    try {
      await channel.permissionOverwrites.edit(message.guild.id, {
        ViewChannel: null
      });

      const embed = successEmbed('Channel Unhidden',
        `${emojis.success} ${channel} is now visible to @everyone`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Unhide Failed', error.message)] });
    }
  }
};
