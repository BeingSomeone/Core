import { infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'status',
  description: 'Show bot status',
  category: 'developer',
  cooldown: 5000,
  async execute(client, message, args) {
    const embed = infoEmbed('Bot Status',
      `${emojis.online} **Status:** Online\n` +
      `${emojis.ping} **Ping:** ${client.ws.ping}ms\n` +
      `${emojis.info} **Guilds:** ${client.guilds.cache.size}\n` +
      `${emojis.user} **Users:** ${client.users.cache.size}\n` +
      `${emojis.channel} **Channels:** ${client.channels.cache.size}`
    );

    return message.reply({ embeds: [embed] });
  }
};
