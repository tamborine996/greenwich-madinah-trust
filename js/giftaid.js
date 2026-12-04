// Gift Aid page (giftaid.html). Preview stage: the form sends nothing anywhere and saves nothing.
// The donor must tick the declaration themselves before the button can be used; it is never ticked for them.
// Built from finance/sumup/giftaid-page/page (outside this repository). Do not edit here: change the source and build again.
class GiftAidPage {
    constructor(form) {
        this.form = form;
        this.declaration = form.querySelector('#declare');
        this.button = form.querySelector('#give');
        this.previewNote = form.querySelector('#preview-note');
        this.declaration.addEventListener('change', () => this.sync());
        form.addEventListener('submit', (event) => this.submit(event));
        // A browser may restore a ticked box when the visitor returns to the page.
        this.sync();
    }

    sync() {
        const ready = this.declaration.checked;
        this.button.disabled = !ready;
        this.button.textContent = ready ? this.button.dataset.ready : this.button.dataset.waiting;
        if (!ready) this.previewNote.hidden = true;
    }

    submit(event) {
        event.preventDefault();
        if (!this.declaration.checked) return;
        this.previewNote.hidden = false;
        this.previewNote.focus();
    }
}

const giftAidForm = document.getElementById('giftaid-form');
if (giftAidForm) new GiftAidPage(giftAidForm);
