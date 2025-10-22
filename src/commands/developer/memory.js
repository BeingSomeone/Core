import { infoEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isMaster } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'memory',
  description: 'Show memory usage',
  category: 'developer',
  masterOnly: true,
  cooldown: 5000,
  async execute(client, message, args) {
    if (!isMaster(message.author.id)) {
      return message.reply({ embeds: [errorEmbed('No Permission', 'This command is for bot masters only.')] });
    }

    const usage = process.memoryUsage();

    const embed = infoEmbed('Memory Usage',
      `${emojis.info} **Heap Used:** ${(usage.heapUsed / 1024 / 1024).toFixed(2)} MB\n` +
      `${emojis.info} **Heap Total:** ${(usage.heapTotal / 1024 / 1024).toFixed(2)} MB\n` +
      `${emojis.info} **RSS:** ${(usage.rss / 1024 / 1024).toFixed(2)} MB\n` +
      `${emojis.info} **External:** ${(usage.external / 1024 / 1024).toFixed(2)} MB`
    );

    return message.reply({ embeds: [embed] });
  }
};
