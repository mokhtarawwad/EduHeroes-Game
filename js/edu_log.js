/**
 * EduHeroes Structured Client Logger (EduLog)
 * Strict child privacy: zero child names, zero free text, zero voice data.
 * Flushes to /api/logs every 5 seconds or via sendBeacon on pagehide.
 * Fallback to capped ring buffer in localStorage.
 */

(function (window) {
  'use strict';

  class EduLogService {
    constructor() {
      this.buffer = [];
      this.maxBufferSize = 200;
      this.flushIntervalMs = 5000;
      this.storageKey = 'eduheroes_log_buffer';
      this.maxLocalStorageEntries = 50;
      this.endpoint = '/api/logs';
      // Opened from a file there is no server: events stay in the local ring buffer.
      // On a public website (GitHub Pages) nothing about the child's play leaves the device either.
      this.canSend = /^https?:$/.test(window.location.protocol) && /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])|\.local$/.test(window.location.hostname || '');
      this.sessionId = 'sess_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();
      
      // Check for ?debug=1 in query string
      const urlParams = new URLSearchParams(window.location.search);
      this.debugMode = urlParams.get('debug') === '1';

      this.initTimer();
      this.bindUnloadHandlers();

      if (this.debugMode) {
        console.debug('[EduLog] Initialized in verbose debug mode. Session:', this.sessionId);
      }
    }

    initTimer() {
      setInterval(() => {
        if (this.buffer.length > 0) {
          this.flush();
        }
      }, this.flushIntervalMs);
    }

    bindUnloadHandlers() {
      window.addEventListener('pagehide', () => this.flush(true));
      window.addEventListener('beforeunload', () => this.flush(true));
      
      // Global uncaught error listener
      window.addEventListener('error', (event) => {
        this.logError(event.message || 'Script error', event.filename || 'unknown', event.lineno || 0);
      });
    }

    getTimestamp() {
      // Cairo Timezone +03:00 ISO timestamp
      const now = new Date();
      const tzOffsetMs = 3 * 60 * 60 * 1000; // +03:00
      const localTime = new Date(now.getTime() + tzOffsetMs + now.getTimezoneOffset() * 60000);
      return localTime.toISOString().replace('Z', '+03:00');
    }

    redact(data) {
      if (!data || typeof data !== 'object') return data;
      const clean = Array.isArray(data) ? [] : {};
      const forbidden = new Set([
        'name', 'childname', 'child_name', 'student_name', 'freetext', 'free_text',
        'voice', 'voicesample', 'audio_data', 'stem', 'question_stem', 'prompt_text', 'prompt',
        'answer_text', 'answertext', 'voice_sample', 'voice_data', 'audio', 'transcript', 'email', 'phone',
        'device_id', 'deviceid', 'device_uuid', 'user_agent', 'useragent', 'ip', 'ip_address', 'ipaddress'
      ]);

      for (const [key, val] of Object.entries(data)) {
        const lowerKey = key.toLowerCase();
        if (forbidden.has(lowerKey)) {
          clean[key] = '[REDACTED]';
        } else if (typeof val === 'object' && val !== null) {
          clean[key] = this.redact(val);
        } else {
          clean[key] = val;
        }
      }
      return clean;
    }

    logEvent(event, metadata = {}, latencyMs = null) {
      const cleanMeta = this.redact(metadata);
      const record = {
        ts: this.getTimestamp(),
        level: 'INFO',
        component: 'frontend',
        event: event,
        requestId: this.sessionId,
        metadata: cleanMeta
      };
      if (latencyMs !== null) record.latencyMs = latencyMs;

      if (this.buffer.length >= this.maxBufferSize) {
        this.buffer.shift(); // Evict oldest
      }
      this.buffer.push(record);

      if (this.debugMode) {
        console.debug(`[EduLog] [${record.event}]`, record);
      }

      // Backup to localStorage ring buffer safely
      this.saveToRingBuffer(record);
    }

    saveToRingBuffer(record) {
      try {
        let ring = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
        if (!Array.isArray(ring)) ring = [];
        ring.push(record);
        if (ring.length > this.maxLocalStorageEntries) {
          ring = ring.slice(-this.maxLocalStorageEntries);
        }
        localStorage.setItem(this.storageKey, JSON.stringify(ring));
      } catch (e) {
        // Safe failover if localStorage quota exceeded
      }
    }

    // High-Level Domain Logging Methods
    sessionStarted(grade, subject) {
      this.logEvent('session.started', { grade, subject });
    }

    sessionEnded(summary = {}) {
      this.logEvent('session.ended', summary);
    }

    activityOpened(activityId, mechanic) {
      this.logEvent('activity.opened', { activityId, mechanic });
    }

    attemptSubmitted(skillId, itemId, correct, hintsUsed = 0, latencyMs = 0) {
      this.logEvent('attempt.submitted', {
        skillId: String(skillId || ''),
        itemId: String(itemId || ''),
        correct: !!correct,
        hintsUsed: parseInt(hintsUsed, 10) || 0,
        latencyMs: Math.round(Number(latencyMs) || 0)
      }, Math.round(Number(latencyMs) || 0));
    }

    hintShown(rung) {
      this.logEvent('hint.shown', { rung: parseInt(rung, 10) || 1 });
    }

    masteryChanged(fromState, toState, skillId) {
      this.logEvent('mastery.changed', {
        from: fromState,
        to: toState,
        skillId: String(skillId || '')
      });
    }

    logError(message, source = 'client', line = 0) {
      const record = {
        ts: this.getTimestamp(),
        level: 'ERROR',
        component: 'frontend',
        event: 'error.client',
        requestId: this.sessionId,
        errorType: 'ClientError',
        metadata: {
          // Quoted text in an error can hold question or child text; file paths can hold a user name.
          message: String(message || '').replace(/(["'`]).*?\1/g, '[text]').substring(0, 200),
          source: String(source || '').split(/[\\/]/).pop().split('?')[0],
          line: parseInt(line, 10) || 0
        }
      };
      this.buffer.push(record);
      this.saveToRingBuffer(record);
      if (this.debugMode) {
        console.error('[EduLog Error]', record);
      }
    }

    flush(isBeacon = false) {
      if (this.buffer.length === 0) return;
      if (!this.canSend) { this.buffer = []; return; }
      const batch = [...this.buffer];
      this.buffer = [];

      const payload = JSON.stringify(batch);

      if (isBeacon && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon(this.endpoint, blob);
        return;
      }

      fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload
      }).catch(() => {
        // In offline environments, events remain safe in localStorage ring buffer
      });
    }
  }

  window.EduLog = new EduLogService();
})(window);
