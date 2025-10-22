import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isMaster } from '../../utils/permissionCheck.js';
import emojis from '../../config/emojis.js';
import GuildConfig from '../../database/models/GuildConfig.js';

export default {
  name: 'maintenance',
  description: 'Toggle maintenance mode',
  category: 'developer',
  masterOnly: true,
  cooldown: 5000,
  async execute(client, message, args) {
    if (!isMaster(message.author.id)) {
      return message.reply({ embeds: [errorEmbed('No Permission', 'This command is for bot masters only.')] });
    }

    client.maintenance = !client.maintenance;

    const status = client.maintenance ? 'enabled' : 'disabled';

    return message.reply({
      embeds: [successEmbed('Maintenance Mode', `${emojis.settings} Maintenance mode has been ${status}.`)]
    });
  }
};
