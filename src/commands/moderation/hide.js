import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'hide',
  description: 'Hide a channel from everyone',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 2000,
  async execute(client, message, args) {
    const channel = message.mentions.channels.first() || message.channel;

    try {
      await channel.permissionOverwrites.edit(message.guild.id, {
        ViewChannel: false
      });

      const embed = successEmbed('Channel Hidden',
        `${emojis.success} ${channel} has been hidden from @everyone`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Hide Failed', error.message)] });
    }
  }
};
