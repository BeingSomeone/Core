import { infoEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  name: 'roleicon',
  description: 'Get role icon',
  category: 'utility',
  cooldown: 3000,
  async execute(client, message, args) {
    const role = message.mentions.roles.first();

    if (!role) {
      return message.reply({ embeds: [errorEmbed('Invalid Role', 'Please mention a role.')] });
    }

    const iconURL = role.iconURL({ size: 1024 });

    if (!iconURL) {
      return message.reply({ embeds: [errorEmbed('No Icon', 'This role does not have an icon.')] });
    }

    const embed = infoEmbed(`${role.name} Icon`, ``)
      .setImage(iconURL);

    return message.reply({ embeds: [embed] });
  }
};
