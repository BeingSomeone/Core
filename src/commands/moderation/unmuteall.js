import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'unmuteall',
  description: 'Remove timeout from all members',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    const members = await message.guild.members.fetch();
    let unmuted = 0;

    for (const [memberId, member] of members) {
      if (member.isCommunicationDisabled()) {
        try {
          await member.timeout(null);
          unmuted++;
        } catch (error) {
          continue;
        }
      }
    }

    const embed = successEmbed('Mass Unmute',
      `${emojis.unmute} Successfully unmuted ${unmuted} member(s).`
    );

    await message.reply({ embeds: [embed] });
  }
};
