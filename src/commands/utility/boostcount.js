import { infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'boostcount',
  description: 'Show server boost count',
  category: 'utility',
  cooldown: 3000,
  async execute(client, message, args) {
    const embed = infoEmbed('Server Boosts',
      `${emojis.gem} **Boost Level:** ${message.guild.premiumTier}\n` +
      `${emojis.gem} **Boost Count:** ${message.guild.premiumSubscriptionCount || 0}\n` +
      `${emojis.user} **Boosters:** ${message.guild.members.cache.filter(m => m.premiumSince).size}`
    );

    return message.reply({ embeds: [embed] });
  }
};
