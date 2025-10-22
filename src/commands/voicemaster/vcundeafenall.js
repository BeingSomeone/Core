import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcundeafenall',
  description: 'Server undeafen all members in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.DeafenMembers],
  botPermissions: [PermissionFlagsBits.DeafenMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    const voiceChannel = message.member.voice.channel;

    if (!voiceChannel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'You need to be in a voice channel to use this command.')] });
    }

    let undeafened = 0;
    for (const [memberId, member] of voiceChannel.members) {
      if (member.voice.serverDeaf) {
        try {
          await member.voice.setDeaf(false);
          undeafened++;
        } catch (error) {
          continue;
        }
      }
    }

    const embed = successEmbed('Voice Undeafen All',
      `${emojis.success} Server undeafened ${undeafened} member(s) in ${voiceChannel.name}`
    );

    await message.reply({ embeds: [embed] });
  }
};
