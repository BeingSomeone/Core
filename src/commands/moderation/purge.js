import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'purge',
  description: 'Delete multiple messages with optional filters',
  aliases: ['clear', 'clean', 'c', 'prune'],
  category: 'moderation',
  permissions: [PermissionFlagsBits.ManageMessages],
  botPermissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 2000,
  usage: 'purge <amount> [filter] OR purge <filter>',
  examples: ['purge 50', 'purge 20 bots', 'purge bots', 'purge @user', 'purge links'],
  async execute(client, message, args) {
    if (!args[0]) {
      return message.reply({ 
        embeds: [errorEmbed('Invalid Usage', 
          `Usage: \`purge <amount> [filter]\` or \`purge <filter>\`\n\n` +
          `**Filters:**\n` +
          `• \`bots\` - Delete bot messages\n` +
          `• \`users\` - Delete user messages (non-bots)\n` +
          `• \`links\` - Delete messages with links\n` +
          `• \`images\` - Delete messages with images/attachments\n` +
          `• \`embeds\` - Delete messages with embeds\n` +
          `• \`mentions\` - Delete messages with mentions\n` +
          `• \`@user\` - Delete messages from specific user\n` +
          `• \`text <word>\` - Delete messages containing specific text`
        )] 
      });
    }

    let amount = 100; // Default amount when only filter is provided
    let filter = null;
    let filterArg = null;
    let userTarget = null;
    let textSearch = null;

    // Parse arguments
    const firstArg = args[0].toLowerCase();
    const parsedAmount = parseInt(args[0]);

    // Check if first arg is a number
    if (!isNaN(parsedAmount)) {
      amount = parsedAmount;
      if (amount < 1 || amount > 100) {
        return message.reply({ embeds: [errorEmbed('Invalid Amount', 'Please provide a number between 1 and 100.')] });
      }
      // Check for filter in second arg
      if (args[1]) {
        filterArg = args[1].toLowerCase();
        if (filterArg === 'text' && args[2]) {
          textSearch = args.slice(2).join(' ').toLowerCase();
        }
      }
    } else {
      // First arg is a filter, use default amount (100)
      filterArg = firstArg;
      if (filterArg === 'text' && args[1]) {
        textSearch = args.slice(1).join(' ').toLowerCase();
      }
    }

    // Check for mentioned user
    if (message.mentions.users.size > 0) {
      userTarget = message.mentions.users.first();
      filterArg = 'user';
    }

    // Define filter functions
    const filters = {
      bots: (msg) => msg.author.bot,
      users: (msg) => !msg.author.bot,
      links: (msg) => /(https?:\/\/[^\s]+)/gi.test(msg.content),
      images: (msg) => msg.attachments.size > 0,
      embeds: (msg) => msg.embeds.length > 0,
      mentions: (msg) => msg.mentions.users.size > 0 || msg.mentions.roles.size > 0,
      user: (msg) => userTarget && msg.author.id === userTarget.id,
      text: (msg) => textSearch && msg.content.toLowerCase().includes(textSearch)
    };

    // Set the filter function
    if (filterArg && filters[filterArg]) {
      filter = filters[filterArg];
    } else if (filterArg && filterArg !== 'text') {
      return message.reply({ 
        embeds: [errorEmbed('Invalid Filter', 
          `Valid filters: \`bots\`, \`users\`, \`links\`, \`images\`, \`embeds\`, \`mentions\`, \`@user\`, \`text <word>\``
        )] 
      });
    } else if (filterArg === 'text' && !textSearch) {
      return message.reply({ embeds: [errorEmbed('Invalid Filter', 'Please provide text to search for. Usage: `purge text <word>`')] });
    }

    try {
      // Fetch messages
      const fetchedMessages = await message.channel.messages.fetch({ limit: Math.min(amount + 1, 100) });
      
      // Apply filter if specified
      let messagesToDelete = fetchedMessages;
      if (filter) {
        messagesToDelete = fetchedMessages.filter(msg => filter(msg));
        
        // Include the command message itself
        if (!messagesToDelete.has(message.id)) {
          messagesToDelete.set(message.id, message);
        }
      }

      if (messagesToDelete.size === 0 || (messagesToDelete.size === 1 && messagesToDelete.has(message.id))) {
        return message.reply({ embeds: [errorEmbed('No Messages', 'No messages found matching the filter.')] });
      }

      // Bulk delete
      const deleted = await message.channel.bulkDelete(messagesToDelete, true);

      // Calculate actual deleted messages (excluding command message)
      const actualDeleted = deleted.has(message.id) ? deleted.size - 1 : deleted.size;

      let description = `${emojis.success} Successfully deleted ${actualDeleted} message${actualDeleted !== 1 ? 's' : ''}`;
      if (filterArg) {
        const filterNames = {
          bots: 'bot messages',
          users: 'user messages',
          links: 'messages with links',
          images: 'messages with images',
          embeds: 'messages with embeds',
          mentions: 'messages with mentions',
          user: `messages from ${userTarget.tag}`,
          text: `messages containing "${textSearch}"`
        };
        description += ` (${filterNames[filterArg]})`;
      }
      description += '.';

      const embed = successEmbed('Messages Deleted', description);
      const reply = await message.channel.send({ embeds: [embed] });

      setTimeout(() => reply.delete().catch(() => {}), 5000);
    } catch (error) {
      console.error('Purge error:', error);
      await message.reply({ 
        embeds: [errorEmbed('Purge Failed', 
          'An error occurred. Messages older than 14 days cannot be bulk deleted.'
        )] 
      });
    }
  }
};