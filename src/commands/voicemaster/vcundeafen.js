import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcundeafen',
  description: 'Server undeafen a member in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.DeafenMembers],
  botPermissions: [PermissionFlagsBits.DeafenMembers],
  cooldown: 2000,
  async execute(client, message, args) {
    const member = message.mentions.members.first();

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Invalid Member', 'Please mention a member to undeafen.')] });
    }

    if (!member.voice.channel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'This member is not in a voice channel.')] });
    }

    try {
      await member.voice.setDeaf(false);

      const embed = successEmbed('Voice Undeafen',
        `${emojis.success} ${member.user.tag} has been server undeafened.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Undeafen Failed', error.message)] });
    }
  }
};
