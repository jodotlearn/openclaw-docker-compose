# openclaw-docker-compose

只做 OpenClaw 部署用的 docker compose 專案。

## 內容
- `docker-compose.yaml`
- `.env.example`
- `config/render-config.mjs`
- `.gitignore`

## 特色
- 啟動前自動由 `.env` 生成 `/home/node/.openclaw/config.json`
- 可從 `.env` 預設啟用 Discord
- 可從 `.env` 設定 Discord guild / channel
- 可從 `.env` 設定 `gateway.controlUi.allowedOrigins`

## 用法
1. 複製 `.env.example` 成 `.env`
2. 填入必要值，至少：
   - `DISCORD_TOKEN`
3. 若要限制 Discord guild / channel，填入：
   - `DISCORD_GUILD_ID`
   - `DISCORD_CHANNEL_ID`
4. 啟動：
   ```bash
   docker compose up -d
   ```

## 重要變數
### OpenClaw
- `OPENCLAW_IMAGE`
- `OPENCLAW_PORT`
- `OPENCLAW_GATEWAY_BIND`
- `OPENCLAW_CONFIG_PATH`
- `OPENCLAW_WORKSPACE_PATH`

### Discord
- `DISCORD_ENABLED`
- `DISCORD_TOKEN`
- `DISCORD_GROUP_POLICY`
- `DISCORD_DM_POLICY`
- `DISCORD_CONFIG_WRITES`
- `DISCORD_DEFAULT_TO`
- `DISCORD_ALLOW_FROM`
- `DISCORD_GUILD_ID`
- `DISCORD_GUILD_SLUG`
- `DISCORD_CHANNEL_ID`

### Control UI
- `CONTROL_UI_ENABLED`
- `CONTROL_UI_BASE_PATH`
- `CONTROL_UI_ALLOWED_ORIGINS`

## Control UI origins
`CONTROL_UI_ALLOWED_ORIGINS` 用逗號分隔，例如：
```dotenv
CONTROL_UI_ALLOWED_ORIGINS=https://control.example.com,https://chat.example.com
```

## Discord defaultTo
若你想讓主動發訊息預設發到某個 channel，可填：
```dotenv
DISCORD_DEFAULT_TO=channel:123456789012345678
```

## 注意
- 目前是**單一 guild / 單一 channel** 模板版
- 若 `DISCORD_ENABLED=true` 但 `DISCORD_TOKEN` 沒填，容器啟動會直接失敗，避免帶著錯誤設定繼續跑
- `openclaw.json` 一旦存在，後續啟動不會自動覆寫；若要重建，請先自行刪除或備份
