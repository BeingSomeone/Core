import { infoEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  name: 'servericon',
  description: 'Get server icon',
  category: 'utility',
  cooldown: 3000,
  async execute(client, message, args) {
    const iconURL = message.guild.iconURL({ size: 1024 });

    if (!iconURL) {
      return message.reply({ embeds: [errorEmbed('No Icon', 'This server does not have an icon.')] });
    }

    const embed = infoEmbed(`${message.guild.name} Icon`, ``)
      .setImage(iconURL);

    return message.reply({ embeds: [embed] });
  }
};
