import { PermissionFlagsBits } from 'discord.js';
import { infoEmbed } from '../../utils/embedBuilder.js';
import WhitelistState from '../../database/models/WhitelistState.js';

export default {
  name: 'whitelisted',
  description: 'Show all whitelisted users',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3000,
  async execute(client, message, args) {
    let config = await WhitelistState.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await WhitelistState.create({ guildId: message.guild.id });
    }

    const users = await Promise.all(
      config.whitelistedUsers.map(async (id, index) => {
        const user = await client.users.fetch(id).catch(() => null);
        return user ? `${index + 1}. ${user.tag} (${id})` : `${index + 1}. Unknown User (${id})`;
      })
    );

    const embed = infoEmbed('Whitelisted Users',
      users.length > 0 ? users.join('\n') : 'No users whitelisted.'
    );

    return message.reply({ embeds: [embed] });
  }
};
