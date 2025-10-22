import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vcunmuteall',
  description: 'Server unmute all members in voice',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.MuteMembers],
  botPermissions: [PermissionFlagsBits.MuteMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    const voiceChannel = message.member.voice.channel;

    if (!voiceChannel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'You need to be in a voice channel to use this command.')] });
    }

    let unmuted = 0;
    for (const [memberId, member] of voiceChannel.members) {
      if (member.voice.serverMute) {
        try {
          await member.voice.setMute(false);
          unmuted++;
        } catch (error) {
          continue;
        }
      }
    }

    const embed = successEmbed('Voice Unmute All',
      `${emojis.unmute} Server unmuted ${unmuted} member(s) in ${voiceChannel.name}`
    );

    await message.reply({ embeds: [embed] });
  }
};
