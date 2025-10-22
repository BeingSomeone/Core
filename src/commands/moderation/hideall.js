import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'hideall',
  description: 'Hide all channels from everyone',
  category: 'moderation',
  permissions: [PermissionFlagsBits.Administrator],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 5000,
  async execute(client, message, args) {
    const channels = message.guild.channels.cache.filter(c => c.isTextBased() || c.isVoiceBased());
    let hidden = 0;

    for (const [channelId, channel] of channels) {
      try {
        await channel.permissionOverwrites.edit(message.guild.id, { ViewChannel: false });
        hidden++;
      } catch (error) {
        continue;
      }
    }

    const embed = successEmbed('Channels Hidden',
      `${emojis.success} Successfully hidden ${hidden} channel(s)`
    );

    await message.reply({ embeds: [embed] });
  }
};
