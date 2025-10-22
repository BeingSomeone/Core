import { PermissionFlagsBits, EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';
import VoiceMasterConfig from '../database/models/VoiceMasterConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export async function handleVCButtons(interaction, params) {
  const [action, channelId] = params;
  const member = interaction.member;
  const guild = interaction.guild;
  
  // Get VC config
  const config = await VoiceMasterConfig.findOne({ guildId: guild.id });
  if (!config) {
    return interaction.reply({ 
      content: `${emojis.error} VoiceMaster is not configured on this server.`, 
      ephemeral: true 
    });
  }
  
  // Find the VC
  const vcData = config.activeChannels.find(ch => ch.channelId === channelId);
  if (!vcData) {
    return interaction.reply({ 
      content: `${emojis.error} This voice channel no longer exists.`, 
      ephemeral: true 
    });
  }
  
  // Check ownership
  if (vcData.ownerId !== member.id) {
    return interaction.reply({ 
      content: `${emojis.error} Only the VC owner can use these controls.`, 
      ephemeral: true 
    });
  }
  
  const channel = guild.channels.cache.get(channelId);
  if (!channel) {
    return interaction.reply({ 
      content: `${emojis.error} Channel not found.`, 
      ephemeral: true 
    });
  }
  
  // Route to appropriate handler
  switch(action) {
    case 'rename':
      await handleRename(interaction, channel);
      break;
    case 'limit':
      await handleLimit(interaction, channel);
      break;
    case 'removelimit':
      await handleRemoveLimit(interaction, channel);
      break;
    case 'lock':
      await handleLock(interaction, channel);
      break;
    case 'unlock':
      await handleUnlock(interaction, channel);
      break;
    case 'hide':
      await handleHide(interaction, channel);
      break;
    case 'unhide':
      await handleUnhide(interaction, channel);
      break;
    case 'claim':
      await handleClaim(interaction, channel, vcData, config);
      break;
    case 'adduser':
      await handleAddUser(interaction, channel);
      break;
    case 'removeuser':
      await handleRemoveUser(interaction, channel);
      break;
    case 'kickuser':
      await handleKickUser(interaction, channel);
      break;
    case 'banuser':
      await handleBanUser(interaction, channel, vcData, config);
      break;
    default:
      await interaction.reply({ 
        content: `${emojis.error} Unknown action.`, 
        ephemeral: true 
      });
  }
}

async function handleRename(interaction, channel) {
  const modal = new ModalBuilder()
    .setCustomId(`vcmodal_rename_${channel.id}`)
    .setTitle('Rename Voice Channel');
  
  const nameInput = new TextInputBuilder()
    .setCustomId('vcname')
    .setLabel('New Channel Name')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100)
    .setPlaceholder('Enter new channel name');
  
  const row = new ActionRowBuilder().addComponents(nameInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function handleLimit(interaction, channel) {
  const modal = new ModalBuilder()
    .setCustomId(`vcmodal_limit_${channel.id}`)
    .setTitle('Set User Limit');
  
  const limitInput = new TextInputBuilder()
    .setCustomId('vclimit')
    .setLabel('User Limit (2-99)')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(2)
    .setPlaceholder('Enter number (2-99)');
  
  const row = new ActionRowBuilder().addComponents(limitInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function handleRemoveLimit(interaction, channel) {
  try {
    await channel.setUserLimit(0);
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} User limit removed from ${channel.name}!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC limit removed: ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to remove limit: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleLock(interaction, channel) {
  try {
    await channel.permissionOverwrites.edit(interaction.guild.id, {
      Connect: false
    });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.lock} ${channel.name} is now locked!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC locked: ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to lock channel: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleUnlock(interaction, channel) {
  try {
    await channel.permissionOverwrites.edit(interaction.guild.id, {
      Connect: null
    });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.unlock} ${channel.name} is now unlocked!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC unlocked: ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to unlock channel: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleHide(interaction, channel) {
  try {
    await channel.permissionOverwrites.edit(interaction.guild.id, {
      ViewChannel: false
    });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} ${channel.name} is now hidden!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC hidden: ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to hide channel: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleUnhide(interaction, channel) {
  try {
    await channel.permissionOverwrites.edit(interaction.guild.id, {
      ViewChannel: null
    });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} ${channel.name} is now visible!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC unhidden: ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to unhide channel: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleClaim(interaction, channel, vcData, config) {
  try {
    // Check if current owner is still in the VC
    const currentOwner = channel.members.get(vcData.ownerId);
    if (currentOwner) {
      return interaction.reply({ 
        content: `${emojis.error} The current owner is still in the voice channel.`, 
        ephemeral: true 
      });
    }
    
    // Transfer ownership
    vcData.ownerId = interaction.user.id;
    await config.save();
    
    await channel.permissionOverwrites.edit(interaction.user.id, {
      ManageChannels: true,
      MoveMembers: true
    });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.crown} You are now the owner of ${channel.name}!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC ownership claimed: ${channel.name} by ${interaction.user.tag}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to claim ownership: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleAddUser(interaction, channel) {
  const modal = new ModalBuilder()
    .setCustomId(`vcmodal_adduser_${channel.id}`)
    .setTitle('Add User to VC');
  
  const userInput = new TextInputBuilder()
    .setCustomId('vcuser')
    .setLabel('User ID or @mention')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Enter user ID or @mention');
  
  const row = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function handleRemoveUser(interaction, channel) {
  const modal = new ModalBuilder()
    .setCustomId(`vcmodal_removeuser_${channel.id}`)
    .setTitle('Remove User Access');
  
  const userInput = new TextInputBuilder()
    .setCustomId('vcuser')
    .setLabel('User ID or @mention')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Enter user ID or @mention');
  
  const row = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function handleKickUser(interaction, channel) {
  const modal = new ModalBuilder()
    .setCustomId(`vcmodal_kickuser_${channel.id}`)
    .setTitle('Kick User from VC');
  
  const userInput = new TextInputBuilder()
    .setCustomId('vcuser')
    .setLabel('User ID or @mention')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Enter user ID or @mention');
  
  const row = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

async function handleBanUser(interaction, channel, vcData, config) {
  const modal = new ModalBuilder()
    .setCustomId(`vcmodal_banuser_${channel.id}`)
    .setTitle('Ban User from VC');
  
  const userInput = new TextInputBuilder()
    .setCustomId('vcuser')
    .setLabel('User ID or @mention')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Enter user ID or @mention');
  
  const row = new ActionRowBuilder().addComponents(userInput);
  modal.addComponents(row);
  
  await interaction.showModal(modal);
}

// Modal handlers
export async function handleVCModals(interaction, params) {
  const [action, channelId] = params;
  const guild = interaction.guild;
  
  const config = await VoiceMasterConfig.findOne({ guildId: guild.id });
  if (!config) {
    return interaction.reply({ 
      content: `${emojis.error} VoiceMaster is not configured.`, 
      ephemeral: true 
    });
  }
  
  const vcData = config.activeChannels.find(ch => ch.channelId === channelId);
  if (!vcData || vcData.ownerId !== interaction.user.id) {
    return interaction.reply({ 
      content: `${emojis.error} You don't have permission to do this.`, 
      ephemeral: true 
    });
  }
  
  const channel = guild.channels.cache.get(channelId);
  if (!channel) {
    return interaction.reply({ 
      content: `${emojis.error} Channel not found.`, 
      ephemeral: true 
    });
  }
  
  switch(action) {
    case 'rename':
      await handleRenameModal(interaction, channel);
      break;
    case 'limit':
      await handleLimitModal(interaction, channel);
      break;
    case 'adduser':
      await handleAddUserModal(interaction, channel);
      break;
    case 'removeuser':
      await handleRemoveUserModal(interaction, channel);
      break;
    case 'kickuser':
      await handleKickUserModal(interaction, channel);
      break;
    case 'banuser':
      await handleBanUserModal(interaction, channel, vcData, config);
      break;
  }
}

async function handleRenameModal(interaction, channel) {
  try {
    const newName = interaction.fields.getTextInputValue('vcname');
    
    await channel.setName(newName);
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} Channel renamed to **${newName}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC renamed: ${channel.name} -> ${newName}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to rename: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleLimitModal(interaction, channel) {
  try {
    const limitStr = interaction.fields.getTextInputValue('vclimit');
    const limit = parseInt(limitStr);
    
    if (isNaN(limit) || limit < 0 || limit > 99) {
      return interaction.reply({ 
        content: `${emojis.error} Please enter a valid number between 2 and 99.`, 
        ephemeral: true 
      });
    }
    
    await channel.setUserLimit(limit);
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} User limit set to **${limit}**!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`VC limit set: ${channel.name} -> ${limit}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to set limit: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleAddUserModal(interaction, channel) {
  try {
    const userInput = interaction.fields.getTextInputValue('vcuser');
    const userId = userInput.replace(/[<@!>]/g, '');
    
    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!member) {
      return interaction.reply({ 
        content: `${emojis.error} User not found.`, 
        ephemeral: true 
      });
    }
    
    await channel.permissionOverwrites.edit(userId, {
      Connect: true,
      ViewChannel: true
    });
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} ${member.user.tag} can now join ${channel.name}!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`User added to VC: ${member.user.tag} -> ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to add user: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleRemoveUserModal(interaction, channel) {
  try {
    const userInput = interaction.fields.getTextInputValue('vcuser');
    const userId = userInput.replace(/[<@!>]/g, '');
    
    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!member) {
      return interaction.reply({ 
        content: `${emojis.error} User not found.`, 
        ephemeral: true 
      });
    }
    
    await channel.permissionOverwrites.delete(userId);
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} Removed ${member.user.tag}'s access to ${channel.name}!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`User removed from VC: ${member.user.tag} -> ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to remove user: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleKickUserModal(interaction, channel) {
  try {
    const userInput = interaction.fields.getTextInputValue('vcuser');
    const userId = userInput.replace(/[<@!>]/g, '');
    
    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!member) {
      return interaction.reply({ 
        content: `${emojis.error} User not found.`, 
        ephemeral: true 
      });
    }
    
    // Check if user is in the VC
    if (!channel.members.has(userId)) {
      return interaction.reply({ 
        content: `${emojis.error} User is not in the voice channel.`, 
        ephemeral: true 
      });
    }
    
    await member.voice.disconnect('Kicked from VC');
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} Kicked ${member.user.tag} from ${channel.name}!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`User kicked from VC: ${member.user.tag} -> ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to kick user: ${error.message}`, 
      ephemeral: true 
    });
  }
}

async function handleBanUserModal(interaction, channel, vcData, config) {
  try {
    const userInput = interaction.fields.getTextInputValue('vcuser');
    const userId = userInput.replace(/[<@!>]/g, '');
    
    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!member) {
      return interaction.reply({ 
        content: `${emojis.error} User not found.`, 
        ephemeral: true 
      });
    }
    
    // Add to banned list
    if (!vcData.bannedUsers.includes(userId)) {
      vcData.bannedUsers.push(userId);
      await config.save();
    }
    
    // Remove permissions and disconnect if in VC
    await channel.permissionOverwrites.edit(userId, {
      Connect: false,
      ViewChannel: false
    });
    
    if (channel.members.has(userId)) {
      await member.voice.disconnect('Banned from VC');
    }
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.ban} Banned ${member.user.tag} from ${channel.name}!`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`User banned from VC: ${member.user.tag} -> ${channel.name}`);
  } catch (error) {
    await interaction.reply({ 
      content: `${emojis.error} Failed to ban user: ${error.message}`, 
      ephemeral: true 
    });
  }
}
