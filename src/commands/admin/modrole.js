import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import AdminConfig from '../../database/models/AdminConfig.js';

export default {
  name: 'modrole',
  description: 'Manage moderator role',
  category: 'admin',
  permissions: [PermissionFlagsBits.Administrator],
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();

    let config = await AdminConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await AdminConfig.create({ guildId: message.guild.id });
    }

    if (!subcommand || subcommand === 'view') {
      const role = config.modRole ? message.guild.roles.cache.get(config.modRole) : null;

      const embed = infoEmbed('Moderator Role',
        role ? `Current moderator role: ${role}` : 'No moderator role configured.'
      );

      return message.reply({ embeds: [embed] });
    }

    if (subcommand === 'set') {
      const role = message.mentions.roles.first();

      if (!role) {
        return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to set as moderator role.')] });
      }

      config.modRole = role.id;
      await config.save();

      return message.reply({
        embeds: [successEmbed('Mod Role Set', `${emojis.success} ${role.name} has been set as the moderator role.`)]
      });
    }

    if (subcommand === 'reset') {
      config.modRole = null;
      await config.save();

      return message.reply({
        embeds: [successEmbed('Mod Role Reset', `${emojis.success} Moderator role has been reset.`)]
      });
    }
  }
};
