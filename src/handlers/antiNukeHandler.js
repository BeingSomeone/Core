import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } from 'discord.js';
import AntiNukeConfig from '../database/models/AntiNukeConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export async function handleAntiNukeButtons(interaction, params) {
  const [subAction] = params;
  const guild = interaction.guild;
  const member = interaction.member;
  
  // Check permissions
  if (!member.permissions.has('Administrator')) {
    return interaction.reply({ 
      content: `${emojis.error} You need Administrator permission to manage anti-nuke.`, 
      ephemeral: true 
    });
  }
  
  switch(subAction) {
    case 'enable':
      await enableAntiNuke(interaction);
      break;
    case 'disable':
      await disableAntiNuke(interaction);
      break;
    case 'whitelist':
      await showWhitelistOptions(interaction);
      break;
    case 'settings':
      await showAntiNukeSettings(interaction);
      break;
    default:
      await interaction.reply({ 
        content: `${emojis.error} Unknown anti-nuke action.`, 
        ephemeral: true 
      });
  }
}

async function enableAntiNuke(interaction) {
  try {
    const config = await AntiNukeConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        enabled: true,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.shield} Anti-Nuke protection has been **enabled**!\n\nYour server is now protected against:
• Mass channel deletion/creation
• Mass role deletion/creation
• Mass bans/kicks
• Webhook abuse\n\nConfigure settings and whitelist using the buttons.`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.security(`Anti-nuke enabled in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to enable anti-nuke: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to enable anti-nuke.`, 
      ephemeral: true 
    });
  }
}

async function disableAntiNuke(interaction) {
  try {
    await AntiNukeConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        enabled: false,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(colors.error)
      .setDescription(`${emojis.error} Anti-Nuke protection has been **disabled**!\n\nYour server is no longer protected.`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.security(`Anti-nuke disabled in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to disable anti-nuke: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to disable anti-nuke.`, 
      ephemeral: true 
    });
  }
}

async function showWhitelistOptions(interaction) {
  const embed = new EmbedBuilder()
    .setColor(colors.utility)
    .setTitle(`${emojis.shield} Anti-Nuke Whitelist`)
    .setDescription('Whitelisted users are immune to anti-nuke actions.\n\nUse the select menu to manage the whitelist.');
  
  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('antinuke_whitelist_action')
    .setPlaceholder('Select whitelist action')
    .addOptions([
      {
        label: 'Add User to Whitelist',
        value: 'add',
        emoji: '➕'
      },
      {
        label: 'Remove User from Whitelist',
        value: 'remove',
        emoji: '➖'
      },
      {
        label: 'View Whitelist',
        value: 'view',
        emoji: '📋'
      }
    ]);
  
  const row = new ActionRowBuilder().addComponents(selectMenu);
  
  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function showAntiNukeSettings(interaction) {
  try {
    const config = await AntiNukeConfig.findOne({ guildId: interaction.guild.id });
    
    const embed = new EmbedBuilder()
      .setColor(colors.utility)
      .setTitle(`${emojis.shield} Anti-Nuke Settings`)
      .setDescription(`Current anti-nuke configuration for **${interaction.guild.name}**`)
      .addFields(
        { name: 'Status', value: config?.enabled ? `${emojis.success} Enabled` : `${emojis.error} Disabled`, inline: true },
        { name: 'Whitelisted Users', value: `${config?.whitelist?.length || 0}`, inline: true },
        { name: 'Protection Level', value: 'Maximum', inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
  } catch (error) {
    logger.error(`Failed to show anti-nuke settings: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to fetch settings.`, 
      ephemeral: true 
    });
  }
}
