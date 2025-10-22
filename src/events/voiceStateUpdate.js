import { ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import VoiceMasterConfig from '../database/models/VoiceMasterConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export default {
  name: 'voiceStateUpdate',
  async execute(client, oldState, newState) {
    try {
      // Handle joining voice channel
      if (!oldState.channel && newState.channel) {
        await handleVoiceJoin(newState);
      }
      
      // Handle leaving voice channel
      if (oldState.channel && !newState.channel) {
        await handleVoiceLeave(oldState);
      }
      
      // Handle switching channels
      if (oldState.channel && newState.channel && oldState.channel.id !== newState.channel.id) {
        await handleVoiceLeave(oldState);
        await handleVoiceJoin(newState);
      }
    } catch (error) {
      logger.error(`VoiceState update error: ${error.message}`);
    }
  }
};

async function handleVoiceJoin(voiceState) {
  const config = await VoiceMasterConfig.findOne({ guildId: voiceState.guild.id });
  
  if (!config || !config.enabled || !config.joinChannelId) return;
  
  // Check if user joined the join-to-create channel
  if (voiceState.channel.id === config.joinChannelId) {
    await createTempVC(voiceState, config);
  }
}

async function createTempVC(voiceState, config) {
  try {
    const member = voiceState.member;
    const guild = voiceState.guild;
    
    // Check if user already has a VC
    const existingVC = config.activeChannels.find(ch => ch.ownerId === member.id);
    if (existingVC) {
      const channel = guild.channels.cache.get(existingVC.channelId);
      if (channel) {
        // Move user to their existing VC
        await member.voice.setChannel(channel);
        return;
      }
    }
    
    // Create new temp VC
    const vcName = `${member.user.username}'s VC`;
    const tempVC = await guild.channels.create({
      name: vcName,
      type: ChannelType.GuildVoice,
      parent: voiceState.channel.parent,
      permissionOverwrites: [
        {
          id: member.id,
          allow: [
            PermissionFlagsBits.ManageChannels,
            PermissionFlagsBits.MoveMembers,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak
          ]
        },
        {
          id: guild.id,
          allow: [PermissionFlagsBits.Connect, PermissionFlagsBits.Speak]
        }
      ]
    });
    
    // Move user to the new VC
    await member.voice.setChannel(tempVC);
    
    // Add to database
    config.activeChannels.push({
      channelId: tempVC.id,
      ownerId: member.id,
      createdAt: new Date(),
      bannedUsers: []
    });
    await config.save();
    
    // Send control panel to user
    await sendVCControlPanel(member, tempVC);
    
    logger.info(`Created temp VC for ${member.user.tag} in ${guild.name}`);
  } catch (error) {
    logger.error(`Failed to create temp VC: ${error.message}`);
  }
}

async function handleVoiceLeave(voiceState) {
  const config = await VoiceMasterConfig.findOne({ guildId: voiceState.guild.id });
  
  if (!config || !config.enabled) return;
  
  // Check if the channel is a temp VC
  const vcData = config.activeChannels.find(ch => ch.channelId === voiceState.channel.id);
  
  if (vcData) {
    // Check if channel is now empty
    if (voiceState.channel.members.size === 0) {
      await deleteTempVC(voiceState.channel, config, vcData);
    }
  }
}

async function deleteTempVC(channel, config, vcData) {
  try {
    // Delete the channel
    await channel.delete('Temp VC empty');
    
    // Remove from database
    config.activeChannels = config.activeChannels.filter(ch => ch.channelId !== channel.id);
    await config.save();
    
    logger.info(`Deleted temp VC: ${channel.name}`);
  } catch (error) {
    logger.error(`Failed to delete temp VC: ${error.message}`);
  }
}

async function sendVCControlPanel(member, channel) {
  try {
    const embed = new EmbedBuilder()
      .setColor(colors.utility)
      .setTitle(`${emojis.voice} Voice Channel Control Panel`)
      .setDescription(`You are now the owner of **${channel.name}**\n\nUse the buttons below to manage your voice channel.`)
      .addFields(
        { name: `${emojis.user} Owner`, value: member.toString(), inline: true },
        { name: `${emojis.channel} Channel`, value: channel.toString(), inline: true }
      )
      .setFooter({ text: 'Your VC will be deleted when everyone leaves' })
      .setTimestamp();
    
    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`vc_rename_${channel.id}`)
        .setLabel('Rename')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('✏️'),
      new ButtonBuilder()
        .setCustomId(`vc_limit_${channel.id}`)
        .setLabel('Set Limit')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('👥'),
      new ButtonBuilder()
        .setCustomId(`vc_removelimit_${channel.id}`)
        .setLabel('Remove Limit')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('∞'),
      new ButtonBuilder()
        .setCustomId(`vc_lock_${channel.id}`)
        .setLabel('Lock')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('🔒')
    );
    
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`vc_unlock_${channel.id}`)
        .setLabel('Unlock')
        .setStyle(ButtonStyle.Success)
        .setEmoji('🔓'),
      new ButtonBuilder()
        .setCustomId(`vc_hide_${channel.id}`)
        .setLabel('Hide')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('👁️'),
      new ButtonBuilder()
        .setCustomId(`vc_unhide_${channel.id}`)
        .setLabel('Unhide')
        .setStyle(ButtonStyle.Secondary)
        .setEmoji('👁️‍🗨️'),
      new ButtonBuilder()
        .setCustomId(`vc_claim_${channel.id}`)
        .setLabel('Claim')
        .setStyle(ButtonStyle.Success)
        .setEmoji('👑')
    );
    
    const row3 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`vc_adduser_${channel.id}`)
        .setLabel('Add User')
        .setStyle(ButtonStyle.Success)
        .setEmoji('➕'),
      new ButtonBuilder()
        .setCustomId(`vc_removeuser_${channel.id}`)
        .setLabel('Remove User')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('➖'),
      new ButtonBuilder()
        .setCustomId(`vc_kickuser_${channel.id}`)
        .setLabel('Kick User')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('👢'),
      new ButtonBuilder()
        .setCustomId(`vc_banuser_${channel.id}`)
        .setLabel('Ban User')
        .setStyle(ButtonStyle.Danger)
        .setEmoji('🔨')
    );
    
    await member.send({ embeds: [embed], components: [row1, row2, row3] }).catch(() => {
      // User has DMs disabled, that's ok
    });
  } catch (error) {
    logger.error(`Failed to send VC control panel: ${error.message}`);
  }
}
