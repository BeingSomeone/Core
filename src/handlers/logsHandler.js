import { EmbedBuilder, ChannelType, StringSelectMenuBuilder, ActionRowBuilder } from 'discord.js';
import LogsConfig from '../database/models/LogsConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export async function handleLogsButtons(interaction, params) {
  const [subAction] = params;
  
  // Check permissions
  if (!interaction.member.permissions.has('Administrator')) {
    return interaction.reply({ 
      content: `${emojis.error} You need Administrator permission to manage logs.`, 
      ephemeral: true 
    });
  }
  
  switch(subAction) {
    case 'configure':
      await showLogTypeSelector(interaction);
      break;
    case 'enable':
      await enableAllLogs(interaction);
      break;
    case 'disable':
      await disableAllLogs(interaction);
      break;
    case 'reset':
      await resetAllLogs(interaction);
      break;
    default:
      await interaction.reply({ 
        content: `${emojis.error} Unknown logs action.`, 
        ephemeral: true 
      });
  }
}

async function showLogTypeSelector(interaction) {
  const embed = new EmbedBuilder()
    .setColor(colors.utility)
    .setTitle(`${emojis.logs} Configure Logging`)
    .setDescription('Select the type of logs you want to configure:');
  
  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('logs_type_select')
    .setPlaceholder('Select log type')
    .addOptions([
      {
        label: 'Message Logs',
        value: 'message',
        description: 'Log message edits and deletions',
        emoji: '💬'
      },
      {
        label: 'Member Logs',
        value: 'member',
        description: 'Log member joins and leaves',
        emoji: '👥'
      },
      {
        label: 'Moderation Logs',
        value: 'moderation',
        description: 'Log bans, kicks, mutes',
        emoji: '⚖️'
      },
      {
        label: 'Server Logs',
        value: 'server',
        description: 'Log server settings changes',
        emoji: '⚙️'
      },
      {
        label: 'Voice Logs',
        value: 'voice',
        description: 'Log voice channel activity',
        emoji: '🔊'
      },
      {
        label: 'Role Logs',
        value: 'role',
        description: 'Log role changes',
        emoji: '🎭'
      },
      {
        label: 'Channel Logs',
        value: 'channel',
        description: 'Log channel changes',
        emoji: '📝'
      }
    ]);
  
  const row = new ActionRowBuilder().addComponents(selectMenu);
  
  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

export async function handleLogsSelect(interaction, params, values) {
  const logType = values[0];
  
  // Show channel selector for the selected log type
  const config = await LogsConfig.findOne({ guildId: interaction.guild.id });
  
  const embed = new EmbedBuilder()
    .setColor(colors.utility)
    .setTitle(`${emojis.logs} ${logType.charAt(0).toUpperCase() + logType.slice(1)} Logs`)
    .setDescription(`Please select a channel for ${logType} logs.\n\nUse the dropdown below to select a text channel.`);
  
  const channels = interaction.guild.channels.cache
    .filter(c => c.type === ChannelType.GuildText)
    .first(25);
  
  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId(`logs_channel_${logType}`)
    .setPlaceholder('Select channel')
    .addOptions(
      channels.map(channel => ({
        label: channel.name,
        value: channel.id,
        description: `Set ${logType} logs to #${channel.name}`
      }))
    );
  
  const row = new ActionRowBuilder().addComponents(selectMenu);
  
  await interaction.update({ embeds: [embed], components: [row] });
}

async function enableAllLogs(interaction) {
  try {
    await LogsConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { enabled: true },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} All logging has been **enabled**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`All logs enabled in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to enable logs: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to enable logs.`, 
      ephemeral: true 
    });
  }
}

async function disableAllLogs(interaction) {
  try {
    await LogsConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { enabled: false },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(colors.error)
      .setDescription(`${emojis.error} All logging has been **disabled**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`All logs disabled in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to disable logs: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to disable logs.`, 
      ephemeral: true 
    });
  }
}

async function resetAllLogs(interaction) {
  try {
    await LogsConfig.findOneAndDelete({ guildId: interaction.guild.id });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} All logging configuration has been **reset**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`All logs reset in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to reset logs: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to reset logs.`, 
      ephemeral: true 
    });
  }
}
