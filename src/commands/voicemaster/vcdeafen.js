import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { canModerate } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcdeafen',
  description: 'Server deafen a member in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.DeafenMembers],
  botPermissions: [PermissionFlagsBits.DeafenMembers],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to deafen.')] });
    }

    if (!member.voice.channel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'This member is not in a voice channel.')] });
    }

    if (!canModerate(message.member, member)) {
      return message.reply({ embeds: [errorEmbed('Cannot Deafen', 'You cannot deafen this user due to role hierarchy.')] });
    }

    try {
      await member.voice.setDeaf(true, 'Server deafened by ' + message.author.tag);

      const embed = successEmbed('Voice Deafen',
        `${emojis.success} ${member.user.tag} has been server deafened.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Deafen Failed', error.message)] });
    }
  }
};
