import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { canModerate } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vckick',
  description: 'Kick a member from voice channel',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.MoveMembers],
  botPermissions: [PermissionFlagsBits.MoveMembers],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to kick from voice.')] });
    }

    if (!member.voice.channel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'This member is not in a voice channel.')] });
    }

    if (!canModerate(message.member, member)) {
      return message.reply({ embeds: [errorEmbed('Cannot Kick', 'You cannot kick this user due to role hierarchy.')] });
    }

    try {
      await member.voice.disconnect('Kicked from voice by ' + message.author.tag);

      const embed = successEmbed('Voice Kick',
        `${emojis.success} ${member.user.tag} has been kicked from voice.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Kick Failed', error.message)] });
    }
  }
};
