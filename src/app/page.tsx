"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { templateCategories } from "@/lib/templates";

type ChannelKey = "whatsapp" | "telegram" | "arattai" | "twitter";

type ChannelStatus = {
  key: ChannelKey;
  label: string;
  configured: boolean;
  details: string;
};

type SendResult = {
  channel: ChannelKey;
  success: boolean;
  detail: string;
};

const defaultChannels: ChannelStatus[] = [
  { key: "whatsapp", label: "WhatsApp", configured: false, details: "" },
  { key: "telegram", label: "Telegram", configured: false, details: "" },
  { key: "arattai", label: "Arattai", configured: false, details: "" },
  { key: "twitter", label: "Twitter", configured: false, details: "" },
];

export default function Home() {
  const [message, setMessage] = useState("");
  const [selectedChannels, setSelectedChannels] = useState<ChannelKey[]>([]);
  const [channels, setChannels] = useState<ChannelStatus[]>(defaultChannels);
  const [isSending, setIsSending] = useState(false);
  const [sendResults, setSendResults] = useState<SendResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(templateCategories[0].key);

  useEffect(() => {
    let isMounted = true;

    fetch("/api/config")
      .then((response) => response.json())
      .then((data) => {
        if (!isMounted) return;
        const remoteChannels = (data?.channels ?? []) as ChannelStatus[];
        setChannels(
          defaultChannels.map((channel) =>
            remoteChannels.find((remote) => remote.key === channel.key) ?? channel,
          ),
        );
        const firstConfigured = remoteChannels.filter((channel) => channel.configured).map((channel) => channel.key);
        if (firstConfigured.length > 0) {
          setSelectedChannels(firstConfigured);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setError("Unable to fetch channel configuration. Check your API routes.");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const characterCount = message.length;
  const wordCount = useMemo(() => (message.trim() === "" ? 0 : message.trim().split(/\s+/).length), [message]);

  const handleSelectTemplate = useCallback((value: string) => {
    setMessage(value);
    setSendResults(null);
    setError(null);
  }, []);

  const toggleChannel = useCallback(
    (channel: ChannelKey) => {
      setSendResults(null);
      setError(null);
      setSelectedChannels((prev) =>
        prev.includes(channel) ? prev.filter((item) => item !== channel) : [...prev, channel],
      );
    },
    [],
  );

  const sendMessage = useCallback(async () => {
    if (message.trim().length === 0) {
      setError("Message cannot be empty.");
      return;
    }
    if (selectedChannels.length === 0) {
      setError("Select at least one channel.");
      return;
    }

    setIsSending(true);
    setError(null);
    setSendResults(null);

    try {
      const response = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, channels: selectedChannels }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        if (data?.error) {
          setError(data.error);
        } else if (data?.results) {
          const failed = (data.results as SendResult[]).filter((item) => !item.success);
          setError(failed.map((item) => `${item.channel}: ${item.detail}`).join(" | "));
        } else {
          setError("Failed to deliver message.");
        }
      }

      if (Array.isArray(data?.results)) {
        setSendResults(data.results as SendResult[]);
      } else {
        setSendResults(null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setError(message);
      setSendResults(null);
    } finally {
      setIsSending(false);
    }
  }, [message, selectedChannels]);

  const configuredCount = channels.filter((channel) => channel.configured).length;

  const activeTemplates = useMemo(() => {
    const category = templateCategories.find((item) => item.key === activeCategory);
    return category ? category.templates : [];
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-slate-950 bg-gradient-to-br from-slate-900 via-slate-950 to-black text-slate-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-slate-900/40 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                OmniCast Studio
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-300 sm:text-base">
                Craft mindful affirmations, fitness nudges, or sharable thoughts and broadcast them to
                WhatsApp, Telegram, Arattai, and Twitter in one click.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 text-right text-xs text-slate-400">
              <span>Configured channels: {configuredCount} / {channels.length}</span>
              <span className="font-medium text-slate-200">{characterCount} chars · {wordCount} words</span>
            </div>
          </div>
          {error && (
            <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}
        </header>

        <main className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <section className="flex flex-col gap-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/30 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-slate-100">Message composer</h2>
                <button
                  type="button"
                  className="rounded-full border border-slate-700 px-3 py-1 text-xs uppercase tracking-wider text-slate-300 transition hover:bg-slate-800"
                  onClick={() => {
                    setMessage("");
                    setSendResults(null);
                    setError(null);
                  }}
                >
                  Clear
                </button>
              </div>
              <textarea
                className="mt-4 h-56 w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-base text-slate-100 shadow-inner shadow-black/40 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                placeholder="Write a striking quote, a mindful thought, or a fitness micro-challenge..."
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setSendResults(null);
                  setError(null);
                }}
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                <span className="rounded-full border border-slate-800 px-3 py-1">Character limit suggestion: 280</span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Ready to send
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/30 backdrop-blur">
              <h2 className="text-xl font-semibold text-slate-100">Channel targeting</h2>
              <p className="mt-2 text-sm text-slate-300">
                Toggle the destinations for this broadcast. Channels marked as not configured require API
                credentials in your environment variables.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {channels.map((channel) => {
                  const checked = selectedChannels.includes(channel.key);
                  const disabled = !channel.configured;
                  return (
                    <button
                      key={channel.key}
                      type="button"
                      onClick={() => (!disabled ? toggleChannel(channel.key) : undefined)}
                      className={`group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        checked
                          ? "border-sky-500/80 bg-sky-500/10"
                          : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/80"
                      } ${disabled ? "opacity-50 grayscale" : ""}`}
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-100">{channel.label}</p>
                        <p className="text-xs text-slate-400">
                          {channel.configured ? "Ready" : channel.details || "Missing configuration"}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                          checked ? "border-sky-500 bg-sky-500/80 text-slate-900" : "border-slate-700"
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/30 backdrop-blur">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-100">Send</h2>
                <div className="text-xs text-slate-400">
                  Delivery preview only sends once per channel click.
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={isSending}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSending ? "Sending..." : "Broadcast now"}
                </button>
                <span className="text-xs text-slate-400">
                  Ensure environment secrets are populated before broadcasting.
                </span>
              </div>
              {sendResults && (
                <div className="mt-4 grid gap-2">
                  {sendResults.map((result) => (
                    <div
                      key={result.channel}
                      className={`rounded-2xl border px-4 py-3 text-sm ${
                        result.success
                          ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200"
                          : "border-red-400/70 bg-red-500/10 text-red-200"
                      }`}
                    >
                      <span className="font-semibold capitalize">{result.channel}</span>: {result.detail}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <aside className="flex flex-col gap-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/30 backdrop-blur">
              <h2 className="text-xl font-semibold text-slate-100">Creative palette</h2>
              <p className="mt-2 text-sm text-slate-300">Tap a category to load ready-to-send prompts.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {templateCategories.map((category) => (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => setActiveCategory(category.key)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
                      activeCategory === category.key
                        ? "bg-sky-500 text-slate-950"
                        : "bg-slate-800/80 text-slate-200 hover:bg-slate-700"
                    }`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                {templateCategories.find((category) => category.key === activeCategory)?.description}
              </p>
              <div className="mt-4 grid gap-3">
                {activeTemplates.map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => handleSelectTemplate(template)}
                    className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-sky-500/60 hover:bg-sky-500/10"
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/30 backdrop-blur">
              <h2 className="text-xl font-semibold text-slate-100">Operational guide</h2>
              <ul className="mt-3 space-y-2 text-xs text-slate-300">
                <li>Populate secrets in `.env.local` using the provided example file.</li>
                <li>Redeploy after updating secrets so the Edge runtime picks up changes.</li>
                <li>
                  WhatsApp requires approved message templates for business accounts before group sends are
                  allowed.
                </li>
                <li>
                  Telegram bots must be invited as admins to target groups or channels you want to broadcast to.
                </li>
                <li>
                  Use Arattai webhooks or a middleware service to relay the payload into your groups.
                </li>
                <li>
                  Twitter (X) publishing requires a user-context token with write permissions; confirm rate limits
                  before scheduling.
                </li>
              </ul>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
