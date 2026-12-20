/*
 * Lightweight browser runtime helpers shared by the UFI-TOOLS web client.
 *
 * This file intentionally has no DOM side effects at load time so it can be
 * unit-tested with Node's built-in test runner.
 */
(function (root, factory) {
    const api = factory(root)
    if (typeof module === 'object' && module.exports) module.exports = api
    if (root) root.UFIRuntime = api
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
    'use strict'

    const MIN_INTERVAL_MS = 16
    const DEFAULT_MAX_BACKOFF_MS = 30000

    /**
     * Creates a visibility-aware polling scheduler.
     *
     * Compared with the old requestAnimationFrame loop this scheduler:
     * - never overlaps async callbacks, even when a request is slower than the interval;
     * - suspends every task while the page is hidden and refreshes once on return;
     * - keeps running after a callback throws/rejects;
     * - optionally backs off exponentially when a callback returns false or fails.
     */
    function createPollingScheduler(env) {
        const host = env || root || {}
        const doc = host.document || null
        const logger = host.console || (typeof console !== 'undefined' ? console : null)
        const setT = typeof host.setTimeout === 'function' ? host.setTimeout.bind(host) : setTimeout
        const clearT = typeof host.clearTimeout === 'function' ? host.clearTimeout.bind(host) : clearTimeout
        const tasks = new Set()
        let visibilityBound = false

        function isHidden() {
            return !!(doc && doc.hidden === true)
        }

        function normalizeInterval(value) {
            const number = Number(value)
            if (!Number.isFinite(number)) return MIN_INTERVAL_MS
            return Math.max(MIN_INTERVAL_MS, number)
        }

        function resolveInterval(task) {
            try {
                const value = typeof task.interval === 'function' ? task.interval() : task.interval
                return normalizeInterval(value)
            } catch (error) {
                if (logger && logger.error) logger.error('[UFI polling] interval resolver failed', error)
                return MIN_INTERVAL_MS
            }
        }

        function clearTaskTimer(task) {
            if (task.timer !== null) {
                clearT(task.timer)
                task.timer = null
            }
        }

        function schedule(task, delay) {
            if (task.cancelled || task.timer !== null || isHidden()) return
            task.timer = setT(() => {
                task.timer = null
                void run(task)
            }, Math.max(0, delay))
        }

        function retryDelay(task, base, ok) {
            if (ok || !task.backoff || task.failures === 0) return base
            const cap = Math.max(base, task.maxBackoff)
            const delay = base * Math.pow(task.backoffFactor, Math.min(task.failures, 16))
            return Math.min(cap, delay)
        }

        async function run(task) {
            if (task.cancelled || task.running || isHidden()) return
            task.running = true
            task.runs += 1
            let ok = true
            try {
                const result = await task.callback()
                if (result === false) ok = false
            } catch (error) {
                ok = false
                task.errors += 1
                if (logger && logger.error) logger.error('[UFI polling] callback failed', error)
            }

            task.running = false
            if (task.cancelled) return
            if (ok) {
                task.failures = 0
            } else {
                task.failures += 1
                task.failuresTotal += 1
                task.lastFailureAt = Date.now()
            }
            const base = resolveInterval(task)
            schedule(task, retryDelay(task, base, ok))
        }

        function onVisibilityChange() {
            if (isHidden()) {
                for (const task of tasks) clearTaskTimer(task)
                return
            }
            for (const task of tasks) {
                if (task.cancelled || task.running || task.timer !== null) continue
                schedule(task, 0)
            }
        }

        function bindVisibility() {
            if (visibilityBound || !doc || typeof doc.addEventListener !== 'function') return
            doc.addEventListener('visibilitychange', onVisibilityChange)
            visibilityBound = true
        }

        /**
         * @param {Function} callback sync or async task. Resolving to false marks a soft failure.
         * @param {number|Function} interval delay in milliseconds.
         * @param {{backoff?: boolean, backoffFactor?: number, maxBackoff?: number, immediate?: boolean}} [options]
         * @returns {Function} idempotent cancel function.
         */
        function requestInterval(callback, interval, options) {
            if (typeof callback !== 'function') throw new TypeError('requestInterval callback must be a function')
            const opts = options || {}
            const task = {
                callback,
                interval,
                backoff: opts.backoff === true,
                backoffFactor: Number(opts.backoffFactor) > 1 ? Number(opts.backoffFactor) : 2,
                maxBackoff: Number(opts.maxBackoff) > 0 ? Number(opts.maxBackoff) : DEFAULT_MAX_BACKOFF_MS,
                timer: null,
                running: false,
                cancelled: false,
                failures: 0,
                failuresTotal: 0,
                errors: 0,
                runs: 0,
                lastFailureAt: 0
            }
            tasks.add(task)
            bindVisibility()
            if (!isHidden()) schedule(task, opts.immediate === true ? 0 : resolveInterval(task))

            return function cancel() {
                if (task.cancelled) return
                task.cancelled = true
                clearTaskTimer(task)
                tasks.delete(task)
            }
        }

        /** Snapshot for diagnostics and tests. */
        function getStats() {
            const stats = { tasks: tasks.size, scheduled: 0, running: 0, pausedByVisibility: isHidden(), runs: 0, errors: 0, failures: 0 }
            for (const task of tasks) {
                if (task.timer !== null) stats.scheduled += 1
                if (task.running) stats.running += 1
                stats.runs += task.runs
                stats.errors += task.errors
                stats.failures += task.failuresTotal
            }
            return stats
        }

        function dispose() {
            for (const task of Array.from(tasks)) {
                task.cancelled = true
                clearTaskTimer(task)
            }
            tasks.clear()
            if (visibilityBound && doc && typeof doc.removeEventListener === 'function') {
                doc.removeEventListener('visibilitychange', onVisibilityChange)
            }
            visibilityBound = false
        }

        return Object.freeze({ requestInterval, getStats, dispose, isHidden })
    }

    const AUTH_KEYS = Object.freeze({
        password: 'kano_sms_pwd',
        token: 'kano_sms_token',
        remembered: 'kano_remembered_loginfo',
        method: 'login_method'
    })
    const REMEMBER_SEPARATOR = '<kano_CryptoJS_split>'
    // Kept for compatibility with credentials already stored by older releases.
    // This is client-side obfuscation, not a replacement for server-side secrets.
    const REMEMBER_SECRET = 'kano_secret_key_1145141919810721'

    /**
     * Owns all login-related localStorage access.
     * Storage and crypto are injectable for tests.
     */
    function createAuthStore(storage, options) {
        const opts = options || {}
        const backing = storage || (root && root.localStorage) || null
        const defaultCrypto = opts.crypto || (root && root.CryptoJS) || null

        function readKey(key) {
            try {
                return backing ? backing.getItem(key) : null
            } catch (error) {
                return null
            }
        }

        function writeKey(key, value) {
            try {
                if (!backing) return false
                backing.setItem(key, value)
                return true
            } catch (error) {
                return false
            }
        }

        function removeKey(key) {
            try {
                if (backing) backing.removeItem(key)
            } catch (error) {
                // Storage can be unavailable in hardened/private browser contexts.
            }
        }

        function readActive(requireToken) {
            const password = readKey(AUTH_KEYS.password)
            const token = readKey(AUTH_KEYS.token)
            if (typeof password !== 'string' || password.length === 0) return null
            if (requireToken && (typeof token !== 'string' || token.length === 0)) return null
            return { password, token: typeof token === 'string' ? token : '' }
        }

        function hasActive() {
            return readActive(false) !== null
        }

        function writeActive(password, token) {
            if (typeof password !== 'string' || password.length === 0) return false
            const okPassword = writeKey(AUTH_KEYS.password, password)
            const okToken = writeKey(AUTH_KEYS.token, typeof token === 'string' ? token : '')
            return okPassword && okToken
        }

        function clearActive() {
            removeKey(AUTH_KEYS.password)
            removeKey(AUTH_KEYS.token)
        }

        function getLoginMethod() {
            // Method 1 is the upstream UI default for new browsers.
            return readKey(AUTH_KEYS.method) === '0' ? '0' : '1'
        }

        function setLoginMethod(method) {
            const normalized = method === '0' ? '0' : '1'
            writeKey(AUTH_KEYS.method, normalized)
            return normalized
        }

        function remember(password, rawToken, cryptoLib) {
            const crypto = cryptoLib || defaultCrypto
            if (typeof password !== 'string' || password.length === 0) return false
            if (!crypto || !crypto.AES || !crypto.enc) return false
            try {
                const encrypted = crypto.AES.encrypt(`${password}${REMEMBER_SEPARATOR}${typeof rawToken === 'string' ? rawToken : ''}`, REMEMBER_SECRET)
                return writeKey(AUTH_KEYS.remembered, String(encrypted))
            } catch (error) {
                return false
            }
        }

        function readRemembered(optionsForRead) {
            const cfg = optionsForRead || {}
            const crypto = cfg.crypto || defaultCrypto
            const payload = readKey(AUTH_KEYS.remembered)
            if (!payload || !crypto || !crypto.AES || !crypto.enc) return null
            try {
                const plain = crypto.AES.decrypt(payload, REMEMBER_SECRET).toString(crypto.enc.Utf8)
                const splitAt = plain.indexOf(REMEMBER_SEPARATOR)
                if (splitAt <= 0) return null
                const password = plain.slice(0, splitAt)
                const rawToken = plain.slice(splitAt + REMEMBER_SEPARATOR.length)
                if (!password) return null
                if (cfg.requireToken && !rawToken) return null
                return { password, rawToken }
            } catch (error) {
                return null
            }
        }

        function updateRememberedPassword(newPassword, cryptoLib) {
            const previous = readRemembered({ crypto: cryptoLib })
            if (!previous) return false
            return remember(newPassword, previous.rawToken, cryptoLib)
        }

        function updateRememberedToken(newRawToken, cryptoLib) {
            const previous = readRemembered({ crypto: cryptoLib })
            if (!previous) return false
            return remember(previous.password, newRawToken, cryptoLib)
        }

        function forget() {
            removeKey(AUTH_KEYS.remembered)
        }

        return Object.freeze({
            keys: AUTH_KEYS,
            readActive,
            hasActive,
            writeActive,
            clearActive,
            getLoginMethod,
            setLoginMethod,
            remember,
            readRemembered,
            updateRememberedPassword,
            updateRememberedToken,
            forget
        })
    }

    return Object.freeze({ createPollingScheduler, createAuthStore, AUTH_KEYS })
})
