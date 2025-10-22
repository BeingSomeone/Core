import logger from '../utils/logger.js';
import { handleLogsSelect } from './logsHandler.js';
import { createEmbed } from '../utils/embedBuilder.js';
import emojis from '../config/emojis.js';

export async function handleSelectMenu(client, interaction) {
  try {
    const customId = interaction.customId;
    const values = interaction.values;
    
    const [action, ...params] = customId.split('_');

    switch(action) {
      case 'admin':
        await handleAdminSelect(interaction, params, values);
        break;
      case 'automod':
        await handleAutomodSelect(interaction, params, values);
        break;
      case 'ticket':
        await handleTicketSelect(interaction, params, values);
        break;
      case 'selfrole':
        await handleSelfRoleSelect(interaction, params, values);
        break;
      case 'welcome':
        await handleWelcomeSelect(interaction, params, values);
        break;
      case 'logs':
        await handleLogsSelect(interaction, params, values);
        break;
      case 'help':
        await handleHelpSelect(interaction, params, values);
        break;
      case 'punishment':
        await handlePunishmentSelect(interaction, params, values);
        break;
      default:
        logger.warn(`Unknown select menu action: ${action}`);
        await interaction.reply({ 
          content: '⚠️ Unknown select menu interaction.', 
          ephemeral: true 
        });
    }
  } catch (error) {
    logger.error(`Select menu handler error: ${error.message}`);
    
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ 
        content: '❌ An error occurred while processing this selection.', 
        ephemeral: true 
      }).catch(() => {});
    }
  }
}

async function handleAdminSelect(interaction, params, values) {
  const [subAction] = params;
  
  await interaction.reply({ 
    content: `Admin ${subAction} selected: ${values.join(', ')}`, 
    ephemeral: true 
  });
}

async function handleAutomodSelect(interaction, params, values) {
  const [subAction] = params;
  
  await interaction.reply({ 
    content: `Automod ${subAction} configured: ${values.join(', ')}`, 
    ephemeral: true 
  });
}

async function handleTicketSelect(interaction, params, values) {
  const [subAction] = params;
  
  await interaction.reply({ 
    content: `Ticket category selected: ${values[0]}`, 
    ephemeral: true 
  });
}

async function handleSelfRoleSelect(interaction, params, values) {
  await interaction.reply({ 
    content: `Self-role selected: ${values.join(', ')}`, 
    ephemeral: true 
  });
}

async function handleWelcomeSelect(interaction, params, values) {
  const [subAction] = params;
  
  await interaction.reply({ 
    content: `Welcome ${subAction} selected: ${values.join(', ')}`, 
    ephemeral: true 
  });
}


async function handlePunishmentSelect(interaction, params, values) {
  const selectedPunishment = values[0];
  
  await interaction.reply({ 
    content: `Punishment set to: ${selectedPunishment}`, 
    ephemeral: true 
  });
}

async function handleHelpSelect(interaction, params, values) {
  const category = values[0] || params[0] || 'general';

  // Gather commands from the client's command collection
  const allCommands = Array.from(interaction.client.commands?.values?.() || []);
  const categoryCommands = allCommands.filter(cmd => String(cmd.category || 'utility').toLowerCase() === String(category).toLowerCase());

  const emoji = emojis[category] || emojis.info || '';
  const title = `${emoji} ${String(category).charAt(0).toUpperCase() + String(category).slice(1)} Commands`;

  let description;
  if (categoryCommands.length === 0) {
    description = `No commands found for **${category}**.`;
  } else {
    description = categoryCommands.map(cmd => {
      const name = `
\`${cmd.name}\``;
      const aliasPart = cmd.aliases && cmd.aliases.length ? ` (aliases: ${cmd.aliases.join(', ')})` : '';
      const desc = cmd.description ? ` — ${cmd.description}` : '';
      return `${name}${aliasPart}${desc}`;
    }).join('\n');
  }

  const embed = createEmbed('info', title, description)
    .setFooter({ text: `Total: ${categoryCommands.length} command(s)` });

  // Update the original help message so the menu and buttons remain
  try {
    await interaction.update({ embeds: [embed], components: interaction.message.components });
  } catch (err) {
    // If update fails (e.g., already acknowledged), fall back to a reply
    await interaction.reply({ embeds: [embed], ephemeral: true }).catch(() => {});
  }
}
