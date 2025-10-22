import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import WhitelistState from '../../database/models/WhitelistState.js';

export default {
  name: 'whitelist',
  description: 'Add user to whitelist',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3000,
  async execute(client, message, args) {
    const user = message.mentions.users.first();

    if (!user) {
      return message.reply({ embeds: [errorEmbed('Invalid User', 'Please mention a user to whitelist.')] });
    }

    let config = await WhitelistState.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await WhitelistState.create({ guildId: message.guild.id });
    }

    if (config.whitelistedUsers.includes(user.id)) {
      return message.reply({ embeds: [errorEmbed('Already Whitelisted', 'This user is already whitelisted.')] });
    }

    config.whitelistedUsers.push(user.id);
    await config.save();

    return message.reply({
      embeds: [successEmbed('User Whitelisted', `${emojis.success} ${user.tag} has been whitelisted.`)]
    });
  }
};
