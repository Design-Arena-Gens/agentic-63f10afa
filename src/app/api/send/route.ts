import { NextResponse } from "next/server";
import {
  ChannelKey,
  arattaiConfig,
  telegramConfig,
  twitterConfig,
  whatsappConfig,
} from "@/lib/channelConfig";

type ChannelResult = {
  channel: ChannelKey;
  success: boolean;
  detail: string;
};

type SendRequest = {
  message: string;
  channels?: ChannelKey[];
};

const ensureMessage = (value: unknown): string => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("Message is required");
  }
  return value.trim();
};

const ensureChannels = (value: unknown): ChannelKey[] => {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("At least one channel must be selected");
  }
  return value.filter((item): item is ChannelKey =>
    ["whatsapp", "telegram", "arattai", "twitter"].includes(item as ChannelKey),
  );
};

async function sendWhatsApp(message: string): Promise<ChannelResult> {
  const { phoneId, token, groupIds } = whatsappConfig;
  if (!token || !phoneId || groupIds.length === 0) {
    return {
      channel: "whatsapp",
      success: false,
      detail: "WhatsApp channel is not configured",
    };
  }

  const url = `https://graph.facebook.com/v18.0/${phoneId}/messages`;

  const deliveries = await Promise.allSettled(
    groupIds.map(async (groupId) => {
      const payload = {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: groupId,
        type: "text",
        text: {
          body: message,
          preview_url: false,
        },
      } as const;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Group ${groupId}: ${response.status} ${errorText}`);
      }
    }),
  );

  const failures = deliveries.filter((result) => result.status === "rejected");

  if (failures.length > 0) {
    const detail = failures
      .map((failure) => (failure.status === "rejected" ? failure.reason?.message ?? "Unknown" : ""))
      .filter(Boolean)
      .join(" | ");
    return {
      channel: "whatsapp",
      success: false,
      detail: detail || "Unknown error during WhatsApp send",
    };
  }

  return {
    channel: "whatsapp",
    success: true,
    detail: `Delivered to ${groupIds.length} WhatsApp recipient(s)`,
  };
}

async function sendTelegram(message: string): Promise<ChannelResult> {
  const { botToken, chatIds } = telegramConfig;
  if (!botToken || chatIds.length === 0) {
    return {
      channel: "telegram",
      success: false,
      detail: "Telegram channel is not configured",
    };
  }

  const deliveries = await Promise.allSettled(
    chatIds.map(async (chatId) => {
      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Chat ${chatId}: ${response.status} ${errorText}`);
      }
    }),
  );

  const failures = deliveries.filter((result) => result.status === "rejected");

  if (failures.length > 0) {
    const detail = failures
      .map((failure) => (failure.status === "rejected" ? failure.reason?.message ?? "Unknown" : ""))
      .filter(Boolean)
      .join(" | ");

    return {
      channel: "telegram",
      success: false,
      detail: detail || "Unknown error during Telegram send",
    };
  }

  return {
    channel: "telegram",
    success: true,
    detail: `Delivered to ${chatIds.length} Telegram chat(s)`,
  };
}

async function sendArattai(message: string): Promise<ChannelResult> {
  const { webhookUrls, apiKey } = arattaiConfig;
  if (webhookUrls.length === 0) {
    return {
      channel: "arattai",
      success: false,
      detail: "Arattai channel is not configured",
    };
  }

  const deliveries = await Promise.allSettled(
    webhookUrls.map(async (url) => {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          message,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Webhook ${url}: ${response.status} ${errorText}`);
      }
    }),
  );

  const failures = deliveries.filter((result) => result.status === "rejected");

  if (failures.length > 0) {
    const detail = failures
      .map((failure) => (failure.status === "rejected" ? failure.reason?.message ?? "Unknown" : ""))
      .filter(Boolean)
      .join(" | ");

    return {
      channel: "arattai",
      success: false,
      detail: detail || "Unknown error during Arattai send",
    };
  }

  return {
    channel: "arattai",
    success: true,
    detail: `Posted to ${webhookUrls.length} Arattai webhook(s)`,
  };
}

async function sendTwitter(message: string): Promise<ChannelResult> {
  const { bearerToken, userId } = twitterConfig;
  if (!bearerToken || !userId) {
    return {
      channel: "twitter",
      success: false,
      detail: "Twitter channel is not configured",
    };
  }

  const response = await fetch("https://api.twitter.com/2/tweets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({
      text: message,
      direct_message_deep_link: undefined,
      for_super_followers_only: false,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    return {
      channel: "twitter",
      success: false,
      detail: errorText || `Twitter API error (${response.status})`,
    };
  }

  const data = await response.json();
  const tweetId = data?.data?.id as string | undefined;

  return {
    channel: "twitter",
    success: true,
    detail: tweetId ? `Tweet published (id: ${tweetId})` : "Tweet published",
  };
}

const handlers: Record<ChannelKey, (message: string) => Promise<ChannelResult>> = {
  whatsapp: sendWhatsApp,
  telegram: sendTelegram,
  arattai: sendArattai,
  twitter: sendTwitter,
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SendRequest;
    const message = ensureMessage(body.message);
    const channels = ensureChannels(body.channels);

    const results = await Promise.all(channels.map((channel) => handlers[channel](message)));
    const success = results.every((result) => result.success);

    return NextResponse.json({ ok: success, results });
  } catch (error) {
    console.error("send error", error);
    return new NextResponse(
      JSON.stringify({
        ok: false,
        error: error instanceof Error ? error.message : "Unexpected error",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }
}
