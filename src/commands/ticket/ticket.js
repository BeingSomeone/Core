import { PermissionFlagsBits, ButtonStyle } from 'discord.js';
import { infoEmbed } from '../../utils/embedBuilder.js';
import { createButton, createButtonRow } from '../../utils/buttonBuilder.js';
import emojis from '../../config/emojis.js';
import TicketConfig from '../../database/models/TicketConfig.js';

export default {
  name: 'ticket',
  description: 'Manage ticket system',
  category: 'ticket',
  permissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3000,
  async execute(client, message, args) {
    let config = await TicketConfig.findOne({ guildId: message.guild.id });
    if (!config) {
      config = await TicketConfig.create({ guildId: message.guild.id });
    }

    // Support text subcommands: panel setup/list/addbutton/setbutton, create, settings
    const sub = args[0]?.toLowerCase();
    const subArg = args[1]?.toLowerCase();

    // PANEL: create a new panel. Usage: !ticket panel setup [buttons]
    if (sub === 'panel') {
      if (subArg === 'setup') {
        const num = Math.min(Math.max(parseInt(args[2], 10) || 1, 1), 4); // 1..4

        const panelDefaults = {
          title: 'Support Tickets',
          description: 'Click a button below to create a ticket',
          embedColor: '#5865F2'
        };

        // determine panel index before pushing
        const panelIndex = config.panels.length;

        // create default buttons
        const buttons = [];
        const buttonBuilders = [];
        for (let i = 0; i < num; i++) {
          const btn = {
            id: i,
            text: `Create Ticket ${i+1}`,
            emoji: '🎟️',
            categoryId: config.categoryId || null,
            staffRoles: [],
            openMessage: 'Support will be with you shortly. Please be patient.',
            maxTickets: 1
          };
          buttons.push(btn);
          buttonBuilders.push(createButton(`ticket_create_${panelIndex}_${i}`, btn.text, ButtonStyle.Primary, btn.emoji));
        }

        const embedPanel = infoEmbed(panelDefaults.title, panelDefaults.description).setColor(panelDefaults.embedColor);
        const buttonsRow = createButtonRow(...buttonBuilders);
        const sent = await message.channel.send({ embeds: [embedPanel], components: [buttonsRow] });

        // store panel
        config.panels.push({
          messageId: sent.id,
          channelId: message.channel.id,
          title: panelDefaults.title,
          description: panelDefaults.description,
          embedColor: panelDefaults.embedColor,
          buttons
        });
        await config.save();

        return message.reply({ content: `${emojis.success} Panel created in this channel with ${num} button(s).` });
      }

      if (subArg === 'list') {
        if (!config.panels || config.panels.length === 0) return message.reply({ content: `${emojis.warning} No panels configured.` });
        const lines = config.panels.map((p, i) => {
          const btns = (p.buttons || []).map((b, idx) => `[#${idx+1}] ${b.text} (cat: ${b.categoryId || 'default'}, max: ${b.maxTickets || 1})`).join('\n');
          return `**${i+1}.** ${p.title} — <#${p.channelId}> (message: ${p.messageId || 'unknown'})\n${btns}`;
        });
        return message.reply({ content: `${emojis.list} Panels:\n${lines.join('\n\n')}` });
      }

      if (subArg === 'addbutton') {
        // !ticket panel addbutton <panelIndex> <text> [emoji] [categoryId] [maxTickets]
        const panelIndex = parseInt(args[2], 10);
        const text = args[3];
        if (isNaN(panelIndex) || !text) return message.reply({ content: `${emojis.error} Usage: !ticket panel addbutton <panelIndex> <text> [emoji] [categoryId] [maxTickets]` });
        const panel = config.panels[panelIndex];
        if (!panel) return message.reply({ content: `${emojis.error} Panel not found.` });
        if ((panel.buttons || []).length >= 4) return message.reply({ content: `${emojis.error} Panels can have at most 4 buttons.` });

        const emoji = args[4] || '🎟️';
        const categoryId = args[5] || panel.categoryId || config.categoryId || null;
        const maxTickets = parseInt(args[6], 10) || 1;

        const newIndex = panel.buttons.length;
        panel.buttons.push({ id: newIndex, text, emoji, categoryId, staffRoles: [], openMessage: 'Support will be with you shortly. Please be patient.', maxTickets });
        await config.save();

        // update panel message to include new button
        try {
          const channel = await message.guild.channels.fetch(panel.channelId).catch(() => null);
          if (channel) {
            const msg = await channel.messages.fetch(panel.messageId).catch(() => null);
            if (msg) {
              const buttonBuilders = (panel.buttons || []).map((b, idx) => createButton(`ticket_create_${panelIndex}_${idx}`, b.text, ButtonStyle.Primary, b.emoji));
              await msg.edit({ components: [createButtonRow(...buttonBuilders)] }).catch(() => null);
            }
          }
        } catch (e) {
          // ignore
        }

        return message.reply({ content: `${emojis.success} Button added to panel ${panelIndex + 1}.` });
      }

      if (subArg === 'setbutton') {
        // !ticket panel setbutton <panelIndex> <buttonIndex> <field> <value>
        const panelIndex = parseInt(args[2], 10);
        const buttonIndex = parseInt(args[3], 10);
        const field = args[4];
        const value = args.slice(5).join(' ');
        if (isNaN(panelIndex) || isNaN(buttonIndex) || !field || !value) return message.reply({ content: `${emojis.error} Usage: !ticket panel setbutton <panelIndex> <buttonIndex> <field> <value>` });
        const panel = config.panels[panelIndex];
        if (!panel) return message.reply({ content: `${emojis.error} Panel not found.` });
        const btn = panel.buttons[buttonIndex];
        if (!btn) return message.reply({ content: `${emojis.error} Button not found.` });

        switch (field.toLowerCase()) {
          case 'text': btn.text = value; break;
          case 'emoji': btn.emoji = value; break;
          case 'category': btn.categoryId = value; break;
          case 'staff': btn.staffRoles = value.split(',').map(s => s.trim()).filter(Boolean); break;
          case 'openmsg': btn.openMessage = value; break;
          case 'maxtickets': btn.maxTickets = parseInt(value, 10) || 1; break;
          default: return message.reply({ content: `${emojis.error} Unknown field. Allowed: text, emoji, category, staff, openmsg, maxtickets` });
        }

        await config.save();

        // update panel message buttons
        try {
          const channel = await message.guild.channels.fetch(panel.channelId).catch(() => null);
          if (channel) {
            const msg = await channel.messages.fetch(panel.messageId).catch(() => null);
            if (msg) {
              const buttonBuilders = (panel.buttons || []).map((b, idx) => createButton(`ticket_create_${panelIndex}_${idx}`, b.text, ButtonStyle.Primary, b.emoji));
              await msg.edit({ components: [createButtonRow(...buttonBuilders)] }).catch(() => null);
            }
          }
        } catch (e) {
          // ignore
        }

        return message.reply({ content: `${emojis.success} Button updated.` });
      }

      return message.reply({ content: `${emojis.error} Usage: \n!ticket panel setup [numButtons]\n!ticket panel list\n!ticket panel addbutton <panelIndex> <text> [emoji] [categoryId] [maxTickets]\n!ticket panel setbutton <panelIndex> <buttonIndex> <field> <value>` });
    }

    // manual creation via command
    if (sub === 'create') {
      try {
        if (!config || !config.categoryId) return message.reply({ content: `${emojis.error} Ticket system not configured (no category).` });

        const ticketNumber = (config.nextTicketNumber || 1);
        const ticketChannel = await message.guild.channels.create({
          name: `ticket-${ticketNumber}`,
          type: 0, // ChannelType.GuildText in v14; here numeric 0 works
          parent: config.categoryId,
          permissionOverwrites: [
            { id: message.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: message.author.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
            ...(config.supportRoleId ? [{ id: config.supportRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] }] : [])
          ]
        });

        const embed = infoEmbed(`${emojis.ticket} Support Ticket #${ticketNumber}`, `Ticket created for ${message.author}`);
        const row = createButtonRow(
          createButton(`ticket_close_${ticketNumber}`, 'Close Ticket', ButtonStyle.Danger, '🔒'),
          createButton(`ticket_claim_${ticketNumber}`, 'Claim Ticket', ButtonStyle.Primary, '✋')
        );

        await ticketChannel.send({ embeds: [embed], components: [row] });

        config.tickets.push({ ticketId: ticketNumber, channelId: ticketChannel.id, userId: message.author.id, createdAt: new Date() });
        config.nextTicketNumber = ticketNumber + 1;
        await config.save();

        return message.reply({ content: `${emojis.success} Ticket created: ${ticketChannel}` });
      } catch (err) {
        console.error(`Manual ticket create error: ${err.message}`);
        return message.reply({ content: `${emojis.error} Failed to create ticket.` });
      }
    }

    // Settings subcommands
    if (sub === 'settings') {
      const cmd = subArg;
      if (cmd === 'transcript') {
        const channelId = args[2];
        if (!channelId) return message.reply({ content: `${emojis.error} Usage: !ticket settings transcript <channelId>` });
        config.transcriptChannel = channelId;
        await config.save();
        return message.reply({ content: `${emojis.success} Transcript channel set to <#${channelId}>` });
      }

      if (cmd === 'setcategory') {
        const catId = args[2];
        if (!catId) return message.reply({ content: `${emojis.error} Usage: !ticket settings setcategory <categoryId>` });
        config.categoryId = catId;
        await config.save();
        return message.reply({ content: `${emojis.success} Default ticket category set.` });
      }

      if (cmd === 'setrole') {
        const roleId = args[2];
        if (!roleId) return message.reply({ content: `${emojis.error} Usage: !ticket settings setrole <roleId>` });
        config.supportRoleId = roleId;
        await config.save();
        return message.reply({ content: `${emojis.success} Support role set.` });
      }

      if (cmd === 'enable') {
        config.enabled = true; await config.save(); return message.reply({ content: `${emojis.success} Ticket system enabled.` });
      }
      if (cmd === 'disable') {
        config.enabled = false; await config.save(); return message.reply({ content: `${emojis.warning} Ticket system disabled.` });
      }

      return message.reply({ content: `${emojis.error} Usage: !ticket settings transcript|setcategory|setrole|enable|disable` });
    }

    // Default info embed
    const activeTickets = config.tickets.filter(t => t.status === 'open').length;
    const closedTickets = config.tickets.filter(t => t.status === 'closed').length;

    const embed = infoEmbed('Ticket System',
      `${emojis.ticket} **Ticket System**\n\n` +
      `**Ticket Panels:** ${config.panels.length}\n` +
      `**Active Tickets:** ${activeTickets}\n` +
      `**Closed Tickets:** ${closedTickets}\n` +
      `**Total Tickets:** ${config.tickets.length}\n\n` +
      `**Commands:**\n` +
      `\`!ticket panel setup [numButtons]\` - Create ticket panel with up to 4 buttons\n` +
      `\`!ticket panel list\` - List all panels and buttons\n` +
      `\`!ticket panel addbutton <panelIndex> <text> [emoji] [categoryId] [maxTickets]\` - Add a button to a panel\n` +
      `\`!ticket panel setbutton <panelIndex> <buttonIndex> <field> <value>\` - Configure a button\n` +
      `\`!ticket settings transcript <channelId>\` - Set transcript channel\n` +
      `\`!ticket create\` - Create manual ticket\n` +
      `\`!ticket close\` - Close current ticket\n` +
      `\`!ticket add <user>\` - Add user to ticket\n` +
      `\`!ticket remove <user>\` - Remove user from ticket`
    );

    const buttons = createButtonRow(
      createButton('ticket_panel', 'Create Panel', ButtonStyle.Success, emojis.plus),
      createButton('ticket_list', 'View Panels', ButtonStyle.Primary, emojis.info),
      createButton('ticket_create', 'Manual Create', ButtonStyle.Secondary, emojis.ticket),
      createButton('ticket_settings', 'Settings', ButtonStyle.Secondary, emojis.settings)
    );

    await message.reply({ embeds: [embed], components: [buttons] });
  }
};
