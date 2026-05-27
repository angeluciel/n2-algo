"use client";

// ──────────────────────────────────────────────────────────────────────────────
// LogService — structured, in-browser log store with a fixed ring buffer.
// Consumers (e.g., the dashboard LogViewer) subscribe via the callback API.
// ──────────────────────────────────────────────────────────────────────────────

export type LogLevel = "DEBUG" | "INFO" | "WARN" | "ERROR";

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  event: string;
  fields: Record<string, string | number | boolean>;
}

type LogListener = (entry: LogEntry) => void;

const MAX_ENTRIES = 100;

class LogService {
  private entries: LogEntry[] = [];
  private listeners: Set<LogListener> = new Set();
  private idCounter = 0;

  private emit(level: LogLevel, event: string, fields: Record<string, string | number | boolean>): void {
    const entry: LogEntry = {
      id: `log-${++this.idCounter}`,
      timestamp: new Date(),
      level,
      event,
      fields,
    };
    if (this.entries.length >= MAX_ENTRIES) this.entries.shift();
    this.entries.push(entry);
    for (const listener of this.listeners) listener(entry);

    if (process.env.NODE_ENV === "development") {
      const fieldsStr = Object.entries(fields)
        .map(([k, v]) => `${k}=${v}`)
        .join(" ");
      console.log(`[${level}] ${event} ${fieldsStr}`);
    }
  }

  debug(event: string, fields: Record<string, string | number | boolean> = {}): void {
    this.emit("DEBUG", event, fields);
  }

  info(event: string, fields: Record<string, string | number | boolean> = {}): void {
    this.emit("INFO", event, fields);
  }

  warn(event: string, fields: Record<string, string | number | boolean> = {}): void {
    this.emit("WARN", event, fields);
  }

  error(event: string, fields: Record<string, string | number | boolean> = {}): void {
    this.emit("ERROR", event, fields);
  }

  getEntries(): LogEntry[] {
    return [...this.entries];
  }

  clear(): void {
    this.entries = [];
  }

  subscribe(listener: LogListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const logService = new LogService();
