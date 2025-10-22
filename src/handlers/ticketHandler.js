import { EmbedBuilder, ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, AttachmentBuilder, StringSelectMenuBuilder } from 'discord.js';
import TicketConfig from '../database/models/TicketConfig.js';
import { colors } from '../config/colors.js';
import { emojis } from '../config/emojis.js';
import logger from '../utils/logger.js';

// In-memory temporary storage for panel setup flow: key = `${guildId}:${userId}`
const panelSetupCache = new Map();

// Helper to safely read modal fields (avoids ModalSubmitInteractionFieldNotFound)
function safeGetField(interaction, id, defaultValue = undefined) {
  try {
    return interaction.fields.getTextInputValue(id);
  } catch (e) {
    return defaultValue;
  }
}

// Ensure a panel cache exists for the given key and return it
function ensurePanelCache(key) {
  if (!panelSetupCache.has(key)) {
    panelSetupCache.set(key, { title: 'Support Tickets', description: 'Click a button below to create a ticket', numButtons: 1, embedColor: colors.utility || '#5865F2', categoryId: null, staffRoles: [], buttons: [] });
    setTimeout(() => panelSetupCache.delete(key), 10 * 60 * 1000);
  }
  return panelSetupCache.get(key);
}

// Build a preview embed + components from a cached panel draft
function buildPanelPreview(cache) {
  const embed = new EmbedBuilder()
    .setTitle(cache.title || 'Panel Preview')
    .setDescription(cache.description || 'No description')
    .setColor(cache.embedColor || colors.utility || '#5865F2');

  const previewButtons = (cache.buttons || []).map((b, i) =>
    new ButtonBuilder().setCustomId(`ticket_panel_preview_${i}`).setLabel(b.text || `Button ${i + 1}`).setStyle(ButtonStyle.Secondary).setEmoji(b.emoji)
  );

  const row = previewButtons.length ? new ActionRowBuilder().addComponents(...previewButtons.slice(0, 5)) : null;
  return { embed, components: row ? [row] : [] };
}

export async function handleTicketButtons(interaction, params) {
  // params is an array of tokens after the leading action (e.g. ['panel','setup','buttoncfg','0'])
  const subAction = params[0];
  const a1 = params[1];
  const a2 = params[2];
  const a3 = params[3];

  switch(subAction) {
    case 'panel':
      await handlePanel(interaction, a1, a2, a3);
      break;
    case 'list':
      await handlePanel(interaction, 'list');
      break;
    case 'settings':
      await handleSettings(interaction, a1);
      break;
    case 'create':
      // a1 = panelIndex, a2 = buttonIndex
      await createTicket(interaction, a1 ? parseInt(a1, 10) : 0, a2 ? parseInt(a2, 10) : 0);
      break;
    case 'close':
      // show modal to collect close reason
      await closeTicket(interaction, a1);
      break;
    case 'claim':
      await claimTicket(interaction, a1);
      break;
    case 'transcript':
      await createTranscript(interaction, a1);
      break;
    default:
      logger.warn(`Unknown ticket action: ${subAction}`);
      await interaction.reply({ 
        content: `${emojis.error} Unknown ticket action.`, 
        flags: 64
      });
  }
}

async function createTicket(interaction, panelIndex = 0, buttonIndex = 0) {
  try {
    const config = await TicketConfig.findOne({ guildId: interaction.guild.id });
    if (!config || !config.enabled) {
      return interaction.reply({ content: `${emojis.error} Ticket system is not configured on this server.`, flags: 64 });
    }

    // ensure panel/button exist
    const panel = config.panels[panelIndex];
    if (!panel) return interaction.reply({ content: `${emojis.error} Panel not found.`, flags: 64 });
    const button = panel.buttons[buttonIndex] || panel.buttons[0];

    // Check existing open tickets for this user
    const existing = config.tickets.find(t => t.userId === interaction.user.id && t.status === 'open');
    if (existing) {
      return interaction.reply({ content: `${emojis.error} You already have an open ticket: <#${existing.channelId}>`, flags: 64 });
    }

    // Show reason modal. modal customId includes panel/button indexes
    const modal = new ModalBuilder()
      .setCustomId(`ticket_reason_${panelIndex}_${buttonIndex}`)
      .setTitle('Create Support Ticket');

    const reasonInput = new TextInputBuilder()
      .setCustomId('reason')
      .setLabel('Reason for ticket')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setMaxLength(1000)
      .setPlaceholder('Please describe your issue or question...');

    const row = new ActionRowBuilder().addComponents(reasonInput);
    modal.addComponents(row);

    await interaction.showModal(modal);
  } catch (error) {
    logger.error(`Failed to create ticket: ${error.message}`);
    await interaction.reply({ content: `${emojis.error} Failed to create ticket.`, flags: 64 });
  }
}

export async function handleTicketModal(interaction, params) {
  const [subAction, a1, a2, a3] = params; // a3 may contain button index for per-button modals

  // Handle ticket creation reason modal
  if (subAction === 'reason') {
    await createTicketChannel(interaction, { panelIndex: parseInt(a1 || '0', 10), buttonIndex: parseInt(a2 || '0', 10) });
    return;
  }

  // Handle ticket close modal
  if (subAction === 'close') {
    await closeTicketWithReason(interaction, parseInt(a1, 10));
    return;
  }

  // Panel setup modals: we use a small multi-step flow stored in panelSetupCache
  if (subAction === 'panel' && a1 === 'setup') {
    const key = `${interaction.guild.id}:${interaction.user.id}`;
    const cache = panelSetupCache.get(key) || { title: 'Support Tickets', description: 'Click a button below to create a ticket', numButtons: 1, embedColor: colors.utility || '#5865F2', categoryId: null, staffRoles: [], buttons: [] };

    // a2 indicates which modal step
    if (a2 === 'settings') {
      // settings modal submitted: title, description, categoryId, staffRoles
      try {
        let title, description, categoryId, staffRolesRaw;
        try { title = interaction.fields.getTextInputValue('title'); } catch { title = cache.title; }
        try { description = interaction.fields.getTextInputValue('description'); } catch { description = cache.description; }
        try { categoryId = interaction.fields.getTextInputValue('categoryId'); } catch { categoryId = cache.categoryId; }
        try { staffRolesRaw = interaction.fields.getTextInputValue('staffRoles'); } catch { staffRolesRaw = (cache.staffRoles || []).join(','); }

        const staffRoles = (staffRolesRaw || '').split(',').map(s => s.trim()).filter(Boolean);

        cache.title = title || cache.title;
        cache.description = description || cache.description;
        cache.categoryId = categoryId || null;
        if (staffRoles.length) cache.staffRoles = staffRoles;

        panelSetupCache.set(key, cache);

        await interaction.reply({ content: `${emojis.success} Panel settings saved. Use the other setup buttons to design buttons or create the panel.`, flags: 64 });
      } catch (err) {
        logger.error(`Failed to process settings modal: ${err?.stack || err}`);
        await interaction.reply({ content: `${emojis.error} Failed to save settings.`, flags: 64 });
      }
      return;
    }

    if (a2 === 'design') {
      // design modal submitted: numButtons, embedColor
      try {
        let numButtonsRaw, embedColor;
        try { numButtonsRaw = interaction.fields.getTextInputValue('numButtons'); } catch { numButtonsRaw = String(cache.numButtons || 1); }
        try { embedColor = interaction.fields.getTextInputValue('embedColor'); } catch { embedColor = cache.embedColor; }

        let numButtons = parseInt(numButtonsRaw, 10);
        if (isNaN(numButtons) || numButtons < 1) numButtons = 1;
        if (numButtons > 4) numButtons = 4;

        cache.numButtons = numButtons;
        cache.embedColor = embedColor || cache.embedColor;

        // ensure buttons array length
        cache.buttons = cache.buttons.slice(0, numButtons);
        while (cache.buttons.length < numButtons) {
          const idx = cache.buttons.length;
          cache.buttons.push({ id: idx, text: `Create Ticket ${idx === 0 ? '' : idx + 1}`.trim(), emoji: '🎟️', categoryId: cache.categoryId || null, staffRoles: cache.staffRoles || [], openMessage: 'Support will be with you shortly. Please be patient.', maxTickets: 1 });
        }

        panelSetupCache.set(key, cache);

        await interaction.reply({ content: `${emojis.success} Panel design saved. You can configure individual buttons next.`, flags: 64 });
      } catch (err) {
        logger.error(`Failed to process design modal: ${err?.stack || err}`);
        await interaction.reply({ content: `${emojis.error} Failed to save design.`, flags: 64 });
      }
      return;
    }

    if (a2 === 'buttoncfg') {
      // button config modal submitted: fields depend on modal; index may be a3 (from customId) or provided as a field
      try {
        const buttonIndex = (typeof a3 !== 'undefined') ? parseInt(a3, 10) : (() => { try { return parseInt(interaction.fields.getTextInputValue('buttonIndex'), 10); } catch { return 0; } })();

        if (isNaN(buttonIndex) || buttonIndex < 0) {
          return interaction.reply({ content: `${emojis.error} Invalid button index.`, flags: 64 });
        }

        // read optional fields safely
        let text, emoji, categoryId, maxTicketsRaw, staffRolesRaw;
        try { text = interaction.fields.getTextInputValue('text'); } catch { text = cache.buttons[buttonIndex]?.text; }
        try { emoji = interaction.fields.getTextInputValue('emoji'); } catch { emoji = cache.buttons[buttonIndex]?.emoji; }
        try { categoryId = interaction.fields.getTextInputValue('categoryId'); } catch { categoryId = cache.buttons[buttonIndex]?.categoryId || cache.categoryId; }
        try { maxTicketsRaw = interaction.fields.getTextInputValue('maxTickets'); } catch { maxTicketsRaw = String(cache.buttons[buttonIndex]?.maxTickets || 1); }
        try { staffRolesRaw = interaction.fields.getTextInputValue('staffRoles'); } catch { staffRolesRaw = (cache.buttons[buttonIndex]?.staffRoles || cache.staffRoles || []).join(','); }

        const maxTickets = parseInt(maxTicketsRaw || '1', 10) || 1;
        const staffRoles = (staffRolesRaw || '').split(',').map(s => s.trim()).filter(Boolean);

        cache.buttons = cache.buttons || [];
        cache.buttons[buttonIndex] = cache.buttons[buttonIndex] || { id: buttonIndex, text: `Create Ticket ${buttonIndex + 1}`, emoji: '🎟️', categoryId: cache.categoryId || null, staffRoles: [], openMessage: 'Support will be with you shortly. Please be patient.', maxTickets: 1 };

        if (text) cache.buttons[buttonIndex].text = text;
        if (emoji) cache.buttons[buttonIndex].emoji = emoji;
        if (categoryId) cache.buttons[buttonIndex].categoryId = categoryId;
        cache.buttons[buttonIndex].maxTickets = maxTickets;
        if (staffRoles.length) cache.buttons[buttonIndex].staffRoles = staffRoles;

        panelSetupCache.set(key, cache);

        // reply with confirmation and a live preview embed
        const { embed: previewEmbed, components: previewComponents } = buildPanelPreview(cache);

        await interaction.reply({ content: `${emojis.success} Button configuration saved.`, embeds: [previewEmbed], components: previewComponents, flags: 64 });
      } catch (err) {
        logger.error(`Failed to process button config modal: ${err?.stack || err}`);
        await interaction.reply({ content: `${emojis.error} Failed to save button configuration.`, flags: 64 });
      }
      return;
    }

    if (a2 === 'create') {
      // handled elsewhere
      return;
    }
  }

  // New: handle panel setup modal submission
  if (subAction === 'panel' && a1 === 'setup') {
    // create panel from modal fields
    try {
      const title = interaction.fields.getTextInputValue('title') || 'Support Tickets';
      const description = interaction.fields.getTextInputValue('description') || 'Click a button below to create a ticket';
      const numButtonsRaw = interaction.fields.getTextInputValue('numButtons') || '1';
      const embedColor = interaction.fields.getTextInputValue('embedColor') || (colors.utility || '#5865F2');
      const categoryId = interaction.fields.getTextInputValue('categoryId') || null;
      const staffRolesRaw = interaction.fields.getTextInputValue('staffRoles') || '';

      let numButtons = parseInt(numButtonsRaw, 10);
      if (isNaN(numButtons) || numButtons < 1) numButtons = 1;
      if (numButtons > 4) numButtons = 4;

      const staffRoles = staffRolesRaw.split(',').map(s => s.trim()).filter(Boolean);

      const config = await TicketConfig.findOne({ guildId: interaction.guild.id }) || await TicketConfig.create({ guildId: interaction.guild.id });
      const panelIndex = config.panels.length;

      const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(embedColor);

      const buttonBuilders = [];
      const buttonEntries = [];
      for (let i = 0; i < numButtons; i++) {
        const btnText = i === 0 ? 'Create Ticket' : `Create Ticket ${i + 1}`;
        const btnEmoji = '🎟️';
        buttonBuilders.push(new ButtonBuilder().setCustomId(`ticket_create_${panelIndex}_${i}`).setLabel(btnText).setStyle(ButtonStyle.Primary).setEmoji(btnEmoji));

        buttonEntries.push({ id: i, text: btnText, emoji: btnEmoji, categoryId: categoryId || config.categoryId || null, staffRoles, openMessage: 'Support will be with you shortly. Please be patient.', maxTickets: 1 });
      }

      const row = new ActionRowBuilder().addComponents(...buttonBuilders);
      const panelMessage = await interaction.channel.send({ embeds: [embed], components: [row] });

      config.panels.push({ messageId: panelMessage.id, channelId: interaction.channel.id, title, description, embedColor, buttons: buttonEntries });
      await config.save();

      await interaction.reply({ content: `${emojis.success} Panel created in <#${interaction.channel.id}>`, flags: 64 });
      return;
    } catch (err) {
      logger.error(`Failed to create panel from modal: ${err?.stack || err}`);
      await interaction.reply({ content: `${emojis.error} Failed to create panel.`, flags: 64 });
      return;
    }
  }
}

async function createTicketChannel(interaction, opts = {}) {
  try {
    const reason = interaction.fields.getTextInputValue('reason');
    const panelIndex = opts.panelIndex || 0;
    const buttonIndex = opts.buttonIndex || 0;

    const config = await TicketConfig.findOne({ guildId: interaction.guild.id });
    if (!config) return interaction.reply({ content: `${emojis.error} Ticket system is not properly configured.`, flags: 64 });

    const panel = config.panels[panelIndex];
    if (!panel) return interaction.reply({ content: `${emojis.error} Panel not found.`, flags: 64 });
    const button = panel.buttons[buttonIndex] || panel.buttons[0];

    const ticketNumber = config.nextTicketNumber || (config.tickets.length + 1);

    const channelParent = button.categoryId || panel.categoryId || config.categoryId || null;

    const ticketChannel = await interaction.guild.channels.create({
      name: `ticket-${ticketNumber}`,
      type: ChannelType.GuildText,
      parent: channelParent,
      permissionOverwrites: [
        { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ...(button.staffRoles && button.staffRoles.length ? button.staffRoles.map(r => ({ id: r, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] })) : (config.supportRoleId ? [{ id: config.supportRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }] : []))
      ]
    });

    const embed = new EmbedBuilder()
      .setColor(panel.embedColor || colors.utility)
      .setTitle(`${emojis.ticket} ${panel.title} #${ticketNumber}`)
      .setDescription(`**Ticket Creator:** ${interaction.user}\n**Reason:** ${reason}\n\n${button.openMessage || 'Support will be with you shortly. Please be patient.'}`)
      .setFooter({ text: 'Click "Close Ticket" when your issue is resolved' })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`ticket_close_${ticketNumber}`).setLabel('Close Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
      new ButtonBuilder().setCustomId(`ticket_claim_${ticketNumber}`).setLabel('Claim Ticket').setStyle(ButtonStyle.Primary).setEmoji('✋')
    );

    await ticketChannel.send({ embeds: [embed], components: [row] });

    config.tickets.push({
      ticketId: ticketNumber,
      channelId: ticketChannel.id,
      userId: interaction.user.id,
      panelIndex: panelIndex,
      buttonIndex: buttonIndex,
      reason: reason,
      status: 'open',
      createdAt: new Date()
    });

    config.nextTicketNumber = (ticketNumber + 1);
    await config.save();

    await interaction.reply({ content: `${emojis.success} Ticket created: ${ticketChannel}`, flags: 64 });

    logger.info(`Ticket created: #${ticketNumber} by ${interaction.user.tag} in ${interaction.guild.name}`);
  } catch (error) {
    logger.error(`Failed to create ticket channel: ${error.message}`);
    await interaction.reply({ content: `${emojis.error} Failed to create ticket channel.`, flags: 64 });
  }
}

async function closeTicket(interaction, ticketId) {
  try {
    // Show a modal to collect close reason from the staff user
    const modal = new ModalBuilder()
      .setCustomId(`ticket_close_${ticketId}`)
      .setTitle('Close Ticket');

    const reasonInput = new TextInputBuilder()
      .setCustomId('closeReason')
      .setLabel('Reason for closing the ticket')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setMaxLength(1000)
      .setPlaceholder('Describe why this ticket is being closed...');

    modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));

    await interaction.showModal(modal);
  } catch (error) {
    logger.error(`Failed to show close modal: ${error.message}`);
    await interaction.reply({ content: `${emojis.error} Failed to prompt for close reason.`, flags: 64 });
  }
}

async function closeTicketWithReason(interaction, ticketId) {
  try {
    const closeReason = interaction.fields.getTextInputValue('closeReason');
    const config = await TicketConfig.findOne({ guildId: interaction.guild.id });
    if (!config) return interaction.reply({ content: `${emojis.error} Ticket system is not configured.`, flags: 64 });

    const ticket = config.tickets.find(t => t.ticketId === parseInt(ticketId));
    if (!ticket) return interaction.reply({ content: `${emojis.error} Ticket not found.`, flags: 64 });

    const channel = interaction.guild.channels.cache.get(ticket.channelId) || await interaction.guild.channels.fetch(ticket.channelId).catch(() => null);

    // build a plain-text transcript as a fallback
    let transcript = `Transcript for ticket #${ticket.ticketId} - ${interaction.guild.name}\nCreated by: ${ticket.userId}\nOpened: ${ticket.createdAt}\nClosed by: ${interaction.user.id} at ${new Date()}\nClose reason: ${closeReason}\n\n`;

    let messages = [];
    if (channel) {
      try {
        let before;
        while (true) {
          const fetched = await channel.messages.fetch({ limit: 100, before });
          if (!fetched || fetched.size === 0) break;
          messages.push(...Array.from(fetched.values()));
          before = fetched.last().id;
          if (fetched.size < 100) break;
        }
        messages.reverse();
        for (const m of messages) {
          const time = new Date(m.createdTimestamp).toISOString();
          const author = `${m.author.tag} (${m.author.id})`;
          let content = m.content || '';
          if (m.attachments && m.attachments.size) {
            content += '\n[Attachments]\n' + m.attachments.map(a => a.url).join('\n');
          }
          transcript += `${time} | ${author}: ${content}\n\n`;
        }
      } catch (err) {
        logger.warn(`Failed to fetch messages for transcript: ${err?.message || err}`);
        transcript += '\n(Partial transcript - failed to fetch some messages)\n';
      }
    } else {
      transcript += 'Channel messages not available.';
    }

    const txtBuffer = Buffer.from(transcript, 'utf8');
    const txtAttachment = new AttachmentBuilder(txtBuffer, { name: `transcript-ticket-${ticket.ticketId}.txt` });

    // Try to create an HTML transcript using discord-html-transcripts if available
    let htmlAttachment = null;
    if (channel) {
      try {
        const dht = await import('discord-html-transcripts');
        const createTranscript = dht?.default || dht?.createTranscript || dht;
        if (typeof createTranscript === 'function') {
          // attempt to generate an HTML transcript; some versions return an attachment, others a buffer/object
          const result = await createTranscript(channel, { fileName: `transcript-ticket-${ticket.ticketId}.html` });
          // Normalize common return types
          if (result instanceof Buffer) {
            htmlAttachment = new AttachmentBuilder(result, { name: `transcript-ticket-${ticket.ticketId}.html` });
          } else if (result && result.attachment) {
            // discord.js MessageAttachment-like
            htmlAttachment = result;
          } else if (result && result.files) {
            htmlAttachment = result.files[0];
          } else if (result) {
            // attempt to use result directly
            htmlAttachment = result;
          }
        }
      } catch (err) {
        logger.warn(`discord-html-transcripts not available or failed: ${err?.message || err}`);
        // leave htmlAttachment null to fall back to text
      }
    }

    // send to transcript channel if configured
    if (config.transcriptChannel) {
      const tChan = interaction.guild.channels.cache.get(config.transcriptChannel) || await interaction.guild.channels.fetch(config.transcriptChannel).catch(() => null);
      if (tChan && tChan.isTextBased()) {
        const embed = new EmbedBuilder()
          .setTitle(`Transcript - Ticket #${ticket.ticketId}`)
          .setDescription(`Closed by: ${interaction.user}\nReason: ${closeReason}`)
          .setTimestamp();

        try {
          if (htmlAttachment) {
            await tChan.send({ embeds: [embed], files: [htmlAttachment] }).catch(err => logger.error(`Failed to send html transcript to channel: ${err.message}`));
          } else {
            await tChan.send({ embeds: [embed], files: [txtAttachment] }).catch(err => logger.error(`Failed to send txt transcript to channel: ${err.message}`));
          }
        } catch (err) {
          logger.error(`Failed to send transcript to channel: ${err?.stack || err}`);
        }
      }
    }

    // DM the ticket owner with transcript (prefer HTML)
    try {
      const user = await interaction.client.users.fetch(ticket.userId).catch(() => null);
      if (user) {
        const embed = new EmbedBuilder()
          .setTitle(`Your ticket #${ticket.ticketId} was closed`)
          .setDescription(`Closed by: ${interaction.user}\nReason: ${closeReason}`)
          .setTimestamp();

        if (htmlAttachment) {
          await user.send({ embeds: [embed], files: [htmlAttachment] }).catch(() => logger.warn(`Could not DM user ${ticket.userId}`));
        } else {
          await user.send({ embeds: [embed], files: [txtAttachment] }).catch(() => logger.warn(`Could not DM user ${ticket.userId}`));
        }
      }
    } catch (err) {
      logger.error(`Failed to DM ticket owner: ${err?.message || err}`);
    }

    // update ticket status and save
    ticket.status = 'closed';
    ticket.closedAt = new Date();
    ticket.closedBy = interaction.user.id;
    ticket.closeReason = closeReason;
    await config.save();

    // delete channel if exists
    if (channel) {
      await channel.delete('Ticket closed').catch(err => logger.warn(`Failed to delete ticket channel: ${err.message}`));
    }

    await interaction.reply({ content: `${emojis.success} Ticket #${ticket.ticketId} closed and transcript saved.`, flags: 64 });

    logger.info(`Ticket closed: #${ticket.ticketId} by ${interaction.user.tag}`);
  } catch (error) {
    logger.error(`Failed to close ticket with reason: ${error.stack || error}`);
    await interaction.reply({ content: `${emojis.error} Failed to close ticket.`, flags: 64 });
  }
}

async function claimTicket(interaction, ticketId) {
  try {
    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`${emojis.success} ${interaction.user} has claimed this ticket!`);

    await interaction.reply({ embeds: [embed], flags: 64 });
    logger.info(`Ticket claimed: #${ticketId} by ${interaction.user.tag}`);
  } catch (error) {
    logger.error(`Failed to claim ticket: ${error.message}`);
  }
}

async function createTranscript(interaction, ticketId) {
  await interaction.reply({ 
    content: `${emojis.info} Transcript feature coming soon!`, 
    flags: 64
  });
}

async function handlePanel(interaction, action, sub, idx) {
  try {
    // If no action provided, show ephemeral menu with Setup / List
    if (!action) {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_panel_setup').setLabel('Setup Here').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('ticket_panel_list').setLabel('List Panels').setStyle(ButtonStyle.Primary)
      );

      return interaction.reply({ content: `${emojis.info} Choose an action for ticket panels.`, components: [row], flags: 64 });
    }

    const config = await TicketConfig.findOne({ guildId: interaction.guild.id }) || await TicketConfig.create({ guildId: interaction.guild.id });

    if (action === 'setup') {
      // If a sub-action supplied (from the setup menu buttons), handle it
      if (sub) {
        const key = `${interaction.guild.id}:${interaction.user.id}`;
        ensurePanelCache(key);

        const cache = panelSetupCache.get(key);

        // Open modals for the respective setup steps
        if (sub === 'settings') {
          try {
            const modal = new ModalBuilder().setCustomId('ticket_panel_setup_settings').setTitle('Panel Settings');
            const titleInput = new TextInputBuilder().setCustomId('title').setLabel('Panel Title').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder(cache.title || 'Support Tickets');
            const descInput = new TextInputBuilder().setCustomId('description').setLabel('Panel Description').setStyle(TextInputStyle.Paragraph).setRequired(true).setPlaceholder(cache.description || 'Click a button below to create a ticket');
            const categoryInput = new TextInputBuilder().setCustomId('categoryId').setLabel('Category ID (optional)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder(cache.categoryId || '');
            const staffInput = new TextInputBuilder().setCustomId('staffRoles').setLabel('Staff Role IDs (comma separated)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder((cache.staffRoles || []).join(','));

            modal.addComponents(new ActionRowBuilder().addComponents(titleInput), new ActionRowBuilder().addComponents(descInput), new ActionRowBuilder().addComponents(categoryInput), new ActionRowBuilder().addComponents(staffInput));
            await interaction.showModal(modal);
            return;
          } catch (err) {
            logger.error(`Failed to open settings modal: ${err?.stack || err}`);
            return interaction.reply({ content: `${emojis.error} Failed to open settings modal.`, flags: 64 });
          }
        }

        if (sub === 'design') {
          try {
            const modal = new ModalBuilder().setCustomId('ticket_panel_setup_design').setTitle('Panel Design');
            const numButtonsInput = new TextInputBuilder().setCustomId('numButtons').setLabel('Number of buttons (1-4)').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder(String(cache.numButtons || 1));
            const colorInput = new TextInputBuilder().setCustomId('embedColor').setLabel('Embed Color (hex)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder(cache.embedColor || '#5865F2');

            modal.addComponents(new ActionRowBuilder().addComponents(numButtonsInput), new ActionRowBuilder().addComponents(colorInput));
            await interaction.showModal(modal);
            return;
          } catch (err) {
            logger.error(`Failed to open design modal: ${err?.stack || err}`);
            return interaction.reply({ content: `${emojis.error} Failed to open design modal.`, flags: 64 });
          }
        }

        if (sub === 'buttoncfg') {
          // If idx provided -> open modal for that button; otherwise show an embed listing buttons with edit buttons
          try {
            if (typeof idx !== 'undefined') {
              // open modal to edit button idx
              const modal = new ModalBuilder().setCustomId(`ticket_panel_setup_buttoncfg_${idx}`).setTitle('Button Configuration');
              // modal inputs: text, emoji, categoryId, maxTickets, staffRoles
              const textInput = new TextInputBuilder().setCustomId('text').setLabel('Button Text').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder((cache.buttons[idx] && cache.buttons[idx].text) || `Create Ticket ${parseInt(idx,10) + 1}`);
              const emojiInput = new TextInputBuilder().setCustomId('emoji').setLabel('Emoji (optional)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder((cache.buttons[idx] && cache.buttons[idx].emoji) || '🎟️');
              const categoryInput = new TextInputBuilder().setCustomId('categoryId').setLabel('Category ID (optional)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder((cache.buttons[idx] && cache.buttons[idx].categoryId) || cache.categoryId || '');
              const maxInput = new TextInputBuilder().setCustomId('maxTickets').setLabel('Max tickets per user').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder((cache.buttons[idx] && cache.buttons[idx].maxTickets) ? String(cache.buttons[idx].maxTickets) : '1');
              const staffInput = new TextInputBuilder().setCustomId('staffRoles').setLabel('Staff Role IDs (comma separated)').setStyle(TextInputStyle.Short).setRequired(false).setPlaceholder((cache.buttons[idx] && cache.buttons[idx].staffRoles) ? (cache.buttons[idx].staffRoles.join(',')) : (cache.staffRoles || []).join(','));

              modal.addComponents(new ActionRowBuilder().addComponents(textInput), new ActionRowBuilder().addComponents(emojiInput), new ActionRowBuilder().addComponents(categoryInput), new ActionRowBuilder().addComponents(maxInput), new ActionRowBuilder().addComponents(staffInput));
              await interaction.showModal(modal);
              return;
            } else {
              // show embed with list of buttons and edit buttons
              const btnList = (cache.buttons || []).map((b, i) => `**${i}.** ${b.text} — emoji: ${b.emoji || 'none'} — cat: ${b.categoryId || 'default'} — max: ${b.maxTickets || 1}`).join('\n');
              const embed = new EmbedBuilder().setTitle('Button Configuration').setDescription(btnList || 'No buttons yet. Use Panel Design to add buttons.');

              const rows = [];
              const builders = (cache.buttons || []).map((b, i) => new ButtonBuilder().setCustomId(`ticket_panel_setup_buttoncfg_${i}`).setLabel(`Edit #${i}`).setStyle(ButtonStyle.Secondary));
              if (builders.length) rows.push(new ActionRowBuilder().addComponents(...builders.slice(0,5)));

              // add create/back row
              const backRow = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket_panel_setup').setLabel('Back').setStyle(ButtonStyle.Secondary));

              return interaction.reply({ embeds: [embed], components: [...rows, backRow], flags: 64 });
            }
          } catch (err) {
            logger.error(`Failed to open button config UI: ${err?.stack || err}`);
            return interaction.reply({ content: `${emojis.error} Failed to open button config.`, flags: 64 });
          }
        }

        if (sub === 'create') {
          // final create modal submitted previously? For create we don't expect a modal; instead create from cache
          try {
            const configDb = await TicketConfig.findOne({ guildId: interaction.guild.id }) || await TicketConfig.create({ guildId: interaction.guild.id });
            const panelIndex = configDb.panels.length;

            // ensure we have sensible defaults
            const title = cache.title || 'Support Tickets';
            const description = cache.description || 'Click a button below to create a ticket';
            const embedColor = cache.embedColor || (colors.utility || '#5865F2');
            const buttons = cache.buttons && cache.buttons.length ? cache.buttons : [{ id: 0, text: 'Create Ticket', emoji: '🎟️', categoryId: cache.categoryId || configDb.categoryId || null, staffRoles: cache.staffRoles || [], openMessage: 'Support will be with you shortly. Please be patient.', maxTickets: 1 }];

            // build components and send message
            const buttonBuilders = buttons.map((b, idx) => new ButtonBuilder().setCustomId(`ticket_create_${panelIndex}_${idx}`).setLabel(b.text).setStyle(ButtonStyle.Primary).setEmoji(b.emoji));
            const row = new ActionRowBuilder().addComponents(...buttonBuilders);

            const embed = new EmbedBuilder().setTitle(title).setDescription(description).setColor(embedColor);
            const panelMessage = await interaction.channel.send({ embeds: [embed], components: [row] });

            // store to DB
            configDb.panels.push({ messageId: panelMessage.id, channelId: interaction.channel.id, title, description, embedColor, buttons });
            await configDb.save();

            // clear cache for this user
            panelSetupCache.delete(key);

            await interaction.reply({ content: `${emojis.success} Panel created in <#${interaction.channel.id}>`, flags: 64 });
          } catch (err) {
            logger.error(`Failed to create panel from cache: ${err?.stack || err}`);
            await interaction.reply({ content: `${emojis.error} Failed to create panel.`, flags: 64 });
          }
          return;
        }
      }

      // Show interactive setup menu with buttons (panel settings, design, button config, create)
      try {
        const key = `${interaction.guild.id}:${interaction.user.id}`;
        // initialize cache if not present
        ensurePanelCache(key);

        const buttons = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('ticket_panel_setup_settings').setLabel('Panel Settings').setStyle(ButtonStyle.Primary).setEmoji('🛠️'),
          new ButtonBuilder().setCustomId('ticket_panel_setup_design').setLabel('Panel Design').setStyle(ButtonStyle.Primary).setEmoji('🎨'),
          new ButtonBuilder().setCustomId('ticket_panel_setup_buttoncfg').setLabel('Button Config').setStyle(ButtonStyle.Primary).setEmoji('⚙️')
        );

        const createRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('ticket_panel_setup_create').setLabel('Create Panel').setStyle(ButtonStyle.Success).setEmoji('✅')
        );

        // Live preview of current cache
        const cache = panelSetupCache.get(key);
        const { embed: previewEmbed, components: previewComponents } = buildPanelPreview(cache);

        const components = [ ...(previewComponents || []), buttons, createRow ];

        return interaction.reply({ content: `${emojis.info} Panel setup — use the buttons to configure your panel. Changes are saved to your temporary setup session.`, embeds: [previewEmbed], components, flags: 64 });
      } catch (err) {
        logger.error(`Failed to present panel setup menu: ${err?.stack || err}`);
        return interaction.reply({ content: `${emojis.error} Failed to open setup menu.`, flags: 64 });
      }
    }

    if (action === 'list') {
      if (!config || !config.panels || config.panels.length === 0) {
        return interaction.reply({ content: `${emojis.warning} No panels configured in this server.`, flags: 64 });
      }

      const lines = config.panels.map((p, i) => `**${i + 1}.** ${p.title} — <#${p.channelId}> (message: ${p.messageId || 'unknown'})`);
      const text = lines.join('\n');

      return interaction.reply({ content: `${emojis.list} Panels:\n${text}`, flags: 64 });
    }

    return interaction.reply({ content: `${emojis.error} Unknown panel action.`, flags: 64 });
  } catch (error) {
    logger.error(`Panel handler error: ${error?.message || error}`);
    return interaction.reply({ content: `${emojis.error} Failed to handle panel action.`, flags: 64 });
  }
}

async function handleSettings(interaction, action) {
  try {
      if (!action) {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_settings_setcategory').setLabel('Set Category').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('ticket_settings_setrole').setLabel('Set Support Role').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('ticket_settings_toggle').setLabel('Enable/Disable').setStyle(ButtonStyle.Secondary)
      );

      return interaction.reply({ content: `${emojis.info} Use these buttons to manage ticket settings. For text commands, use 
• \`!ticket settings setcategory <categoryId>\
• \`!ticket settings setrole <roleId>\
• \`!ticket settings enable|disable\
`, components: [row], flags: 64 });
    }

    const config = await TicketConfig.findOne({ guildId: interaction.guild.id }) || await TicketConfig.create({ guildId: interaction.guild.id });

    if (action === 'setcategory') {
      return interaction.reply({ content: `${emojis.info} To set a category via command, run: \`!ticket settings setcategory <categoryId>\``, flags: 64 });
    }

    if (action === 'setrole') {
      return interaction.reply({ content: `${emojis.info} To set the support role via command, run: \`!ticket settings setrole <roleId>\``, flags: 64 });
    }

    if (action === 'toggle') {
      config.enabled = !config.enabled;
      await config.save();
      return interaction.reply({ content: `${config.enabled ? emojis.success : emojis.warning} Ticket system ${config.enabled ? 'enabled' : 'disabled'}.`, flags: 64 });
    }

    return interaction.reply({ content: `${emojis.error} Unknown settings action.`, flags: 64 });
  } catch (err) {
    logger.error(`handleSettings error: ${err?.stack || err}`);
    return interaction.reply({ content: `${emojis.error} Failed to perform settings action.`, flags: 64 });
  }
}
