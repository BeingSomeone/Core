import { EmbedBuilder, PermissionFlagsBits, ButtonStyle } from 'discord.js';
import { colors } from '../../config/colors.js';
import { emojis } from '../../config/emojis.js';
import { createButton, createButtonRow } from '../../utils/buttonBuilder.js';
import StickyConfig from '../../database/models/StickyConfig.js';

export default {
  name: 'sticky',
  aliases: ['stickymsg', 'stickymessage'],
  description: 'Manage sticky messages in channels',
  category: 'sticky',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();

    // Get all sticky messages for this guild
    const stickyMessages = await StickyConfig.find({ guildId: message.guild.id });

    if (!subcommand) {
      const embed = new EmbedBuilder()
        .setColor(colors.utility)
        .setTitle(`${emojis.pin} Sticky Message System`)
        .setDescription('Pin a message to always stay at the bottom of a channel')
        .addFields(
          { name: `${emojis.settings} Active Sticky Messages`, value: `${stickyMessages.length}`, inline: true }
        )
        .addFields({
          name: `${emojis.list} Commands`,
          value: '`sticky add <channel> <message>` - Add sticky message\n' +
                 '`sticky remove <channel>` - Remove sticky message\n' +
                 '`sticky list` - View all sticky messages\n' +
                 '`sticky reset` - Remove all sticky messages'
        });

      const buttons = createButtonRow(
        createButton('sticky_add', 'Add Sticky', ButtonStyle.Success, emojis.plus),
        createButton('sticky_list', 'View All', ButtonStyle.Primary, emojis.list),
        createButton('sticky_reset', 'Reset', ButtonStyle.Danger, emojis.trash)
      );

      return message.reply({ embeds: [embed], components: [buttons] });
    }

    switch(subcommand) {
      case 'add':
        return handleAdd(message, args.slice(1));
      case 'remove':
        return handleRemove(message, args.slice(1));
      case 'list':
        return handleList(message);
      case 'reset':
        return handleReset(message);
      default:
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor(colors.error)
              .setDescription(`${emojis.error} Unknown subcommand. Use \`sticky\` to see available options.`)
          ]
        });
    }
  }
};

async function handleAdd(message, args) {
  const channel = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]) || message.channel;
  const stickyMessage = args.slice(channel === message.channel ? 0 : 1).join(' ');

  if (!stickyMessage) {
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(colors.error)
          .setDescription(`${emojis.error} Usage: \`sticky add <channel> <message>\``)
      ]
    });
  }

  // Check if sticky already exists for this channel
  const existing = await StickyConfig.findOne({ 
    guildId: message.guild.id, 
    channelId: channel.id 
  });

  if (existing) {
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(colors.warning)
          .setDescription(`${emojis.warning} ${channel} already has a sticky message. Remove it first.`)
      ]
    });
  }

  // Create new sticky message
  await StickyConfig.create({
    guildId: message.guild.id,
    channelId: channel.id,
    message: stickyMessage,
    createdBy: message.author.id,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  return message.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(colors.success)
        .setTitle(`${emojis.success} Sticky Message Added`)
        .setDescription(`Channel: ${channel}\nMessage: ${stickyMessage}`)
        .setTimestamp()
    ]
  });
}

async function handleRemove(message, args) {
  const channel = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]) || message.channel;

  const result = await StickyConfig.findOneAndDelete({
    guildId: message.guild.id,
    channelId: channel.id
  });

  if (!result) {
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(colors.warning)
          .setDescription(`${emojis.warning} ${channel} doesn't have a sticky message.`)
      ]
    });
  }

  return message.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(colors.success)
        .setDescription(`${emojis.success} Removed sticky message from ${channel}`)
        .setTimestamp()
    ]
  });
}

async function handleList(message) {
  const stickyMessages = await StickyConfig.find({ guildId: message.guild.id });

  if (stickyMessages.length === 0) {
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(colors.warning)
          .setDescription(`${emojis.warning} No sticky messages configured.`)
      ]
    });
  }

  const stickyList = stickyMessages.map((sm, index) => {
    const msg = sm.message.substring(0, 100);
    return `**${index + 1}.** <#${sm.channelId}>\n└ ${msg}${sm.message.length > 100 ? '...' : ''}`;
  });

  const embed = new EmbedBuilder()
    .setColor(colors.utility)
    .setTitle(`${emojis.list} Sticky Messages`)
    .setDescription(stickyList.join('\n\n'))
    .setFooter({ text: `Total: ${stickyMessages.length} sticky message(s)` })
    .setTimestamp();

  return message.reply({ embeds: [embed] });
}

async function handleReset(message) {
  const result = await StickyConfig.deleteMany({ guildId: message.guild.id });

  return message.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(colors.success)
        .setDescription(`${emojis.success} Removed ${result.deletedCount} sticky message(s).`)
        .setTimestamp()
    ]
  });
}