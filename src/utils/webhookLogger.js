import { WebhookClient, EmbedBuilder } from 'discord.js';
import emojis from '../config/emojis.js';
import colors from '../config/colors.js';
import LogsConfig from '../database/models/LogsConfig.js';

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

async function getOrCreateWebhook(guild, channelId, name) {
  if (!channelId) return null;
  
  try {
    const channel = guild.channels.cache.get(channelId);
    if (!channel || !channel.isTextBased()) return null;

    const webhooks = await channel.fetchWebhooks();
    let webhook = webhooks.find(w => w.name === name);

    if (!webhook) {
      webhook = await channel.createWebhook({
        name: name,
        avatar: guild.iconURL()
      });
    }

    return webhook.url;
  } catch (error) {
    console.error(`Failed to get/create webhook for ${name}:`, error.message);
    return null;
  }
}

export async function logChannelEvent(guild, config, channelId, action, executor) {
  if (!config.channelLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.channelLogs, 'Channel Logs');
  if (!webhookUrl) return;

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
  
  await sendWebhookLog(webhookUrl, embed);
}

export async function logMemberEvent(guild, config, member, action, executor) {
  if (!config.memberLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.memberLogs, 'Member Logs');
  if (!webhookUrl) return;
  
  const embed = createLogEmbed(
    'member',
    `${emojis.user} Member ${action}`,
    `**Member:** ${member.user.tag} (${member.id})\n` +
    `**Action:** ${action}\n` +
    `**Executor:** ${executor ? `<@${executor}>` : 'Unknown'}`,
    action === 'Joined' ? colors.success : colors.error
  );
  
  await sendWebhookLog(webhookUrl, embed);
}

export async function logModAction(guild, config, action, target, moderator, reason) {
  if (!config.modLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.modLogs, 'Moderation Logs');
  if (!webhookUrl) return;
  
  const embed = createLogEmbed(
    'moderation',
    `${emojis.mod} Moderation Action`,
    `**Action:** ${action}\n` +
    `**Target:** ${target}\n` +
    `**Moderator:** <@${moderator}>\n` +
    `**Reason:** ${reason || 'No reason provided'}`,
    colors.warning
  );
  
  await sendWebhookLog(webhookUrl, embed);
}

export async function logRoleEvent(guild, config, role, action, executor) {
  if (!config.roleLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.roleLogs, 'Role Logs');
  if (!webhookUrl) return;
  
  const embed = createLogEmbed(
    'role',
    `${emojis.role} Role ${action}`,
    `**Role:** ${role.name} (${role.id})\n` +
    `**Action:** ${action}\n` +
    `**Executor:** ${executor ? `<@${executor}>` : 'Unknown'}`,
    action === 'Created' ? colors.success : colors.error
  );
  
  await sendWebhookLog(webhookUrl, embed);
}

export async function logMessageEvent(guild, config, message, action) {
  if (!config.messageLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.messageLogs, 'Message Logs');
  if (!webhookUrl) return;
  
  const embed = createLogEmbed(
    'message',
    `${emojis.mail} Message ${action}`,
    `**Author:** ${message.author.tag} (${message.author.id})\n` +
    `**Channel:** <#${message.channel.id}>\n` +
    `**Content:** ${message.content.slice(0, 1000)}`,
    colors.info
  );
  
  await sendWebhookLog(webhookUrl, embed);
}

export async function logServerEvent(guild, config, action, description) {
  if (!config.serverLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.serverLogs, 'Server Logs');
  if (!webhookUrl) return;
  
  const embed = createLogEmbed(
    'server',
    `${emojis.settings} Server ${action}`,
    description,
    colors.info
  );
  
  await sendWebhookLog(webhookUrl, embed);
}

export async function logVoiceEvent(guild, config, member, action, oldChannel, newChannel) {
  if (!config.voiceLogs) return;
  
  const webhookUrl = await getOrCreateWebhook(guild, config.voiceLogs, 'Voice Logs');
  if (!webhookUrl) return;
  
  const embed = createLogEmbed(
    'voice',
    `${emojis.voice} Voice ${action}`,
    `**Member:** ${member.user.tag} (${member.id})\n` +
    `**Action:** ${action}\n` +
    `**Old Channel:** ${oldChannel?.name || 'None'}\n` +
    `**New Channel:** ${newChannel?.name || 'None'}`,
    colors.info
  );
  
  await sendWebhookLog(webhookUrl, embed);
}

export default {
  sendWebhookLog,
  createLogEmbed,
  logChannelEvent,
  logMemberEvent,
  logModAction,
  logRoleEvent,
  logMessageEvent,
  logServerEvent,
  logVoiceEvent
};
