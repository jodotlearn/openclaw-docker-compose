import fs from 'node:fs';
import path from 'node:path';

const outDir = process.env.OPENCLAW_CONFIG_DIR || '/home/node/.openclaw';
const outPath = path.join(outDir, 'openclaw.json');
const configStrategy = (process.env.OPENCLAW_CONFIG_STRATEGY || 'always').toLowerCase();

const bool = (value, fallback = false) => {
  if (value == null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const list = (value) => {
  if (!value) return [];
  return String(value)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

if (!['always', 'once'].includes(configStrategy)) {
  console.error(`Invalid OPENCLAW_CONFIG_STRATEGY: ${configStrategy}. Use 'always' or 'once'.`);
  process.exit(1);
}

if (configStrategy === 'once' && fs.existsSync(outPath)) {
  console.log(`Config already exists at ${outPath}, skipping bootstrap because OPENCLAW_CONFIG_STRATEGY=once.`);
  process.exit(0);
}

const discordEnabled = bool(process.env.DISCORD_ENABLED, true);
const discordToken = process.env.DISCORD_TOKEN || '';

if (discordEnabled && !discordToken) {
  console.error('DISCORD_ENABLED=true but DISCORD_TOKEN is empty');
  process.exit(1);
}

const config = {
  gateway: {
    controlUi: {
      enabled: bool(process.env.CONTROL_UI_ENABLED, true),
    },
  },
  channels: {
    discord: {
      enabled: discordEnabled,
      token: discordToken,
      groupPolicy: process.env.DISCORD_GROUP_POLICY || 'allowlist',
      dmPolicy: process.env.DISCORD_DM_POLICY || 'pairing',
      configWrites: bool(process.env.DISCORD_CONFIG_WRITES, true),
    },
  },
};

const controlUiBasePath = process.env.CONTROL_UI_BASE_PATH || '';
if (controlUiBasePath) {
  config.gateway.controlUi.basePath = controlUiBasePath;
}

const allowedOrigins = list(process.env.CONTROL_UI_ALLOWED_ORIGINS);
if (allowedOrigins.length) {
  config.gateway.controlUi.allowedOrigins = allowedOrigins;
}

const ollamaEnabled = bool(process.env.OLLAMA_ENABLED, false);
if (ollamaEnabled) {
  config.models = config.models || {};
  config.models.providers = config.models.providers || {};

  const defaultOllamaModelId = (process.env.OPENCLAW_DEFAULT_MODEL || 'ollama/minimax-m2.5:cloud')
    .replace(/^ollama\//, '');

  config.models.providers.ollama = {
    api: 'ollama',
    baseUrl: process.env.OLLAMA_BASE_URL || 'http://ollama:11434',
    apiKey: process.env.OLLAMA_API_KEY || 'ollama-local',
    models: [
      {
        id: defaultOllamaModelId,
        name: 'MiniMax M2.5 Cloud',
        reasoning: true,
        input: ['text'],
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
        contextWindow: 200000,
        maxTokens: 8192,
      },
    ],
  };
}

const defaultModel = process.env.OPENCLAW_DEFAULT_MODEL || '';
if (defaultModel) {
  config.agents = config.agents || {};
  config.agents.defaults = config.agents.defaults || {};
  config.agents.defaults.model = {
    ...(config.agents.defaults.model || {}),
    primary: defaultModel,
  };
}

const defaultTo = process.env.DISCORD_DEFAULT_TO || '';
if (defaultTo) {
  config.channels.discord.defaultTo = defaultTo;
}

const allowFrom = list(process.env.DISCORD_ALLOW_FROM);
if (allowFrom.length) {
  config.channels.discord.allowFrom = allowFrom;
}

const guildId = process.env.DISCORD_GUILD_ID || '';
const channelId = process.env.DISCORD_CHANNEL_ID || '';
if (guildId) {
  config.channels.discord.guilds = {
    [guildId]: {
      ...(process.env.DISCORD_GUILD_SLUG ? { slug: process.env.DISCORD_GUILD_SLUG } : {}),
      requireMention: bool(process.env.DISCORD_GUILD_REQUIRE_MENTION, true),
      ignoreOtherMentions: bool(process.env.DISCORD_GUILD_IGNORE_OTHER_MENTIONS, false),
    },
  };

  if (channelId) {
    config.channels.discord.guilds[guildId].channels = {
      [channelId]: {
        enabled: bool(process.env.DISCORD_CHANNEL_ENABLED, true),
        allow: bool(process.env.DISCORD_CHANNEL_ALLOW, true),
        requireMention: bool(process.env.DISCORD_CHANNEL_REQUIRE_MENTION, true),
        ignoreOtherMentions: bool(process.env.DISCORD_CHANNEL_IGNORE_OTHER_MENTIONS, false),
      },
    };
  }
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
console.log(`Wrote ${outPath} (strategy=${configStrategy})`);
