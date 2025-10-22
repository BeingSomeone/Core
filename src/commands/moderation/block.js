import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'block',
  description: 'Block a member from viewing a channel',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();
    const channel = message.mentions.channels.first() || message.channel;

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to block.')] });
    }

    try {
      await channel.permissionOverwrites.edit(member.id, {
        ViewChannel: false
      });

      const embed = successEmbed('Member Blocked',
        `${emojis.success} ${member.user.tag} has been blocked from viewing ${channel}`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Block Failed', error.message)] });
    }
  }
};
