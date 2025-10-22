import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { canModerate } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcmute',
  description: 'Server mute a member in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.MuteMembers],
  botPermissions: [PermissionFlagsBits.MuteMembers],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to mute.')] });
    }

    if (!member.voice.channel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'This member is not in a voice channel.')] });
    }

    if (!canModerate(message.member, member)) {
      return message.reply({ embeds: [errorEmbed('Cannot Mute', 'You cannot mute this user due to role hierarchy.')] });
    }

    try {
      await member.voice.setMute(true, 'Server muted by ' + message.author.tag);

      const embed = successEmbed('Voice Mute',
        `${emojis.mute} ${member.user.tag} has been server muted.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Mute Failed', error.message)] });
    }
  }
};
