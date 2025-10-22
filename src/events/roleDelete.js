import { AuditLogEvent } from 'discord.js';
import { logRoleEvent } from '../utils/webhookLogger.js';
import LogsConfig from '../database/models/LogsConfig.js';
import RoleState from '../database/models/RoleState.js';
import AntiNukeConfig from '../database/models/AntiNukeConfig.js';

export default {
  name: 'roleDelete',
  async execute(client, role) {
    try {
      const logsConfig = await LogsConfig.findOne({ guildId: role.guild.id });
      const antiNukeConfig = await AntiNukeConfig.findOne({ guildId: role.guild.id });

      const auditLogs = await role.guild.fetchAuditLogs({
        type: AuditLogEvent.RoleDelete,
        limit: 1
      });

      const deleteLog = auditLogs.entries.first();
      const executor = deleteLog?.executor;

      if (logsConfig) {
        await logRoleEvent(role.guild, logsConfig, role, 'Deleted', executor?.id);
      }

      if (antiNukeConfig?.enabled) {
        await RoleState.create({
          guildId: role.guild.id,
          roleId: role.id,
          name: role.name,
          color: role.color,
          hoist: role.hoist,
          position: role.position,
          permissions: role.permissions.bitfield.toString(),
          mentionable: role.mentionable,
          icon: role.icon,
          unicodeEmoji: role.unicodeEmoji,
          deletedBy: executor?.id
        });
      }
    } catch (error) {
      console.error('Error in roleDelete event:', error);
    }
  }
};
