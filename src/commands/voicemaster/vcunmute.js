import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcunmute',
  description: 'Server unmute a member in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.MuteMembers],
  botPermissions: [PermissionFlagsBits.MuteMembers],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to unmute.')] });
    }

    if (!member.voice.channel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'This member is not in a voice channel.')] });
    }

    try {
      await member.voice.setMute(false);

      const embed = successEmbed('Voice Unmute',
        `${emojis.unmute} ${member.user.tag} has been server unmuted.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Unmute Failed', error.message)] });
    }
  }
};
