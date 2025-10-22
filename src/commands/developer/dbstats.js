import { infoEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isMaster } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';
import mongoose from 'mongoose';

export default {
  name: 'dbstats',
  description: 'Show database statistics',
  category: 'developer',
  masterOnly: true,
  cooldown: 5000,
  async execute(client, message, args) {
    if (!isMaster(message.author.id)) {
      return message.reply({ embeds: [errorEmbed('No Permission', 'This command is for bot masters only.')] });
    }

    const dbState = mongoose.connection.readyState;
    const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];

    const embed = infoEmbed('Database Statistics',
      `${emojis.info} **Status:** ${states[dbState]}\n` +
      `${emojis.info} **Database:** ${mongoose.connection.name || 'Unknown'}\n` +
      `${emojis.info} **Host:** ${mongoose.connection.host || 'Unknown'}`
    );

    return message.reply({ embeds: [embed] });
  }
};
