import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embedBuilder.js';
import { createButton, createButtonRow } from '../../utils/buttonBuilder.js';
import { ButtonStyle } from 'discord.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'role',
  description: 'Manage roles for members',
  category: 'moderation',
  permissions: [PermissionFlagsBits.ManageRoles],
  botPermissions: [PermissionFlagsBits.ManageRoles],
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();

    if (!subcommand) {
      const embed = infoEmbed('Role Management',
        `${emojis.role} **Role Management System**\n\n` +
        `**Commands:**\n` +
        `\`!role add <user> <role>\` - Add role to user\n` +
        `\`!role remove <user> <role>\` - Remove role from user\n` +
        `\`!role all <role>\` - Give role to all members\n` +
        `\`!role humans <role>\` - Give role to all humans\n` +
        `\`!role bots <role>\` - Give role to all bots`
      );

      return message.reply({ embeds: [embed] });
    }

    if (subcommand === 'add') {
      const member = message.mentions.members.first();
      const role = message.mentions.roles.first();

      if (!member || !role) {
        return message.reply({ embeds: [errorEmbed('Invalid Input', 'Please mention a member and a role.')] });
      }

      try {
        await member.roles.add(role);
        return message.reply({
          embeds: [successEmbed('Role Added', `${emojis.success} Added ${role} to ${member.user.tag}`)]
        });
      } catch (error) {
        return message.reply({ embeds: [errorEmbed('Role Failed', error.message)] });
      }
    }

    if (subcommand === 'remove') {
      const member = message.mentions.members.first();
      const role = message.mentions.roles.first();

      if (!member || !role) {
        return message.reply({ embeds: [errorEmbed('Invalid Input', 'Please mention a member and a role.')] });
      }

      try {
        await member.roles.remove(role);
        return message.reply({
          embeds: [successEmbed('Role Removed', `${emojis.success} Removed ${role} from ${member.user.tag}`)]
        });
      } catch (error) {
        return message.reply({ embeds: [errorEmbed('Role Failed', error.message)] });
      }
    }

    if (subcommand === 'all') {
      const role = message.mentions.roles.first();

      if (!role) {
        return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role.')] });
      }

      const members = await message.guild.members.fetch();
      let count = 0;

      for (const [memberId, member] of members) {
        try {
          if (!member.roles.cache.has(role.id)) {
            await member.roles.add(role);
            count++;
          }
        } catch (error) {
          continue;
        }
      }

      return message.reply({
        embeds: [successEmbed('Role All', `${emojis.success} Added ${role} to ${count} member(s)`)]
      });
    }

    if (subcommand === 'humans') {
      const role = message.mentions.roles.first();

      if (!role) {
        return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role.')] });
      }

      const members = await message.guild.members.fetch();
      let count = 0;

      for (const [memberId, member] of members) {
        if (!member.user.bot) {
          try {
            if (!member.roles.cache.has(role.id)) {
              await member.roles.add(role);
              count++;
            }
          } catch (error) {
            continue;
          }
        }
      }

      return message.reply({
        embeds: [successEmbed('Role Humans', `${emojis.success} Added ${role} to ${count} human member(s)`)]
      });
    }

    if (subcommand === 'bots') {
      const role = message.mentions.roles.first();

      if (!role) {
        return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role.')] });
      }

      const members = await message.guild.members.fetch();
      let count = 0;

      for (const [memberId, member] of members) {
        if (member.user.bot) {
          try {
            if (!member.roles.cache.has(role.id)) {
              await member.roles.add(role);
              count++;
            }
          } catch (error) {
            continue;
          }
        }
      }

      return message.reply({
        embeds: [successEmbed('Role Bots', `${emojis.success} Added ${role} to ${count} bot(s)`)]
      });
    }
  }
};
