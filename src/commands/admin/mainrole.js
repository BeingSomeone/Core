import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import AdminConfig from '../../database/models/AdminConfig.js';

export default {
  name: 'mainrole',
  description: 'Manage main roles',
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
      const roles = config.mainRoles.map((id, index) => {
        const role = message.guild.roles.cache.get(id);
        return role ? `${index + 1}. ${role.name} (${id})` : `${index + 1}. Unknown Role (${id})`;
      });

      const embed = infoEmbed('Main Roles',
        roles.length > 0 ? roles.join('\n') : 'No main roles configured.'
      );

      return message.reply({ embeds: [embed] });
    }

    if (subcommand === 'add') {
      const role = message.mentions.roles.first();

      if (!role) {
        return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to add as main role.')] });
      }

      if (config.mainRoles.includes(role.id)) {
        return message.reply({ embeds: [errorEmbed('Already Main Role', 'This role is already a main role.')] });
      }

      config.mainRoles.push(role.id);
      await config.save();

      return message.reply({
        embeds: [successEmbed('Main Role Added', `${emojis.success} ${role.name} has been added as a main role.`)]
      });
    }

    if (subcommand === 'remove') {
      const role = message.mentions.roles.first();

      if (!role) {
        return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to remove.')] });
      }

      if (!config.mainRoles.includes(role.id)) {
        return message.reply({ embeds: [errorEmbed('Not Main Role', 'This role is not a main role.')] });
      }

      config.mainRoles = config.mainRoles.filter(id => id !== role.id);
      await config.save();

      return message.reply({
        embeds: [successEmbed('Main Role Removed', `${emojis.success} ${role.name} has been removed from main roles.`)]
      });
    }

    if (subcommand === 'reset') {
      config.mainRoles = [];
      await config.save();

      return message.reply({
        embeds: [successEmbed('Main Roles Reset', `${emojis.success} All main roles have been removed.`)]
      });
    }
  }
};
