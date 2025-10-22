import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import WhitelistState from '../../database/models/WhitelistState.js';

export default {
  name: 'unwhitelist',
  description: 'Remove user from whitelist',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3000,
  async execute(client, message, args) {
    const user = message.mentions.users.first();

    if (!user) {
      return message.reply({ embeds: [errorEmbed('Invalid User', 'Please mention a user to unwhitelist.')] });
    }

    let config = await WhitelistState.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await WhitelistState.create({ guildId: message.guild.id });
    }

    if (!config.whitelistedUsers.includes(user.id)) {
      return message.reply({ embeds: [errorEmbed('Not Whitelisted', 'This user is not whitelisted.')] });
    }

    config.whitelistedUsers = config.whitelistedUsers.filter(id => id !== user.id);
    await config.save();

    return message.reply({
      embeds: [successEmbed('User Unwhitelisted', `${emojis.success} ${user.tag} has been removed from whitelist.`)]
    });
  }
};
