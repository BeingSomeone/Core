import logger from '../utils/logger.js';

export default {
  name: 'guildDelete',
  async execute(client, guild) {
    logger.warn(`Left guild: ${guild.name} (${guild.id})`);
  }
};
