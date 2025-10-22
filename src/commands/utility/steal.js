import { PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'steal',
  description: 'Steal an emoji from another server',
  aliases: ['addemoji'],
  category: 'utility',
  permissions: [PermissionFlagsBits.ManageEmojisAndStickers],
  botPermissions: [PermissionFlagsBits.ManageEmojisAndStickers],
  cooldown: 3000,
  async execute(client, message, args) {
    const emojiMatch = args[0]?.match(/<a?:(\w+):(\d+)>/);
    const name = args[1] || (emojiMatch ? emojiMatch[1] : null);

    if (!emojiMatch) {
      return message.reply({ embeds: [errorEmbed('Invalid Emoji', 'Please provide a valid custom emoji.')] });
    }

    const emojiId = emojiMatch[2];
    const animated = args[0].startsWith('<a:');
    const extension = animated ? 'gif' : 'png';
    const emojiURL = `https://cdn.discordapp.com/emojis/${emojiId}.${extension}`;

    try {
      const emoji = await message.guild.emojis.create({ attachment: emojiURL, name: name });

      const embed = successEmbed('Emoji Stolen',
        `${emojis.success} Successfully added ${emoji} as **${emoji.name}**`
      );

      return message.reply({ embeds: [embed] });
    } catch (error) {
      return message.reply({ embeds: [errorEmbed('Steal Failed', error.message)] });
    }
  }
};
