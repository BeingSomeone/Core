import { EmbedBuilder } from 'discord.js';
import GiveawayConfig from '../database/models/GiveawayConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

export async function handleGiveawayButtons(interaction, params) {
  const [subAction, giveawayId] = params;
  
  switch(subAction) {
    case 'enter':
      await enterGiveaway(interaction, giveawayId);
      break;
    case 'reroll':
      await rerollGiveaway(interaction, giveawayId);
      break;
    case 'end':
      await endGiveaway(interaction, giveawayId);
      break;
    default:
      await interaction.reply({ 
        content: `${emojis.error} Unknown giveaway action.`, 
        ephemeral: true 
      });
  }
}

async function enterGiveaway(interaction, giveawayId) {
  try {
    const config = await GiveawayConfig.findOne({ guildId: interaction.guild.id });
    const giveaway = config?.giveaways.find(g => g.messageId === giveawayId);
    
    if (!giveaway || giveaway.ended) {
      return interaction.reply({ 
        content: `${emojis.error} This giveaway has ended or doesn't exist.`, 
        ephemeral: true 
      });
    }
    
    if (giveaway.participants.includes(interaction.user.id)) {
      return interaction.reply({ 
        content: `${emojis.error} You have already entered this giveaway!`, 
        ephemeral: true 
      });
    }
    
    giveaway.participants.push(interaction.user.id);
    await config.save();
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.giveaway} You have successfully entered the giveaway!\n\n**Prize:** ${giveaway.prize}\n**Entries:** ${giveaway.participants.length}`);
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    logger.info(`User ${interaction.user.tag} entered giveaway: ${giveaway.prize}`);
  } catch (error) {
    logger.error(`Failed to enter giveaway: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to enter giveaway.`, 
      ephemeral: true 
    });
  }
}

async function rerollGiveaway(interaction, giveawayId) {
  try {
    if (!interaction.member.permissions.has('ManageGuild')) {
      return interaction.reply({ 
        content: `${emojis.error} You need Manage Server permission to reroll giveaways.`, 
        ephemeral: true 
      });
    }
    
    const config = await GiveawayConfig.findOne({ guildId: interaction.guild.id });
    const giveaway = config?.giveaways.find(g => g.messageId === giveawayId);
    
    if (!giveaway || !giveaway.ended) {
      return interaction.reply({ 
        content: `${emojis.error} This giveaway hasn't ended yet or doesn't exist.`, 
        ephemeral: true 
      });
    }
    
    if (giveaway.participants.length === 0) {
      return interaction.reply({ 
        content: `${emojis.error} No participants to reroll.`, 
        ephemeral: true 
      });
    }
    
    // Pick new random winners
    const newWinners = [];
    const participantsCopy = [...giveaway.participants];
    
    for (let i = 0; i < Math.min(giveaway.winnerCount, participantsCopy.length); i++) {
      const randomIndex = Math.floor(Math.random() * participantsCopy.length);
      newWinners.push(participantsCopy[randomIndex]);
      participantsCopy.splice(randomIndex, 1);
    }
    
    const winnerMentions = newWinners.map(id => `<@${id}>`).join(', ');
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setTitle(`${emojis.giveaway} Giveaway Rerolled!`)
      .setDescription(`**New Winner(s):** ${winnerMentions}\n**Prize:** ${giveaway.prize}`)
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
    logger.info(`Giveaway rerolled: ${giveaway.prize} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to reroll giveaway: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to reroll giveaway.`, 
      ephemeral: true 
    });
  }
}

async function endGiveaway(interaction, giveawayId) {
  try {
    if (!interaction.member.permissions.has('ManageGuild')) {
      return interaction.reply({ 
        content: `${emojis.error} You need Manage Server permission to end giveaways.`, 
        ephemeral: true 
      });
    }
    
    const config = await GiveawayConfig.findOne({ guildId: interaction.guild.id });
    const giveaway = config?.giveaways.find(g => g.messageId === giveawayId);
    
    if (!giveaway || giveaway.ended) {
      return interaction.reply({ 
        content: `${emojis.error} This giveaway has already ended or doesn't exist.`, 
        ephemeral: true 
      });
    }
    
    if (giveaway.participants.length === 0) {
      giveaway.ended = true;
      await config.save();
      
      return interaction.reply({ 
        content: `${emojis.error} Giveaway ended with no participants.`, 
        ephemeral: true 
      });
    }
    
    // Pick random winners
    const winners = [];
    const participantsCopy = [...giveaway.participants];
    
    for (let i = 0; i < Math.min(giveaway.winnerCount, participantsCopy.length); i++) {
      const randomIndex = Math.floor(Math.random() * participantsCopy.length);
      winners.push(participantsCopy[randomIndex]);
      participantsCopy.splice(randomIndex, 1);
    }
    
    giveaway.ended = true;
    giveaway.winners = winners;
    await config.save();
    
    const winnerMentions = winners.map(id => `<@${id}>`).join(', ');
    
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setTitle(`${emojis.giveaway} Giveaway Ended!`)
      .setDescription(`**Winner(s):** ${winnerMentions}\n**Prize:** ${giveaway.prize}\n\nCongratulations!`)
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
    logger.info(`Giveaway ended: ${giveaway.prize} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to end giveaway: ${error.message}`);
    await interaction.reply({ 
      content: `${emojis.error} Failed to end giveaway.`, 
      ephemeral: true 
    });
  }
}
