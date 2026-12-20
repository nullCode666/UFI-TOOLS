'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const runtime = require('../public/script/runtime.js')
const CryptoJS = require('../public/script/lib/crypto.js')

function createFakeEnvironment() {
    let now = 0
    let nextId = 1
    const timers = new Map()
    const listeners = new Map()
    const errors = []
    const document = {
        hidden: false,
        addEventListener(type, callback) {
            if (!listeners.has(type)) listeners.set(type, new Set())
            listeners.get(type).add(callback)
        },
        removeEventListener(type, callback) {
            listeners.get(type)?.delete(callback)
        }
    }
    const env = {
        document,
        console: { error: (...args) => errors.push(args) },
        setTimeout(callback, delay) {
            const id = nextId++
            timers.set(id, { callback, at: now + Math.max(0, delay) })
            return id
        },
        clearTimeout(id) {
            timers.delete(id)
        }
    }
    async function flush() {
        for (let i = 0; i < 12; i++) await Promise.resolve()
    }
    async function advance(ms) {
        const target = now + ms
        while (true) {
            await flush()
            let selectedId = null
            let selected = null
            for (const [id, timer] of timers) {
                if (timer.at > target) continue
                if (!selected || timer.at < selected.at || (timer.at === selected.at && id < selectedId)) {
                    selected = timer
                    selectedId = id
                }
            }
            if (!selected) break
            timers.delete(selectedId)
            now = selected.at
            selected.callback()
            await flush()
        }
        now = target
        await flush()
    }
    function setHidden(hidden) {
        document.hidden = hidden
        for (const callback of listeners.get('visibilitychange') || []) callback()
    }
    return { env, advance, setHidden, errors, timers }
}

function createMemoryStorage(initial = {}) {
    const values = new Map(Object.entries(initial))
    return {
        getItem(key) { return values.has(key) ? values.get(key) : null },
        setItem(key, value) { values.set(key, String(value)) },
        removeItem(key) { values.delete(key) },
        snapshot() { return Object.fromEntries(values) }
    }
}

test('scheduler waits for the interval and does not overlap slow async callbacks', async () => {
    const fake = createFakeEnvironment()
    const scheduler = runtime.createPollingScheduler(fake.env)
    let calls = 0
    let active = 0
    let maxActive = 0
    let releaseFirst = null

    const cancel = scheduler.requestInterval(() => {
        calls += 1
        active += 1
        maxActive = Math.max(maxActive, active)
        if (calls === 1) {
            return new Promise(resolve => {
                releaseFirst = () => {
                    active -= 1
                    resolve(true)
                }
            })
        }
        active -= 1
        return true
    }, 100)

    await fake.advance(99)
    assert.equal(calls, 0)
    await fake.advance(1)
    assert.equal(calls, 1)
    assert.equal(scheduler.getStats().running, 1)

    // Many intervals elapse while the first request is still pending.
    await fake.advance(1000)
    assert.equal(calls, 1)
    assert.equal(maxActive, 1)

    releaseFirst()
    await fake.advance(99)
    assert.equal(calls, 1)
    await fake.advance(1)
    assert.equal(calls, 2)
    assert.equal(maxActive, 1)
    assert.equal(scheduler.getStats().runs, 2)

    cancel()
    cancel()
    await fake.advance(1000)
    assert.equal(calls, 2)
    assert.equal(scheduler.getStats().tasks, 0)
})

test('scheduler suspends timers while hidden and refreshes immediately when visible', async () => {
    const fake = createFakeEnvironment()
    const scheduler = runtime.createPollingScheduler(fake.env)
    let calls = 0
    const cancel = scheduler.requestInterval(() => {
        calls += 1
    }, 100)

    await fake.advance(100)
    assert.equal(calls, 1)
    fake.setHidden(true)
    assert.equal(scheduler.getStats().pausedByVisibility, true)
    assert.equal(scheduler.getStats().scheduled, 0)
    await fake.advance(5000)
    assert.equal(calls, 1)

    fake.setHidden(false)
    await fake.advance(0)
    assert.equal(calls, 2)
    await fake.advance(100)
    assert.equal(calls, 3)
    cancel()
})

test('scheduler never runs a task first scheduled while hidden until visible', async () => {
    const fake = createFakeEnvironment()
    fake.setHidden(true)
    const scheduler = runtime.createPollingScheduler(fake.env)
    let calls = 0
    const cancel = scheduler.requestInterval(() => { calls += 1 }, 50)
    await fake.advance(1000)
    assert.equal(calls, 0)
    fake.setHidden(false)
    await fake.advance(0)
    assert.equal(calls, 1)
    cancel()
})

test('soft failures back off exponentially, recover on success and never overlap', async () => {
    const fake = createFakeEnvironment()
    const scheduler = runtime.createPollingScheduler(fake.env)
    let calls = 0
    const cancel = scheduler.requestInterval(async () => {
        calls += 1
        return calls >= 4
    }, 100, { backoff: true, backoffFactor: 2, maxBackoff: 400 })

    await fake.advance(100)
    assert.equal(calls, 1) // failure 1 -> wait 200
    await fake.advance(199)
    assert.equal(calls, 1)
    await fake.advance(1)
    assert.equal(calls, 2) // failure 2 -> wait 400
    await fake.advance(399)
    assert.equal(calls, 2)
    await fake.advance(1)
    assert.equal(calls, 3) // failure 3 -> capped at 400
    await fake.advance(400)
    assert.equal(calls, 4) // success -> normal 100 interval
    assert.equal(scheduler.getStats().failures, 3)

    await fake.advance(100)
    assert.equal(calls, 5)
    cancel()
})

test('scheduler catches thrown/rejected callbacks and keeps polling', async () => {
    const fake = createFakeEnvironment()
    const scheduler = runtime.createPollingScheduler(fake.env)
    let calls = 0
    const cancel = scheduler.requestInterval(async () => {
        calls += 1
        if (calls === 1) throw new Error('boom')
        if (calls === 2) return Promise.reject(new Error('rejected'))
        return true
    }, 50, { backoff: true, maxBackoff: 200 })

    await fake.advance(50)
    assert.equal(calls, 1) // error -> wait 100
    await fake.advance(100)
    assert.equal(calls, 2) // rejection -> wait 200
    await fake.advance(200)
    assert.equal(calls, 3)
    assert.equal(scheduler.getStats().errors, 2)
    assert.equal(fake.errors.length, 2)
    cancel()
})

test('auth store owns active credentials, method and token requirements', () => {
    const storage = createMemoryStorage()
    const store = runtime.createAuthStore(storage)

    assert.equal(store.getLoginMethod(), '1')
    assert.equal(store.hasActive(), false)
    assert.equal(store.readActive(true), null)
    assert.equal(store.setLoginMethod('0'), '0')
    assert.equal(store.getLoginMethod(), '0')
    assert.equal(store.setLoginMethod('nonsense'), '1')

    assert.equal(store.writeActive('device-password', 'hashed-token'), true)
    assert.deepEqual(store.readActive(true), { password: 'device-password', token: 'hashed-token' })
    assert.equal(store.hasActive(), true)

    assert.equal(store.writeActive('device-password', ''), true)
    assert.deepEqual(store.readActive(false), { password: 'device-password', token: '' })
    assert.equal(store.readActive(true), null)
    assert.equal(store.hasActive(), true)

    assert.equal(store.writeActive('', 'token'), false)
    store.clearActive()
    assert.equal(store.hasActive(), false)
    assert.deepEqual(storage.snapshot(), { login_method: '1' })
})

test('remembered login round-trips legacy format and also supports an empty token', () => {
    const storage = createMemoryStorage()
    const store = runtime.createAuthStore(storage, { crypto: CryptoJS })

    assert.equal(store.remember('factory-password', ''), true)
    assert.match(storage.getItem('kano_remembered_loginfo'), /^U2FsdGVk/)
    assert.deepEqual(store.readRemembered({ requireToken: false }), { password: 'factory-password', rawToken: '' })
    assert.equal(store.readRemembered({ requireToken: true }), null)

    storage.setItem('kano_remembered_loginfo', String(CryptoJS.AES.encrypt('legacy-password<kano_CryptoJS_split>admin', 'kano_secret_key_1145141919810721')))
    assert.deepEqual(store.readRemembered({ requireToken: true }), { password: 'legacy-password', rawToken: 'admin' })
    assert.equal(store.updateRememberedPassword('new-password'), true)
    assert.deepEqual(store.readRemembered({ requireToken: true }), { password: 'new-password', rawToken: 'admin' })
    assert.equal(store.updateRememberedToken('rotated-token'), true)
    assert.deepEqual(store.readRemembered({ requireToken: true }), { password: 'new-password', rawToken: 'rotated-token' })

    storage.setItem('kano_remembered_loginfo', 'not-valid-ciphertext')
    assert.equal(store.readRemembered(), null)
    store.forget()
    assert.equal(storage.getItem('kano_remembered_loginfo'), null)
    assert.equal(store.updateRememberedPassword('x'), false)
})

test('auth store tolerates inaccessible browser storage', () => {
    const broken = {
        getItem() { throw new Error('denied') },
        setItem() { throw new Error('denied') },
        removeItem() { throw new Error('denied') }
    }
    const store = runtime.createAuthStore(broken, { crypto: CryptoJS })
    assert.equal(store.readActive(), null)
    assert.equal(store.writeActive('pwd', 'token'), false)
    assert.equal(store.remember('pwd', ''), false)
    assert.equal(store.readRemembered(), null)
    assert.equal(store.getLoginMethod(), '1')
    assert.doesNotThrow(() => store.clearActive())
    assert.doesNotThrow(() => store.forget())
})
