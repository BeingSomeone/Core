import logger from '../utils/logger.js';
import GuildConfig from '../database/models/GuildConfig.js';

export default {
  name: 'guildCreate',
  async execute(client, guild) {
    logger.info(`Joined new guild: ${guild.name} (${guild.id}) with ${guild.memberCount} members`);

    try {
      let config = await GuildConfig.findOne({ guildId: guild.id });
      
      if (!config) {
        config = await GuildConfig.create({ guildId: guild.id });
        logger.success(`Created configuration for guild: ${guild.name}`);
      }
    } catch (error) {
      logger.error(`Failed to create guild config: ${error.message}`);
    }
  }
};
