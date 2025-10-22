import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { canModerate } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'muteall',
  description: 'Timeout all members in voice channel',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    const voiceChannel = message.member.voice.channel;

    if (!voiceChannel) {
      return message.reply({ embeds: [errorEmbed('Not in Voice', 'You need to be in a voice channel to use this command.')] });
    }

    const duration = args[0] || '10m';
    const timeMap = { 's': 1000, 'm': 60000, 'h': 3600000, 'd': 86400000 };
    const timeUnit = duration.slice(-1);
    const timeValue = parseInt(duration.slice(0, -1));

    if (!timeMap[timeUnit] || isNaN(timeValue)) {
      return message.reply({ embeds: [errorEmbed('Invalid Duration', 'Use format: 10s, 5m, 2h, 1d')] });
    }

    const ms = timeValue * timeMap[timeUnit];
    if (ms > 2419200000) {
      return message.reply({ embeds: [errorEmbed('Invalid Duration', 'Maximum timeout duration is 28 days.')] });
    }

    let muted = 0;
    for (const [memberId, member] of voiceChannel.members) {
      if (canModerate(message.member, member) && member.id !== message.author.id) {
        try {
          await member.timeout(ms, `Mute all by ${message.author.tag}`);
          muted++;
        } catch (error) {
          continue;
        }
      }
    }

    const embed = successEmbed('Voice Mute All',
      `${emojis.mute} Successfully muted ${muted} member(s) in ${voiceChannel.name}`
    );

    await message.reply({ embeds: [embed] });
  }
};
