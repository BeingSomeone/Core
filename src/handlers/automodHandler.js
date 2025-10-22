import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } from 'discord.js';
import AutomodConfig from '../database/models/AutomodConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export async function handleAutomodButtons(interaction, params) {
  const [subAction, ...extra] = params;
  const guild = interaction.guild;
  const member = interaction.member;
  
  // Check permissions
  if (!member.permissions.has('Administrator')) {
    return interaction.reply({ 
      content: `${emojis.error} You need Administrator permission to manage auto-moderation.`, 
      ephemeral: true 
    });
  }
  
  switch(subAction) {
    case 'antispam':
      await toggleAntiSpam(interaction);
      break;
    case 'antilink':
      await toggleAntiLink(interaction);
      break;
    case 'badwords':
      await toggleBadWords(interaction);
      break;
    case 'anticaps':
      await toggleAntiCaps(interaction);
      break;
    case 'antizalgo':
      await toggleAntiZalgo(interaction);
      break;
    case 'settings':
      await showAutomodSettings(interaction);
      break;
    default:
      await interaction.reply({ 
        content: `${emojis.error} Unknown auto-mod action.`, 
        ephemeral: true 
      });
  }
}

async function toggleAntiSpam(interaction) {
  try {
    const config = await AutomodConfig.findOne({ guildId: interaction.guild.id });
    const newState = !config?.antiSpam?.enabled;
    
    await AutomodConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        'antiSpam.enabled': newState,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(newState ? colors.success : colors.error)
      .setDescription(`${newState ? emojis.success : emojis.error} Anti-Spam is now **${newState ? 'enabled' : 'disabled'}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Anti-spam ${newState ? 'enabled' : 'disabled'} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to toggle anti-spam: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to toggle anti-spam.`, 
      ephemeral: true 
    });
  }
}

async function toggleAntiLink(interaction) {
  try {
    const config = await AutomodConfig.findOne({ guildId: interaction.guild.id });
    const newState = !config?.antiLink?.enabled;
    
    await AutomodConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        'antiLink.enabled': newState,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(newState ? colors.success : colors.error)
      .setDescription(`${newState ? emojis.success : emojis.error} Anti-Link is now **${newState ? 'enabled' : 'disabled'}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Anti-link ${newState ? 'enabled' : 'disabled'} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to toggle anti-link: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to toggle anti-link.`, 
      ephemeral: true 
    });
  }
}

async function toggleBadWords(interaction) {
  try {
    const config = await AutomodConfig.findOne({ guildId: interaction.guild.id });
    const newState = !config?.badWords?.enabled;
    
    await AutomodConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        'badWords.enabled': newState,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(newState ? colors.success : colors.error)
      .setDescription(`${newState ? emojis.success : emojis.error} Bad Words Filter is now **${newState ? 'enabled' : 'disabled'}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Bad words filter ${newState ? 'enabled' : 'disabled'} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to toggle bad words: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to toggle bad words filter.`, 
      ephemeral: true 
    });
  }
}

async function toggleAntiCaps(interaction) {
  try {
    const config = await AutomodConfig.findOne({ guildId: interaction.guild.id });
    const newState = !config?.antiCaps?.enabled;
    
    await AutomodConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        'antiCaps.enabled': newState,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(newState ? colors.success : colors.error)
      .setDescription(`${newState ? emojis.success : emojis.error} Anti-Caps is now **${newState ? 'enabled' : 'disabled'}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Anti-caps ${newState ? 'enabled' : 'disabled'} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to toggle anti-caps: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to toggle anti-caps.`, 
      ephemeral: true 
    });
  }
}

async function toggleAntiZalgo(interaction) {
  try {
    const config = await AutomodConfig.findOne({ guildId: interaction.guild.id });
    const newState = !config?.antiZalgo?.enabled;
    
    await AutomodConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { 
        'antiZalgo.enabled': newState,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(newState ? colors.success : colors.error)
      .setDescription(`${newState ? emojis.success : emojis.error} Anti-Zalgo is now **${newState ? 'enabled' : 'disabled'}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Anti-zalgo ${newState ? 'enabled' : 'disabled'} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to toggle anti-zalgo: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to toggle anti-zalgo.`, 
      ephemeral: true 
    });
  }
}

async function showAutomodSettings(interaction) {
  try {
    const config = await AutomodConfig.findOne({ guildId: interaction.guild.id });
    
    const embed = new EmbedBuilder()
      .setColor(colors.utility)
      .setTitle(`${emojis.shield} Auto-Moderation Settings`)
      .setDescription(`Current auto-moderation configuration for **${interaction.guild.name}**`)
      .addFields(
        { name: 'Anti-Spam', value: config?.antiSpam?.enabled ? `${emojis.success} Enabled` : `${emojis.error} Disabled`, inline: true },
        { name: 'Anti-Link', value: config?.antiLink?.enabled ? `${emojis.success} Enabled` : `${emojis.error} Disabled`, inline: true },
        { name: 'Bad Words', value: config?.badWords?.enabled ? `${emojis.success} Enabled` : `${emojis.error} Disabled`, inline: true },
        { name: 'Anti-Caps', value: config?.antiCaps?.enabled ? `${emojis.success} Enabled` : `${emojis.error} Disabled`, inline: true },
        { name: 'Anti-Zalgo', value: config?.antiZalgo?.enabled ? `${emojis.success} Enabled` : `${emojis.error} Disabled`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
  } catch (error) {
    logger.error(`Failed to show automod settings: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to fetch settings.`, 
      ephemeral: true 
    });
  }
}
