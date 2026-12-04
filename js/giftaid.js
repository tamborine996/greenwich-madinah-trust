// Gift Aid page (giftaid.html): a declaration plus a £1 gift through SumUp, so the donor's card can be linked to their gifts.
// The donor must tick the declaration themselves; it is never ticked for them. Card details are only ever entered on SumUp's page.
// Wording shown to visitors lives in the page (data attributes), not here.
// Built from finance/sumup/giftaid-page/page (outside this repository). Do not edit here: change the source and build again.
const GIFT_AID_TOKEN = /^[A-Za-z0-9_-]{43}$/;
const GIFT_AID_STORE = 'gmt-giftaid-signup';
const GIFT_AID_FIELDS = ['firstName', 'lastName', 'address', 'postcode', 'email'];

class GiftAidPage {
    constructor(form) {
        this.form = form;
        this.api = form.dataset.api;
        this.declaration = form.querySelector('#declare');
        this.button = form.querySelector('#give');
        this.alert = form.querySelector('#form-alert');
        this.hero = document.getElementById('hero');
        this.views = { form, checking: document.getElementById('ga-checking'), unpaid: document.getElementById('ga-unpaid'), done: document.getElementById('ga-done') };
        this.payNow = document.getElementById('pay-now');
        this.unpaidAlert = document.getElementById('unpaid-alert');

        this.declaration.addEventListener('change', () => { this.clearError('declare'); this.sync(); });
        GIFT_AID_FIELDS.forEach((name) => form.elements[name].addEventListener('input', () => this.clearError(name)));
        form.addEventListener('submit', (event) => { event.preventDefault(); this.start(); });
        this.payNow.addEventListener('click', () => this.payAgain());
        document.getElementById('check-again').addEventListener('click', () => this.check(1));
        document.getElementById('start-again').addEventListener('click', () => this.restart());
        document.getElementById('another-card').addEventListener('click', () => this.restart());
        // Coming back with the browser's Back button can restore the page as it was left.
        window.addEventListener('pageshow', (event) => { if (event.persisted) this.open(); });
        this.open();
    }

    // ---------- Where the visitor is ----------
    open() {
        const returned = new URLSearchParams(window.location.search).get('r');
        if (returned && GIFT_AID_TOKEN.test(returned)) {
            this.remember(returned);
            // Keep the private link out of the address bar and the browser's history.
            window.history.replaceState(null, '', window.location.pathname);
        }
        this.token = this.recall();
        this.busy(this.button, false);
        this.busy(this.payNow, false);
        this.sync();
        if (this.token) this.check(returned ? 8 : 1);
        else this.show('form');
    }

    show(name) {
        Object.entries(this.views).forEach(([key, el]) => { el.hidden = key !== name; });
        // The thank-you card has the page's heading, so the opening heading steps aside.
        this.hero.hidden = name === 'done';
        if (name === 'unpaid' || name === 'done') this.views[name].focus();
    }

    sync() {
        if (this.button.dataset.state === 'busy') return;
        const ready = this.declaration.checked;
        this.button.disabled = !ready;
        this.button.textContent = ready ? this.button.dataset.ready : this.button.dataset.waiting;
    }

    busy(button, on) {
        button.dataset.state = on ? 'busy' : '';
        button.disabled = on;
        if (on) button.textContent = button.dataset.busy;
        else if (button === this.payNow) button.textContent = button.dataset.ready;
    }

    // ---------- The private link for this sign-up, kept for this tab only ----------
    remember(token) { try { window.sessionStorage.setItem(GIFT_AID_STORE, token); } catch (e) { /* Private browsing: the return link still carries it. */ } this.token = token; }
    recall() { try { const t = window.sessionStorage.getItem(GIFT_AID_STORE); return t && GIFT_AID_TOKEN.test(t) ? t : null; } catch (e) { return null; } }
    forget() { try { window.sessionStorage.removeItem(GIFT_AID_STORE); } catch (e) { /* Nothing was kept. */ } this.token = null; }

    // ---------- Messages ----------
    setError(name, message) {
        const field = document.getElementById(`field-${name}`);
        const text = document.getElementById(`err-${name}`);
        if (!field || !text) return false;
        field.classList.add('has-error');
        text.textContent = message;
        text.hidden = false;
        return true;
    }

    clearError(name) {
        const field = document.getElementById(`field-${name}`);
        const text = document.getElementById(`err-${name}`);
        if (field) field.classList.remove('has-error');
        if (text) { text.hidden = true; text.textContent = ''; }
        this.alert.hidden = true;
    }

    say(el, message) {
        el.textContent = message;
        el.hidden = false;
        if (el.tabIndex === -1) el.focus();
    }

    // ---------- Talking to the service ----------
    async call(path, options = {}) {
        const response = await fetch(`${this.api}${path}`, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', ...options });
        let body = {};
        try { body = await response.json(); } catch (e) { /* An empty or broken answer is treated as a failure below. */ }
        return { ok: response.ok, status: response.status, body };
    }

    // Only ever leave for SumUp's own payment page.
    leaveFor(address) {
        const next = new URL(address);
        if (next.protocol !== 'https:' || next.hostname !== 'checkout.sumup.com' || !next.pathname.startsWith('/pay/')) throw new Error('Unexpected payment address');
        window.location.assign(next.href);
    }

    async start() {
        if (!this.declaration.checked || this.button.dataset.state === 'busy') return;
        this.alert.hidden = true;
        const missing = GIFT_AID_FIELDS.filter((name) => {
            const input = this.form.elements[name];
            const message = input.dataset.required;
            if (message && !input.value.trim()) { this.setError(name, message); return true; }
            return false;
        });
        if (missing.length) { this.form.elements[missing[0]].focus(); return; }

        const details = Object.fromEntries(GIFT_AID_FIELDS.map((name) => [name, this.form.elements[name].value.trim()]));
        this.busy(this.button, true);
        try {
            const answer = await this.call('/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...details, agreed: this.declaration.checked === true, wordingVersion: this.form.dataset.wordingVersion }),
            });
            if (answer.ok && answer.body.location && GIFT_AID_TOKEN.test(answer.body.token || '')) {
                this.remember(answer.body.token);
                this.leaveFor(answer.body.location);
                return;
            }
            this.busy(this.button, false);
            this.sync();
            const message = answer.body.error || this.form.dataset.problem;
            if (answer.body.field && this.setError(answer.body.field, message)) {
                // The message sits under the box it is about, and that box takes the cursor.
                this.alert.textContent = this.form.dataset.check;
                this.alert.hidden = false;
                const input = this.form.elements[answer.body.field];
                if (input) input.focus();
            } else {
                this.say(this.alert, message);
            }
        } catch (e) {
            this.busy(this.button, false);
            this.sync();
            this.say(this.alert, this.form.dataset.problem);
        }
    }

    // Has the £1 arrived? After coming back from SumUp it can take a few seconds to show, so look more than once.
    async check(tries) {
        this.unpaidAlert.hidden = true;
        this.show('checking');
        for (let attempt = 0; attempt < tries; attempt += 1) {
            if (attempt) await new Promise((resolve) => { window.setTimeout(resolve, 2500); });
            try {
                const answer = await this.call(`/${this.token}/status`);
                if (answer.status === 404) { this.restart(); return; }
                if (answer.ok && answer.body.status === 'paid') {
                    document.getElementById('done-reference').textContent = answer.body.reference || '';
                    this.show('done');
                    return;
                }
            } catch (e) { /* Try again, then fall through to the unpaid view. */ }
        }
        this.show('unpaid');
    }

    async payAgain() {
        this.unpaidAlert.hidden = true;
        this.busy(this.payNow, true);
        try {
            const answer = await this.call(`/${this.token}/pay`, { method: 'POST' });
            if (answer.ok && answer.body.paid) { this.check(1); return; }
            if (answer.ok && answer.body.location) { this.leaveFor(answer.body.location); return; }
            this.busy(this.payNow, false);
            this.say(this.unpaidAlert, answer.body.error || this.form.dataset.problem);
        } catch (e) {
            this.busy(this.payNow, false);
            this.say(this.unpaidAlert, this.form.dataset.problem);
        }
    }

    restart() {
        this.forget();
        this.declaration.checked = false;
        this.busy(this.button, false);
        this.sync();
        this.show('form');
        window.scrollTo(0, 0);
    }
}

const giftAidForm = document.getElementById('giftaid-form');
if (giftAidForm) new GiftAidPage(giftAidForm);
