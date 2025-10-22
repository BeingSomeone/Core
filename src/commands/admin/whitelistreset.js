import { PermissionFlagsBits } from 'discord.js';
import { successEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import WhitelistState from '../../database/models/WhitelistState.js';

export default {
  name: 'whitelistreset',
  description: 'Reset whitelist',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3000,
  async execute(client, message, args) {
    await WhitelistState.findOneAndDelete({ guildId: message.guild.id });

    return message.reply({
      embeds: [successEmbed('Whitelist Reset', `${emojis.success} All whitelisted users have been removed.`)]
    });
  }
};
