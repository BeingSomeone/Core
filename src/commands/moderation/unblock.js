import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'unblock',
  description: 'Unblock a member from viewing a channel',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();
    const channel = message.mentions.channels.first() || message.channel;

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to unblock.')] });
    }

    try {
      await channel.permissionOverwrites.edit(member.id, {
        ViewChannel: null
      });

      const embed = successEmbed('Member Unblocked',
        `${emojis.success} ${member.user.tag} has been unblocked from viewing ${channel}`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Unblock Failed', error.message)] });
    }
  }
};
