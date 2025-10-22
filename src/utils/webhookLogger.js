import { WebhookClient, EmbedBuilder } from 'discord.js';
import emojis from '../config/emojis.js';
import colors from '../config/colors.js';

export async function sendWebhookLog(webhookUrl, embed) {
  if (!webhookUrl) return;
  
  try {
    const webhook = new WebhookClient({ url: webhookUrl });
    await webhook.send({ embeds: [embed] });
  } catch (error) {
    console.error('Failed to send webhook log:', error.message);
  }
}

export function createLogEmbed(type, title, description, color = colors.info) {
  return new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp();
}

export async function logChannelEvent(guild, config, channelId, action, executor) {
  if (!config.channelLogs) return;
  
  const channel = guild.channels.cache.get(channelId);
  const channelName = channel?.name || 'Unknown Channel';
  
  const embed = createLogEmbed(
    'channel',
    `${emojis.channel} Channel ${action}`,
    `**Channel:** ${channelName} (${channelId})\n` +
    `**Action:** ${action}\n` +
    `**Executor:** ${executor ? `<@${executor}>` : 'Unknown'}`,
    action === 'Created' ? colors.success : colors.error
  );
  
  const logChannel = guild.channels.cache.get(config.channelLogs);
  if (logChannel?.isTextBased()) {
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  }
}

export async function logMemberEvent(guild, config, member, action, executor) {
  if (!config.memberLogs) return;
  
  const embed = createLogEmbed(
    'member',
    `${emojis.user} Member ${action}`,
    `**Member:** ${member.user.tag} (${member.id})\n` +
    `**Action:** ${action}\n` +
    `**Executor:** ${executor ? `<@${executor}>` : 'Unknown'}`,
    action === 'Joined' ? colors.success : colors.error
  );
  
  const logChannel = guild.channels.cache.get(config.memberLogs);
  if (logChannel?.isTextBased()) {
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  }
}

export async function logModAction(guild, config, action, target, moderator, reason) {
  if (!config.modLogs) return;
  
  const embed = createLogEmbed(
    'moderation',
    `${emojis.mod} Moderation Action`,
    `**Action:** ${action}\n` +
    `**Target:** ${target}\n` +
    `**Moderator:** <@${moderator}>\n` +
    `**Reason:** ${reason || 'No reason provided'}`,
    colors.warning
  );
  
  const logChannel = guild.channels.cache.get(config.modLogs);
  if (logChannel?.isTextBased()) {
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  }
}

export async function logRoleEvent(guild, config, role, action, executor) {
  if (!config.roleLogs) return;
  
  const embed = createLogEmbed(
    'role',
    `${emojis.role} Role ${action}`,
    `**Role:** ${role.name} (${role.id})\n` +
    `**Action:** ${action}\n` +
    `**Executor:** ${executor ? `<@${executor}>` : 'Unknown'}`,
    action === 'Created' ? colors.success : colors.error
  );
  
  const logChannel = guild.channels.cache.get(config.roleLogs);
  if (logChannel?.isTextBased()) {
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  }
}

export async function logMessageEvent(guild, config, message, action) {
  if (!config.messageLogs) return;
  
  const embed = createLogEmbed(
    'message',
    `${emojis.mail} Message ${action}`,
    `**Author:** ${message.author.tag} (${message.author.id})\n` +
    `**Channel:** <#${message.channel.id}>\n` +
    `**Content:** ${message.content.slice(0, 1000)}`,
    colors.info
  );
  
  const logChannel = guild.channels.cache.get(config.messageLogs);
  if (logChannel?.isTextBased()) {
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  }
}

export default {
  sendWebhookLog,
  createLogEmbed,
  logChannelEvent,
  logMemberEvent,
  logModAction,
  logRoleEvent,
  logMessageEvent
};
