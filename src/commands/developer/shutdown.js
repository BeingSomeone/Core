import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isMaster } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'shutdown',
  description: 'Shutdown the bot',
  category: 'developer',
  masterOnly: true,
  cooldown: 10000,
  async execute(client, message, args) {
    if (!isMaster(message.author.id)) {
      return message.reply({ embeds: [errorEmbed('No Permission', 'This command is for bot masters only.')] });
    }

    await message.reply({
      embeds: [successEmbed('Shutting Down', `${emojis.warning} Bot is shutting down...`)]
    });

    process.exit(0);
  }
};
