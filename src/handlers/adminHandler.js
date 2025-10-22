import { EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';
import AdminConfig from '../database/models/AdminConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export async function handleAdminButtons(interaction, params) {
  const [subAction] = params;
  const guild = interaction.guild;
  const member = interaction.member;
  
  // Check if user has admin permissions
  if (!member.permissions.has('Administrator')) {
    return interaction.reply({ 
      content: `${emojis.error} You need Administrator permission to use this.`, 
      ephemeral: true 
    });
  }
  
  switch(subAction) {
    case 'add':
      await showAddAdminModal(interaction);
      break;
    case 'remove':
      await showRemoveAdminModal(interaction);
      break;
    case 'list':
      await showAdminList(interaction);
      break;
    case 'reset':
      await resetAdmins(interaction);
      break;
    default:
      await interaction.reply({ 
        content: `${emojis.error} Unknown admin action.`, 
        ephemeral: true 
      });
  }
}

async function showAddAdminModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('adminmodal_add')
    .setTitle('Add Server Admin');
  
  const userInput = new TextInputBuilder()
    .setCustomId('adminuser')
    .setLabel('User ID or @mention')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Enter user ID or @mention');
  
  const row = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function showRemoveAdminModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('adminmodal_remove')
    .setTitle('Remove Server Admin');
  
  const userInput = new TextInputBuilder()
    .setCustomId('adminuser')
    .setLabel('User ID or @mention')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Enter user ID or @mention');
  
  const row = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function showAdminList(interaction) {
  try {
    const config = await AdminConfig.findOne({ guildId: interaction.guild.id });
    
    if (!config || config.admins.length === 0) {
      return interaction.reply({ 
        content: `${emojis.info} No server admins configured.`, 
        ephemeral: true 
      });
    }
    
    const adminList = config.admins.map((adminId, index) => {
      const member = interaction.guild.members.cache.get(adminId);
      return `${index + 1}. ${member ? member.user.tag : `<@${adminId}>`} (${adminId})`;
    }).join('\n');
    
    const embed = new EmbedBuilder()
      .setColor(colors.utility)
      .setTitle(`${emojis.admin} Server Admins`)
      .setDescription(adminList || 'No admins found')
      .setFooter({ text: `Total: ${config.admins.length}` })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
  } catch (error) {
    logger.error(`Failed to show admin list: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to fetch admin list.`, 
      ephemeral: true 
    });
  }
}

async function resetAdmins(interaction) {
  try {
    await AdminConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { admins: [] },
      { upsert: true, new: true }
    );
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} All server admins have been reset!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Admin list reset in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to reset admins: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to reset admins.`, 
      ephemeral: true 
    });
  }
}

export async function handleAdminModals(interaction, params) {
  const [subAction] = params;
  
  switch(subAction) {
    case 'add':
      await addAdmin(interaction);
      break;
    case 'remove':
      await removeAdmin(interaction);
      break;
  }
}

async function addAdmin(interaction) {
  try {
    const userInput = interaction.fields.getTextInputValue('adminuser');
    const userId = userInput.replace(/[<@!>]/g, '');
    
    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!member) {
      return interaction.reply({ 
        content: `${emojis.error} User not found.`, 
        ephemeral: true 
      });
    }
    
    let config = await AdminConfig.findOne({ guildId: interaction.guild.id });
    if (!config) {
      config = new AdminConfig({ guildId: interaction.guild.id, admins: [] });
    }
    
    if (config.admins.includes(userId)) {
      return interaction.reply({ 
        content: `${emojis.error} ${member.user.tag} is already a server admin.`, 
        ephemeral: true 
      });
    }
    
    config.admins.push(userId);
    await config.save();
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} Added ${member.user.tag} as a server admin!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Admin added: ${member.user.tag} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to add admin: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to add admin.`, 
      ephemeral: true 
    });
  }
}

async function removeAdmin(interaction) {
  try {
    const userInput = interaction.fields.getTextInputValue('adminuser');
    const userId = userInput.replace(/[<@!>]/g, '');
    
    const config = await AdminConfig.findOne({ guildId: interaction.guild.id });
    if (!config || !config.admins.includes(userId)) {
      return interaction.reply({ 
        content: `${emojis.error} This user is not a server admin.`, 
        ephemeral: true 
      });
    }
    
    config.admins = config.admins.filter(id => id !== userId);
    await config.save();
    
    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    const userTag = member ? member.user.tag : userId;
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} Removed ${userTag} from server admins!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`Admin removed: ${userTag} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to remove admin: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to remove admin.`, 
      ephemeral: true 
    });
  }
}
