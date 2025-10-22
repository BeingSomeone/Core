import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import GuildConfig from '../../database/models/GuildConfig.js';

export default {
  name: 'infoboard',
  description: 'Manage server information board',
  category: 'utility',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();

    if (!subcommand || subcommand === 'create') {
      const channel = message.mentions.channels.first() || message.channel;

      const embed = infoEmbed('Server Information',
        `${emojis.info} **Server Name:** ${message.guild.name}\n` +
        `${emojis.user} **Members:** ${message.guild.memberCount}\n` +
        `${emojis.crown} **Owner:** <@${message.guild.ownerId}>\n` +
        `${emojis.calendar} **Created:** <t:${Math.floor(message.guild.createdTimestamp / 1000)}:R>\n` +
        `${emojis.gem} **Boost Level:** ${message.guild.premiumTier}\n` +
        `${emojis.gem} **Boosts:** ${message.guild.premiumSubscriptionCount || 0}`
      )
      .setThumbnail(message.guild.iconURL());

      const msg = await channel.send({ embeds: [embed] });

      return message.reply({
        embeds: [successEmbed('Infoboard Created', `${emojis.success} Infoboard created in ${channel}`)]
      });
    }

    return message.reply({
      embeds: [infoEmbed('Infoboard', 'Use `!infoboard create` to create an information board.')]
    });
  }
};
