import { AttachmentBuilder } from 'discord.js';
import { errorEmbed } from '../../utils/embedBuilder.js';

export default {
  name: 'ad',
  description: 'Create an ad meme',
  category: 'fun',
  cooldown: 5000,
  async execute(client, message, args) {
    const user = message.mentions.users.first() || message.author;
    const avatarURL = user.displayAvatarURL({ extension: 'png', size: 256 });

    const embed = errorEmbed('Image Manipulation', 'This command requires an image manipulation API. Coming soon!');

    return message.reply({ embeds: [embed] });
  }
};
