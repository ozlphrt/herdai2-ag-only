export class Modal {
    constructor() {
        this.container = document.getElementById('modal-container');
        this.titleEl = document.getElementById('modal-title');
        this.messageEl = document.getElementById('modal-message');
        this.confirmBtn = document.getElementById('modal-confirm');
        this.cancelBtn = document.getElementById('modal-cancel');
    }

    show({ title, message, confirmText = 'OK', cancelText = null }) {
        return new Promise((resolve) => {
            this.titleEl.textContent = title;
            this.messageEl.textContent = message;
            this.confirmBtn.textContent = confirmText;

            if (cancelText) {
                this.cancelBtn.textContent = cancelText;
                this.cancelBtn.classList.remove('hidden');
            } else {
                this.cancelBtn.classList.add('hidden');
            }

            this.container.classList.remove('hidden');

            const onConfirm = () => {
                cleanup();
                resolve(true);
            };

            const onCancel = () => {
                cleanup();
                resolve(false);
            };

            const cleanup = () => {
                this.confirmBtn.removeEventListener('click', onConfirm);
                this.cancelBtn.removeEventListener('click', onCancel);
                this.container.classList.add('hidden');
            };

            this.confirmBtn.addEventListener('click', onConfirm);
            this.cancelBtn.addEventListener('click', onCancel);
        });
    }

    alert(title, message) {
        return this.show({ title, message, confirmText: 'Got it' });
    }

    confirm(title, message, confirmText = 'Continue', cancelText = 'Go Back') {
        return this.show({ title, message, confirmText, cancelText });
    }
}

export const modal = new Modal();
