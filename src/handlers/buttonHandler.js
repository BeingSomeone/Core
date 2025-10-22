import logger from '../utils/logger.js';
import { handleVCButtons } from './voiceMasterHandler.js';
import { handleAdminButtons } from './adminHandler.js';
import { handleAntiNukeButtons } from './antiNukeHandler.js';
import { handleAutomodButtons } from './automodHandler.js';
import { handleTicketButtons } from './ticketHandler.js';
import { handleGiveawayButtons } from './giveawayHandler.js';
import { handleLogsButtons } from './logsHandler.js';

export async function handleButton(client, interaction) {
  let customId;
  let action;
  let params;

  try {
    customId = interaction.customId;
    
    [action, ...params] = customId.split('_');

    switch(action) {
      case 'help':
        await handleHelpButtons(interaction, params);
        break;
      case 'admin':
        await handleAdminButtons(interaction, params);
        break;
      case 'antinuke':
        await handleAntiNukeButtons(interaction, params);
        break;
      case 'automod':
        await handleAutomodButtons(interaction, params);
        break;
      case 'ticket':
        await handleTicketButtons(interaction, params);
        break;
      case 'welcome':
        await handleWelcomeButtons(interaction, params);
        break;
      case 'giveaway':
        await handleGiveawayButtons(interaction, params);
        break;
      case 'verify':
        await handleVerifyButtons(interaction, params);
        break;
      case 'pagination':
        await handlePaginationButtons(interaction, params);
        break;
      case 'confirm':
        await handleConfirmButtons(interaction, params);
        break;
      case 'logs':
        await handleLogsButtons(interaction, params);
        break;
      case 'cr':
        await handleCustomRoleButtons(interaction, params);
        break;
      case 'ar':
        await handleAutoresponderButtons(interaction, params);
        break;
      case 'sticky':
        await handleStickyButtons(interaction, params);
        break;
      case 'sr':
        await handleSelfRoleButtons(interaction, params);
        break;
      case 'media':
        await handleMediaButtons(interaction, params);
        break;
      case 'autonick':
        await handleAutoNickButtons(interaction, params);
        break;
      case 'vm':
        await handleVoiceMasterButtons(interaction, params);
        break;
      case 'vc':
        await handleVCButtons(interaction, params);
        break;
      case 'backup':
        await handleBackupButtons(interaction, params);
        break;
      case 'embed':
        await handleEmbedButtons(interaction, params);
        break;
      case 'cancel':
        await interaction.update({ 
          content: '❌ Action cancelled.', 
          components: [], 
          embeds: [] 
        });
        break;
      default:
        logger.warn(`Unknown button action: ${action}`);
        await safeReply(interaction, { content: '⚠️ This button is not yet implemented. Feature coming soon!', flags: 64 });
    }
  } catch (error) {
    // Enhanced error logging with interaction context and full stack
    try {
      const context = {
        customId: interaction?.customId,
        userId: interaction?.user?.id,
        userTag: interaction?.user?.tag,
        messageId: interaction?.message?.id,
        channelId: interaction?.channelId,
        replied: interaction?.replied,
        deferred: interaction?.deferred,
        params: Array.isArray(params) ? params : undefined,
        action
      };

      logger.error(`Button handler error: ${error?.stack || error}`);
      logger.error('Button interaction context: %o', context);
    } catch (logErr) {
      logger.error(`Button handler error (failed to collect context): ${logErr?.stack || logErr}`);
      logger.error(`Original error: ${error?.stack || error}`);
    }

    if (!interaction?.replied && !interaction?.deferred) {
      await safeReply(interaction, { content: '❌ An error occurred while processing this button.', flags: 64 }).catch((e) => {
        logger.error(`safeReply in main catch failed: ${e?.stack || e}`);
      });
    }
  }
}


async function handleWelcomeButtons(interaction, params) {
  const [subAction] = params;
  
  await safeReply(interaction, { content: `Welcome ${subAction} button clicked`, flags: 64 });
}

async function handleVerifyButtons(interaction, params) {
  await safeReply(interaction, { content: '✅ Verification button clicked', flags: 64 });
}

async function handlePaginationButtons(interaction, params) {
  const [direction, page] = params;
  
  await interaction.update({ 
    content: `Page ${page} - ${direction}`, 
    components: [] 
  });
}

async function handleConfirmButtons(interaction, params) {
  const [action] = params;
  
  await interaction.update({ 
    content: `✅ ${action} confirmed!`, 
    components: [], 
    embeds: [] 
  });
}

async function handleCustomRoleButtons(interaction, params) {
  await safeReply(interaction, { content: '🎭 Custom role button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleAutoresponderButtons(interaction, params) {
  await safeReply(interaction, { content: '🤖 Auto-responder button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleStickyButtons(interaction, params) {
  await safeReply(interaction, { content: '📌 Sticky message button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleSelfRoleButtons(interaction, params) {
  await safeReply(interaction, { content: '🎭 Self-role button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleMediaButtons(interaction, params) {
  await safeReply(interaction, { content: '🖼️ Media channel button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleAutoNickButtons(interaction, params) {
  await safeReply(interaction, { content: '👤 Auto-nickname button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleVoiceMasterButtons(interaction, params) {
  // Delegate to dedicated VM handler
  await safeReply(interaction, { content: '🔊 Voice master button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleBackupButtons(interaction, params) {
  await safeReply(interaction, { content: '💾 Backup button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleEmbedButtons(interaction, params) {
  await safeReply(interaction, { content: '📧 Embed button interaction received. Use the command for full functionality.', flags: 64 });
}

async function handleHelpButtons(interaction, params) {
  const [subAction, ...rest] = params || [];
  const client = interaction.client;
  const emojis = (await import('../config/emojis.js')).default;
  const { createEmbed } = await import('../utils/embedBuilder.js');
  const builders = await import('../utils/buttonBuilder.js');
  const { createButton, createButtonRow, createSelectMenu, createSelectMenuRow, createLinkButton } = builders;
  const { ButtonStyle } = await import('discord.js');

  const categories = [
    { label: 'Admin', value: 'admin', emoji: emojis.admin, description: 'Server administration commands' },
    { label: 'Anti-Nuke', value: 'antinuke', emoji: emojis.antinuke, description: 'Server protection commands' },
    { label: 'Auto Mod', value: 'automod', emoji: emojis.automod, description: 'Automated moderation' },
    { label: 'Moderation', value: 'moderation', emoji: emojis.mod, description: 'Moderation commands' },
    { label: 'Logs', value: 'logs', emoji: emojis.logs, description: 'Server logging system' },
    { label: 'Custom Role', value: 'customrole', emoji: emojis.role, description: 'Custom role management' },
    { label: 'Utility', value: 'utility', emoji: emojis.utility, description: 'Useful utility commands' },
    { label: 'Giveaways', value: 'giveaways', emoji: emojis.giveaway, description: 'Giveaway system' },
    { label: 'Auto Responder', value: 'autoresponder', emoji: emojis.settings, description: 'Auto response system' },
    { label: 'Welcome', value: 'welcome', emoji: emojis.welcome, description: 'Welcome & autorole' },
    { label: 'Voice Master', value: 'voicemaster', emoji: emojis.voice, description: 'Voice channel management' },
    { label: 'Ticket', value: 'ticket', emoji: emojis.ticket, description: 'Ticket system' },
    { label: 'Sticky', value: 'sticky', emoji: emojis.pin, description: 'Sticky messages' },
    { label: 'Self Role', value: 'selfrole', emoji: emojis.role, description: 'Self-assignable roles' },
    { label: 'Media', value: 'media', emoji: emojis.image, description: 'Media only channels' },
    { label: 'Auto Nick', value: 'autonick', emoji: emojis.user, description: 'Auto nickname system' },
    { label: 'Fun', value: 'fun', emoji: emojis.fun, description: 'Fun commands' },
    { label: 'Backup', value: 'backup', emoji: emojis.backup, description: 'Server backup system' }
  ];

  // Enhanced home embed: more visual, with tips
  if (subAction === 'home' || !subAction) {
    const prefix = client.settings?.prefix || '!';

    const embed = createEmbed('info', `${emojis.info} Utility Core Help`,
      `Welcome to **Utility Core** — a multifunctional bot with powerful moderation, utility, and fun features.`
    )
    .setThumbnail(client.user.displayAvatarURL())
    .addFields(
      { name: `${emojis.star} Quick Stats`, value: `**Prefix:** \`${prefix}\`\n**Commands:** ${client.commands.size}\n**Categories:** ${categories.length}`, inline: true },
      { name: `${emojis.link} Quick Links`, value: `[Support](https://discord.gg/8JEbmrAGqN) • [Invite](https://discord.com/oauth2/authorize?client_id=1408283597634277488)`, inline: true }
    )
    .setFooter({ text: 'Use the menu or Buttons to navigate — try the Button Menu toggle for a different layout' });

    // Build components: select menu + action buttons (Home, All, Toggle)
    const selectMenu = createSelectMenu('help_category', 'Select a category', categories);

    const actionButtons = createButtonRow(
      createButton('help_home', 'Home', ButtonStyle.Primary, emojis.arrow_left),
      createButton('help_all', 'All', ButtonStyle.Secondary, emojis.list),
      createButton('help_toggle', 'Buttons', ButtonStyle.Secondary, emojis.arrow_left)
    );

    // Use fixed support/invite links to avoid duplicating customIds
    const supportUrl = 'https://discord.gg/8JEbmrAGqN';
    const inviteUrl = 'https://discord.com/oauth2/authorize?client_id=1408283597634277488';
    const components = [createSelectMenuRow(selectMenu), actionButtons, createButtonRow(createLinkButton(supportUrl, 'Support', emojis.link), createLinkButton(inviteUrl, 'Invite', emojis.link))];

    await safeUpdate(interaction, { embeds: [embed], components }).catch((e) => {
      logger.error(`Failed to update help_home: ${e?.stack || e}`);
    });
    return;
  }

  // Toggle between select menu and button-menu
  if (subAction === 'toggle') {
    const messageComponents = interaction.message?.components || [];
    // detect if there is a select menu row
    const hasSelect = messageComponents.some(row => row.components?.some(c => c.type === 3 || c.customId === 'help_category'));

    if (hasSelect) {
      // Create button-menu: category buttons divided into rows (max 5 per row)
      const categoryButtons = categories.map(c => createButton(`help_category_${c.value}`, c.label, ButtonStyle.Secondary, c.emoji));
      const rows = [];
      for (let i = 0; i < categoryButtons.length; i += 5) {
        rows.push(createButtonRow(...categoryButtons.slice(i, i + 5)));
      }

      // Keep action buttons (home/all/toggle) as last row
      const actionButtons = createButtonRow(
        createButton('help_home', 'Home', ButtonStyle.Primary, emojis.arrow_left),
        createButton('help_all', 'All', ButtonStyle.Secondary, emojis.list),
        createButton('help_toggle', 'Select Menu', ButtonStyle.Secondary, emojis.arrow_left)
      );

      const supportUrl = 'https://discord.gg/8JEbmrAGqN';
      const inviteUrl = 'https://discord.com/oauth2/authorize?client_id=1408283597634277488';
      const newComponents = [...rows, actionButtons, createButtonRow(createLinkButton(supportUrl, 'Support', emojis.link), createLinkButton(inviteUrl, 'Invite', emojis.link))];

      await safeUpdate(interaction, { components: newComponents }).catch((e) => {
        logger.error(`Failed to switch to button menu: ${e?.stack || e}`);
      });
      return;
    } else {
      // Switch back to select menu
      const selectMenu = createSelectMenu('help_category', 'Select a category', categories);
      const actionButtons = createButtonRow(
        createButton('help_home', 'Home', ButtonStyle.Primary, emojis.arrow_left),
        createButton('help_all', 'All', ButtonStyle.Secondary, emojis.list),
        createButton('help_toggle', 'Buttons', ButtonStyle.Secondary, emojis.arrow_left)
      );

      const supportUrl = 'https://discord.gg/8JEbmrAGqN';
      const inviteUrl = 'https://discord.com/oauth2/authorize?client_id=1408283597634277488';
      const components = [createSelectMenuRow(selectMenu), actionButtons, createButtonRow(createLinkButton(supportUrl, 'Support', emojis.link), createLinkButton(inviteUrl, 'Invite', emojis.link))];

      await safeUpdate(interaction, { components }).catch((e) => {
        logger.error(`Failed to switch to select menu: ${e?.stack || e}`);
      });
      return;
    }
  }

  // When a category button is pressed: customId = help_category_<value>
  if (subAction === 'category') {
    const category = rest[0];
    const cmdList = Array.from(new Map(Array.from(client.commands?.values?.() || []).map(c => [c.name, c])).values());
    const categoryCommands = cmdList.filter(cmd => String(cmd.category || 'utility').toLowerCase() === String(category).toLowerCase());

    const description = categoryCommands.length === 0 ? 'No commands in this category.' : categoryCommands.map(c => `\`${c.name}\``).join(', ');

    const embed = createEmbed('info', `${emojis[category] || emojis.info} ${String(category).charAt(0).toUpperCase() + String(category).slice(1)} Commands`, description)
      .setFooter({ text: `Total: ${categoryCommands.length} command(s)` });

    await safeUpdate(interaction, { embeds: [embed], components: interaction.message.components }).catch((e) => {
      logger.error(`Failed to show category ${category}: ${e?.stack || e}`);
    });
    return;
  }

  // 'all' now shows command names grouped by category
  if (subAction === 'all') {
    // Deduplicate commands by name
    const cmdList = Array.from(new Map(Array.from(client.commands?.values?.() || []).map(c => [c.name, c])).values());
    const grouped = {};
    for (const cmd of cmdList) {
      const cat = String(cmd.category || 'utility').toLowerCase();
      grouped[cat] = grouped[cat] || [];
      grouped[cat].push(cmd.name);
    }

    const lines = Object.keys(grouped).map(cat => {
      const emoji = emojis[cat] || '';
      return `${emoji} **${cat.charAt(0).toUpperCase() + cat.slice(1)}:** ${grouped[cat].join(', ')}`;
    });

    let description = lines.join('\n\n');
    const MAX_DESC = 3800;
    let truncated = false;
    if (description.length > MAX_DESC) {
      description = description.slice(0, MAX_DESC) + '\n\n...output truncated.';
      truncated = true;
      logger.warn(`Help 'all' grouped output truncated for interaction ${interaction?.customId}`);
    }

    const embed = createEmbed('info', `${emojis.list} Commands (Grouped)`, description)
      .setFooter({ text: `Total commands: ${allCommands.length}${truncated ? ' (truncated)' : ''}` });

    await safeUpdate(interaction, { embeds: [embed], components: interaction.message.components }).catch((e) => {
      logger.error(`Failed to update help_all grouped embed: ${e?.stack || e}`);
    });
    return;
  }

  await safeReply(interaction, { content: 'Unknown help action.', flags: 64 });
}

// small helper to sanitize options when logging so large objects (embeds) don't explode the logs
function _sanitizeOptionsForLog(options) {
  try {
    const clone = { ...options };
    if (clone.embeds) clone.embeds = `[${clone.embeds.length} embeds]`;
    if (clone.components) clone.components = `[${clone.components.length} components]`;
    return clone;
  } catch {
    return { note: 'failed to sanitize options' };
  }
}

// Helper to safely reply (handles already-replied/deferred interactions and falls back)
async function safeReply(interaction, options) {
  try {
    logger.info && logger.info(`safeReply called. interaction.customId=${interaction?.customId}, user=${interaction?.user?.id}`);
    logger.debug && logger.debug('safeReply options: %o', _sanitizeOptionsForLog(options));

    if (!interaction.replied && !interaction.deferred) {
      return await interaction.reply(options);
    }

    // Already replied — use followUp
    try {
      return await interaction.followUp({ ...options });
    } catch (err2) {
      logger.error(`safeReply followUp error: ${err2?.stack || err2}`);
      // Try editReply if available
      try {
        if (interaction.editReply) return await interaction.editReply(options);
      } catch (editErr) {
        logger.error(`safeReply editReply error: ${editErr?.stack || editErr}`);
      }
    }
  } catch (err) {
    logger.error(`safeReply error: ${err?.stack || err}`);
    // final fallback: attempt to reply with minimal content using flags (ephemeral)
    try {
      if (!interaction.replied && !interaction.deferred) {
        return await interaction.reply({ content: 'An error occurred while responding.', flags: 64 });
      }
      return await interaction.followUp({ content: 'An error occurred while responding.', flags: 64 });
    } catch (err3) {
      logger.error(`safeReply final fallback error: ${err3?.stack || err3}`);
    }
  }
}

// Helper to safely update the original message or edit reply / fallback to reply
async function safeUpdate(interaction, options) {
  try {
    logger.info && logger.info(`safeUpdate called. interaction.customId=${interaction?.customId}, user=${interaction?.user?.id}`);
    logger.debug && logger.debug('safeUpdate options: %o', _sanitizeOptionsForLog(options));

    if (!interaction.replied && !interaction.deferred) {
      try {
        return await interaction.update(options);
      } catch (updateErr) {
        logger.error(`safeUpdate interaction.update error: ${updateErr?.stack || updateErr}`);
        // fallthrough to other methods
      }
    }

    if (interaction.editReply) {
      try {
        return await interaction.editReply(options);
      } catch (editErr) {
        logger.error(`safeUpdate editReply error: ${editErr?.stack || editErr}`);
      }
    }

    try {
      return await interaction.followUp({ ...options });
    } catch (followErr) {
      logger.error(`safeUpdate followUp error: ${followErr?.stack || followErr}`);
    }
  } catch (err) {
    logger.error(`safeUpdate error: ${err?.stack || err}`);
    // Fallback to ephemeral reply
    try {
      await safeReply(interaction, { ...(options.content ? { content: options.content } : {}), flags: 64 });
    } catch (fallbackErr) {
      logger.error(`safeUpdate fallback safeReply error: ${fallbackErr?.stack || fallbackErr}`);
    }
  }
}
