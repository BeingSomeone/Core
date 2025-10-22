import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'unhideall',
  description: 'Unhide all channels',
  category: 'moderation',
  permissions: [PermissionFlagsBits.Administrator],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 5000,
  async execute(client, message, args) {
    const channels = message.guild.channels.cache.filter(c => c.isTextBased() || c.isVoiceBased());
    let unhidden = 0;

    for (const [channelId, channel] of channels) {
      try {
        await channel.permissionOverwrites.edit(message.guild.id, { ViewChannel: null });
        unhidden++;
      } catch (error) {
        continue;
      }
    }

    const embed = successEmbed('Channels Unhidden',
      `${emojis.success} Successfully unhidden ${unhidden} channel(s)`
    );

    await message.reply({ embeds: [embed] });
  }
};
