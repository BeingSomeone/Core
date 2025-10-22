import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcdeafenall',
  description: 'Server deafen all members in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.DeafenMembers],
  botPermissions: [PermissionFlagsBits.DeafenMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    const voiceChannel = message.member.voice.channel;

    if (!voiceChannel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'You need to be in a voice channel to use this command.')] });
    }

    let deafened = 0;
    for (const [memberId, member] of voiceChannel.members) {
      if (member.id !== message.author.id && !member.voice.serverDeaf) {
        try {
          await member.voice.setDeaf(true);
          deafened++;
        } catch (error) {
          continue;
        }
      }
    }

    const embed = successEmbed('Voice Deafen All',
      `${emojis.success} Server deafened ${deafened} member(s) in ${voiceChannel.name}`
    );

    await message.reply({ embeds: [embed] });
  }
};
