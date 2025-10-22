import { AuditLogEvent } from 'discord.js';
import { logChannelEvent } from '../utils/webhookLogger.js';
import LogsConfig from '../database/models/LogsConfig.js';
import ChannelState from '../database/models/ChannelState.js';
import AntiNukeConfig from '../database/models/AntiNukeConfig.js';

export default {
  name: 'channelDelete',
  async execute(client, channel) {
    if (!channel.guild) return;

    try {
      const logsConfig = await LogsConfig.findOne({ guildId: channel.guild.id });
      const antiNukeConfig = await AntiNukeConfig.findOne({ guildId: channel.guild.id });

      const auditLogs = await channel.guild.fetchAuditLogs({
        type: AuditLogEvent.ChannelDelete,
        limit: 1
      });

      const deleteLog = auditLogs.entries.first();
      const executor = deleteLog?.executor;

      if (logsConfig) {
        await logChannelEvent(channel.guild, logsConfig, channel.id, 'Deleted', executor?.id);
      }

      if (antiNukeConfig?.enabled) {
        const channelState = await ChannelState.create({
          guildId: channel.guild.id,
          channelId: channel.id,
          name: channel.name,
          type: channel.type,
          position: channel.position,
          topic: channel.topic,
          nsfw: channel.nsfw,
          bitrate: channel.bitrate,
          userLimit: channel.userLimit,
          rateLimitPerUser: channel.rateLimitPerUser,
          parentId: channel.parentId,
          permissionOverwrites: channel.permissionOverwrites.cache.map(overwrite => ({
            id: overwrite.id,
            type: overwrite.type,
            allow: overwrite.allow.bitfield.toString(),
            deny: overwrite.deny.bitfield.toString()
          })),
          deletedBy: executor?.id
        });
      }
    } catch (error) {
      console.error('Error in channelDelete event:', error);
    }
  }
};
