import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'vckickall',
  description: 'Kick all members from voice channel',
  category: 'voicemaster',
  permissions: [PermissionFlagsBits.Administrator],
  botPermissions: [PermissionFlagsBits.MoveMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    const voiceChannel = message.member.voice.channel;

    if (!voiceChannel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'You need to be in a voice channel to use this command.')] });
    }

    let kicked = 0;
    for (const [memberId, member] of voiceChannel.members) {
      if (member.id !== message.author.id) {
        try {
          await member.voice.disconnect();
          kicked++;
        } catch (error) {
          continue;
        }
      }
    }

    const embed = successEmbed('Voice Kick All',
      `${emojis.success} Kicked ${kicked} member(s) from ${voiceChannel.name}`
    );

    await message.reply({ embeds: [embed] });
  }
};
