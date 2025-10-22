import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import AdminConfig from '../../database/models/AdminConfig.js';

export default {
  name: 'extraowner',
  description: 'Manage extra owners',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();

    let config = await AdminConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await AdminConfig.create({ guildId: message.guild.id });
    }

    if (!subcommand || subcommand === 'list') {
      const owners = await Promise.all(
        config.extraOwners.map(async (id, index) => {
          const user = await client.users.fetch(id).catch(() => null);
          return user ? `${index + 1}. ${user.tag} (${id})` : `${index + 1}. Unknown User (${id})`;
        })
      );

      const embed = infoEmbed('Extra Owners',
        owners.length > 0 ? owners.join('\n') : 'No extra owners configured.'
      );

      return message.reply({ embeds: [embed] });
    }

    if (subcommand === 'add') {
      const user = message.mentions.users.first();

      if (!user) {
        return message.reply({ embeds: [errorEmbed('Invalid User', 'Please mention a user to add as extra owner.')] });
      }

      if (config.extraOwners.includes(user.id)) {
        return message.reply({ embeds: [errorEmbed('Already Owner', 'This user is already an extra owner.')] });
      }

      config.extraOwners.push(user.id);
      await config.save();

      return message.reply({
        embeds: [successEmbed('Extra Owner Added', `${emojis.success} ${user.tag} has been added as an extra owner.`)]
      });
    }

    if (subcommand === 'remove') {
      const user = message.mentions.users.first();

      if (!user) {
        return message.reply({ embeds: [errorEmbed('Invalid User', 'Please mention a user to remove.')] });
      }

      if (!config.extraOwners.includes(user.id)) {
        return message.reply({ embeds: [errorEmbed('Not Owner', 'This user is not an extra owner.')] });
      }

      config.extraOwners = config.extraOwners.filter(id => id !== user.id);
      await config.save();

      return message.reply({
        embeds: [successEmbed('Extra Owner Removed', `${emojis.success} ${user.tag} has been removed from extra owners.`)]
      });
    }

    if (subcommand === 'reset') {
      config.extraOwners = [];
      await config.save();

      return message.reply({
        embeds: [successEmbed('Extra Owners Reset', `${emojis.success} All extra owners have been removed.`)]
      });
    }
  }
};
