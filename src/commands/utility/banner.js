import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { createLinkButton, createButtonRow } from '../../utils/buttonBuilder.js';
import emojis from '../../config/emojis.js';
import { ButtonStyle } from 'discord.js';

export default {
  name: 'banner',
  description: 'Display user or server banner',
  category: 'utility',
  cooldown: 3000,
  async execute(client, message, args) {
    const subcommand = args[0]?.toLowerCase();

    if (subcommand === 'server') {
      if (!message.guild.banner) {
        return message.reply({ embeds: [errorEmbed('No Banner', 'This server does not have a banner.')] });
      }

      const bannerURL = message.guild.bannerURL({ size: 4096 });

      const embed = createEmbed('info', `${message.guild.name}'s Banner`)
        .setImage(bannerURL);

      const buttons = createButtonRow(
        createLinkButton(bannerURL, 'Download', emojis.link)
      );

      return message.reply({ embeds: [embed], components: [buttons] });
    }

    const user = message.mentions.users.first() || message.author;
    const fetchedUser = await user.fetch();

    if (!fetchedUser.banner) {
      return message.reply({ embeds: [errorEmbed('No Banner', 'This user does not have a banner.')] });
    }

    const bannerURL = fetchedUser.bannerURL({ size: 4096 });

    const embed = createEmbed('info', `${user.username}'s Banner`)
      .setImage(bannerURL);

    const buttons = createButtonRow(
      createLinkButton(bannerURL, 'Download', emojis.link)
    );

    await message.reply({ embeds: [embed], components: [buttons] });
  }
};
