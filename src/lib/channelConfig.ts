const splitAndTrim = (value?: string): string[] => {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const whatsappConfig = {
  token: process.env.WHATSAPP_TOKEN,
  phoneId: process.env.WHATSAPP_PHONE_ID,
  groupIds: splitAndTrim(process.env.WHATSAPP_GROUP_IDS),
};

export const telegramConfig = {
  botToken: process.env.TELEGRAM_BOT_TOKEN,
  chatIds: splitAndTrim(process.env.TELEGRAM_CHAT_IDS),
};

export const arattaiConfig = {
  webhookUrls: splitAndTrim(process.env.ARATTAI_WEBHOOK_URLS),
  apiKey: process.env.ARATTAI_API_KEY,
};

export const twitterConfig = {
  bearerToken: process.env.TWITTER_BEARER_TOKEN,
  userId: process.env.TWITTER_USER_ID,
};

export type ChannelKey = "whatsapp" | "telegram" | "arattai" | "twitter";

export interface ChannelStatus {
  key: ChannelKey;
  label: string;
  configured: boolean;
  details: string;
}

export const getChannelStatuses = (): ChannelStatus[] => [
  {
    key: "whatsapp",
    label: "WhatsApp",
    configured:
      Boolean(whatsappConfig.token) &&
      Boolean(whatsappConfig.phoneId) &&
      whatsappConfig.groupIds.length > 0,
    details: "Requires WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_GROUP_IDS",
  },
  {
    key: "telegram",
    label: "Telegram",
    configured:
      Boolean(telegramConfig.botToken) && telegramConfig.chatIds.length > 0,
    details: "Requires TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_IDS",
  },
  {
    key: "arattai",
    label: "Arattai",
    configured: arattaiConfig.webhookUrls.length > 0,
    details: "Requires ARATTAI_WEBHOOK_URLS (comma separated)",
  },
  {
    key: "twitter",
    label: "Twitter",
    configured: Boolean(twitterConfig.bearerToken) && Boolean(twitterConfig.userId),
    details: "Requires TWITTER_BEARER_TOKEN, TWITTER_USER_ID",
  },
];
