import { infoEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';
import os from 'os';

export default {
  name: 'about',
  description: 'Show bot information',
  category: 'developer',
  cooldown: 5000,
  async execute(client, message, args) {
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor(uptime / 3600) % 24;
    const minutes = Math.floor(uptime / 60) % 60;

    const embed = infoEmbed('About Utility Core',
      `${emojis.info} **Bot Name:** ${client.user.tag}\n` +
      `${emojis.info} **Servers:** ${client.guilds.cache.size}\n` +
      `${emojis.user} **Users:** ${client.users.cache.size}\n` +
      `${emojis.info} **Commands:** ${client.commands.size}\n` +
      `${emojis.clock} **Uptime:** ${days}d ${hours}h ${minutes}m\n` +
      `${emojis.info} **Node.js:** ${process.version}\n` +
      `${emojis.info} **Memory:** ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`
    )
    .setThumbnail(client.user.displayAvatarURL());

    return message.reply({ embeds: [embed] });
  }
};
