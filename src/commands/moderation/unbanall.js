import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'unbanall',
  description: 'Unban all banned users',
  category: 'moderation',
  permissions: [PermissionFlagsBits.Administrator],
  botPermissions: [PermissionFlagsBits.BanMembers],
  cooldown: 5000,
  async execute(client, message, args) {
    try {
      const bans = await message.guild.bans.fetch();

      if (bans.size === 0) {
        return message.reply({ embeds: [errorEmbed('No Bans', 'There are no banned users in this server.')] });
      }

      let unbanned = 0;
      for (const ban of bans.values()) {
        await message.guild.bans.remove(ban.user.id, `Unban all by ${message.author.tag}`);
        unbanned++;
      }

      const embed = successEmbed('Mass Unban',
        `${emojis.success} Successfully unbanned ${unbanned} user(s).`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      await message.reply({ embeds: [errorEmbed('Unban Failed', `Failed to unban users: ${error.message}`)] });
    }
  }
};
