import { ButtonStyle, ActionRowBuilder, ButtonBuilder } from 'discord.js';
import { infoEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import emojis from '../../config/emojis.js';

export default {
  name: 'tictactoe',
  description: 'Play tic-tac-toe with another user',
  aliases: ['ttt'],
  category: 'fun',
  cooldown: 5000,
  async execute(client, message, args) {
    const opponent = message.mentions.users.first();

    if (!opponent) {
      return message.reply({ embeds: [errorEmbed('Invalid Opponent', 'Please mention a user to play with.')] });
    }

    if (opponent.bot) {
      return message.reply({ embeds: [errorEmbed('Invalid Opponent', 'You cannot play with bots.')] });
    }

    if (opponent.id === message.author.id) {
      return message.reply({ embeds: [errorEmbed('Invalid Opponent', 'You cannot play with yourself.')] });
    }

    const board = ['⬜', '⬜', '⬜', '⬜', '⬜', '⬜', '⬜', '⬜', '⬜'];
    let currentPlayer = message.author.id;

    const embed = infoEmbed('Tic-Tac-Toe',
      `${emojis.fun} **${message.author.tag}** (❌) vs **${opponent.tag}** (⭕)\n\n` +
      `Current turn: <@${currentPlayer}>`
    );

    const rows = [];
    for (let i = 0; i < 3; i++) {
      const row = new ActionRowBuilder();
      for (let j = 0; j < 3; j++) {
        const index = i * 3 + j;
        row.addComponents(
          new ButtonBuilder()
            .setCustomId(`ttt_${index}`)
            .setLabel(board[index])
            .setStyle(ButtonStyle.Secondary)
        );
      }
      rows.push(row);
    }

    return message.reply({ embeds: [embed], components: rows });
  }
};
