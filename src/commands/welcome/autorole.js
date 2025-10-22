import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import WelcomeConfig from '../../database/models/WelcomeConfig.js';

export default {
  name: 'autorole',
  description: 'Manage auto-role system',
  category: 'welcome',
  permissions: [PermissionFlagsBits.ManageRoles],
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();
    const target = args[1]?.toLowerCase();

    let config = await WelcomeConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await WelcomeConfig.create({ guildId: message.guild.id });
    }

    if (!subcommand) {
      const embed = infoEmbed('Auto-Role',
        `${emojis.role} **Auto-Role System**\n\n` +
        `**Human Roles:** ${config.autoRoleHumans.length}\n` +
        `**Bot Roles:** ${config.autoRoleBots.length}\n\n` +
        `**Commands:**\n` +
        `\`!autorole humans add <role>\` - Add human auto-role\n` +
        `\`!autorole humans remove <role>\` - Remove human auto-role\n` +
        `\`!autorole bots add <role>\` - Add bot auto-role\n` +
        `\`!autorole bots remove <role>\` - Remove bot auto-role`
      );

      return message.reply({ embeds: [embed] });
    }

    if (target === 'humans' || target === 'human') {
      const action = args[2]?.toLowerCase();
      const role = message.mentions.roles.first();

      if (action === 'add') {
        if (!role) {
          return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to add.')] });
        }

        if (config.autoRoleHumans.includes(role.id)) {
          return message.reply({ embeds: [errorEmbed('Already Added', 'This role is already in the human auto-role list.')] });
        }

        config.autoRoleHumans.push(role.id);
        await config.save();

        return message.reply({
          embeds: [successEmbed('Auto-Role Added', `${emojis.success} ${role} will be given to new human members.`)]
        });
      }

      if (action === 'remove') {
        if (!role) {
          return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to remove.')] });
        }

        if (!config.autoRoleHumans.includes(role.id)) {
          return message.reply({ embeds: [errorEmbed('Not Found', 'This role is not in the human auto-role list.')] });
        }

        config.autoRoleHumans = config.autoRoleHumans.filter(id => id !== role.id);
        await config.save();

        return message.reply({
          embeds: [successEmbed('Auto-Role Removed', `${emojis.success} ${role} removed from human auto-roles.`)]
        });
      }

      if (action === 'list') {
        const roles = config.autoRoleHumans.map((id, index) => {
          const role = message.guild.roles.cache.get(id);
          return role ? `${index + 1}. ${role}` : `${index + 1}. Unknown Role (${id})`;
        });

        const embed = infoEmbed('Human Auto-Roles',
          roles.length > 0 ? roles.join('\n') : 'No human auto-roles configured.'
        );

        return message.reply({ embeds: [embed] });
      }

      if (action === 'reset') {
        config.autoRoleHumans = [];
        await config.save();

        return message.reply({
          embeds: [successEmbed('Auto-Roles Reset', `${emojis.success} Human auto-roles have been reset.`)]
        });
      }
    }

    if (target === 'bots' || target === 'bot') {
      const action = args[2]?.toLowerCase();
      const role = message.mentions.roles.first();

      if (action === 'add') {
        if (!role) {
          return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to add.')] });
        }

        if (config.autoRoleBots.includes(role.id)) {
          return message.reply({ embeds: [errorEmbed('Already Added', 'This role is already in the bot auto-role list.')] });
        }

        config.autoRoleBots.push(role.id);
        await config.save();

        return message.reply({
          embeds: [successEmbed('Auto-Role Added', `${emojis.success} ${role} will be given to new bot members.`)]
        });
      }

      if (action === 'remove') {
        if (!role) {
          return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role to remove.')] });
        }

        if (!config.autoRoleBots.includes(role.id)) {
          return message.reply({ embeds: [errorEmbed('Not Found', 'This role is not in the bot auto-role list.')] });
        }

        config.autoRoleBots = config.autoRoleBots.filter(id => id !== role.id);
        await config.save();

        return message.reply({
          embeds: [successEmbed('Auto-Role Removed', `${emojis.success} ${role} removed from bot auto-roles.`)]
        });
      }

      if (action === 'list') {
        const roles = config.autoRoleBots.map((id, index) => {
          const role = message.guild.roles.cache.get(id);
          return role ? `${index + 1}. ${role}` : `${index + 1}. Unknown Role (${id})`;
        });

        const embed = infoEmbed('Bot Auto-Roles',
          roles.length > 0 ? roles.join('\n') : 'No bot auto-roles configured.'
        );

        return message.reply({ embeds: [embed] });
      }

      if (action === 'reset') {
        config.autoRoleBots = [];
        await config.save();

        return message.reply({
          embeds: [successEmbed('Auto-Roles Reset', `${emojis.success} Bot auto-roles have been reset.`)]
        });
      }
    }
  }
};
