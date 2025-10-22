import { createEmbed } from '../../utils/embedBuilder.js';
import { createLinkButton, createButtonRow } from '../../utils/buttonBuilder.js';
import emojis from '../../config/emojis.js';
import { ButtonStyle } from 'discord.js';

export default {
  name: 'avatar',
  description: 'Display user avatar',
  aliases: ['av', 'pfp'],
  category: 'utility',
  cooldown: 3000,
  async execute(client, message, args) {
    const user = message.mentions.users.first() || message.author;

    const avatarURL = user.displayAvatarURL({ dynamic: true, size: 4096 });

    const embed = createEmbed('info', `${user.username}'s Avatar`)
      .setImage(avatarURL);

    const buttons = createButtonRow(
      createLinkButton(avatarURL, 'Download', emojis.link)
    );

    await message.reply({ embeds: [embed], components: [buttons] });
  }
};
