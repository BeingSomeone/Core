import { WebhookClient, EmbedBuilder } from 'discord.js';

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

const embedColors = {
  info: 0x5865F2,
  success: 0x57F287,
  error: 0xED4245,
  warn: 0xFEE75C,
  debug: 0x9B59B6,
  cluster: 0x00D9FF
};

let webhookClient = null;
let logQueue = [];
let isProcessing = false;
let lastWebhookTime = 0;
const WEBHOOK_COOLDOWN = 2000;

function initWebhook() {
  if (process.env.LOG_WEBHOOK_URL && !webhookClient) {
    try {
      webhookClient = new WebhookClient({ url: process.env.LOG_WEBHOOK_URL });
    } catch (error) {
      console.error(`${colors.red}[ERROR]${colors.reset} Failed to initialize webhook logger:`, error.message);
    }
  }
}

function timestamp() {
  return new Date().toLocaleString('en-US', {
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

async function processQueue() {
  if (isProcessing || logQueue.length === 0 || !webhookClient) {
    return;
  }

  isProcessing = true;

  while (logQueue.length > 0) {
    const now = Date.now();
    const timeSinceLastLog = now - lastWebhookTime;

    if (timeSinceLastLog < WEBHOOK_COOLDOWN) {
      await new Promise(resolve => setTimeout(resolve, WEBHOOK_COOLDOWN - timeSinceLastLog));
    }

    const logs = logQueue.splice(0, Math.min(10, logQueue.length));
    
    try {
      const embeds = logs.map(log => 
        new EmbedBuilder()
          .setColor(embedColors[log.type] || embedColors.info)
          .setDescription(`**[${log.type.toUpperCase()}]** ${log.message}`)
          .setFooter({ text: log.timestamp })
      );

      await webhookClient.send({
        embeds: embeds.slice(0, 10),
        username: 'Utility Core Logger',
        avatarURL: 'https://cdn.discordapp.com/avatars/1408283597634277488/e1a10a58364ef439e506c1149cd8d426.webp?size=4096'
      });

      lastWebhookTime = Date.now();
    } catch (error) {
      console.error(`${colors.red}[WEBHOOK ERROR]${colors.reset} Failed to send logs:`, error.message);
    }
  }

  isProcessing = false;
}

function log(type, message, context = {}) {
  const ts = timestamp();
  const consoleColors = {
    info: colors.blue,
    success: colors.green,
    error: colors.red,
    warn: colors.yellow,
    debug: colors.magenta,
    cluster: colors.cyan
  };

  const color = consoleColors[type] || colors.white;
  
  let contextStr = '';
  if (Object.keys(context).length > 0) {
    contextStr = ` ${colors.dim}${JSON.stringify(context)}${colors.reset}`;
  }

  console.log(`${color}[${type.toUpperCase()}]${colors.reset} ${colors.dim}[${ts}]${colors.reset} ${message}${contextStr}`);

  if (webhookClient) {
    logQueue.push({
      type,
      message: context.fullMessage || message,
      timestamp: ts,
      context
    });

    if (!isProcessing) {
      setImmediate(() => processQueue());
    }
  }
}

export default {
  init() {
    initWebhook();
    if (webhookClient) {
      this.success('Webhook logger initialized successfully');
    }
  },

  info(message, context = {}) {
    log('info', message, context);
  },

  success(message, context = {}) {
    log('success', message, context);
  },

  error(message, context = {}) {
    log('error', message, context);
  },

  warn(message, context = {}) {
    log('warn', message, context);
  },

  debug(message, context = {}) {
    if (process.env.DEBUG === 'true') {
      log('debug', message, context);
    }
  },

  cluster(message, context = {}) {
    log('cluster', message, context);
  },

  command(commandName, userId, guildId, success = true) {
    const message = `Command: ${commandName} | User: ${userId} | Guild: ${guildId}`;
    log(success ? 'info' : 'error', message, {
      command: commandName,
      userId,
      guildId,
      success,
      fullMessage: message
    });
  },

  event(eventName, details = '') {
    const message = `Event: ${eventName} ${details}`;
    log('info', message, {
      event: eventName,
      details,
      fullMessage: message
    });
  },

  database(action, details = '') {
    const message = `Database ${action}: ${details}`;
    log('info', message, {
      action,
      details,
      fullMessage: message
    });
  },

  security(message, context = {}) {
    log('warn', `SECURITY: ${message}`, {
      ...context,
      security: true,
      fullMessage: `SECURITY: ${message}`
    });
  }
};
