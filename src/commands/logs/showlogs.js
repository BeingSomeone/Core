import { PermissionFlagsBits } from 'discord.js';
import { infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import LogsConfig from '../../database/models/LogsConfig.js';

export default {
  name: 'showlogs',
  description: 'Show all configured log channels',
  category: 'logs',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 3000,
  async execute(client, message, args) {
    let config = await LogsConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await LogsConfig.create({ guildId: message.guild.id });
    }

    const embed = infoEmbed('Logging Configuration',
      `${emojis.logs} **Logging Channels**\n\n` +
      `**Channel Logs:** ${config.channelLogs ? `<#${config.channelLogs}>` : 'Not set'}\n` +
      `**Member Logs:** ${config.memberLogs ? `<#${config.memberLogs}>` : 'Not set'}\n` +
      `**Message Logs:** ${config.messageLogs ? `<#${config.messageLogs}>` : 'Not set'}\n` +
      `**Mod Logs:** ${config.modLogs ? `<#${config.modLogs}>` : 'Not set'}\n` +
      `**Role Logs:** ${config.roleLogs ? `<#${config.roleLogs}>` : 'Not set'}\n` +
      `**Server Logs:** ${config.serverLogs ? `<#${config.serverLogs}>` : 'Not set'}\n` +
      `**Voice Logs:** ${config.voiceLogs ? `<#${config.voiceLogs}>` : 'Not set'}`
    );

    return message.reply({ embeds: [embed] });
  }
};
