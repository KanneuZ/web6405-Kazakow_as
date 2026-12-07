class UserData {
    constructor(username, password, consent) {
        this.username = username;
        this.password = password;
        this.consent = consent;
        this.timestamp = new Date().toLocaleString('ru-RU');
    }

    printToConsole() {
        console.log('=== Новые данные формы ===');
        console.log(`Логин: ${this.username}`);
        console.log(`Пароль: ${'*'.repeat(this.password.length)}`);
        console.log(`Согласие на обработку данных: ${this.consent ? 'Да' : 'Нет'}`);
        console.log(`Время отправки: ${this.timestamp}`);
        console.log('=============================');
    }
}

class FormValidator {
    constructor(form) {
        this.form = form;
        this.fields = {
            username: {
                input: document.getElementById('username'),
                hint: document.getElementById('username-hint'),
                validate: (value) => {
                    if (!value) return 'Логин обязателен';
                    if (value.length < 3) return 'Минимум 3 символа';
                    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Только латиница, цифры и _';
                    return '';
                }
            },
            password: {
                input: document.getElementById('password'),
                hint: document.getElementById('password-hint'),
                validate: (value) => {
                    if (!value) return 'Пароль обязателен';
                    if (value.length < 6) return 'Минимум 6 символов';
                    if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) return 'Нужны буквы и цифры';
                    return '';
                }
            },
            consent: {
                input: document.getElementById('consent'),
                hint: document.getElementById('consent-hint'),
                validate: (value) => {
                    if (!value) return 'Необходимо согласие';
                    return '';
                }
            }
        };
        this.status = document.getElementById('form-status');
        this.submitBtn = document.getElementById('submitBtn');
    }

    // Показывает подсказку для поля
    showHint(fieldName, message) {
        const field = this.fields[fieldName];
        if (message) {
            field.hint.textContent = message;
            field.hint.classList.add('form__hint--visible');
            field.input.classList.add('form__input--error');
        } else {
            field.hint.textContent = '';
            field.hint.classList.remove('form__hint--visible');
            field.input.classList.remove('form__input--error');
            field.input.classList.add('form__input--success');
        }
    }

    // Проверяет одно поле
    validateField(fieldName) {
        const field = this.fields[fieldName];
        const value = field.input.type === 'checkbox' ? field.input.checked : field.input.value;
        const error = field.validate(value);
        this.showHint(fieldName, error);
        return !error;
    }

    // Проверяет всю форму
    validateAll() {
        let isValid = true;
        for (const fieldName in this.fields) {
            if (!this.validateField(fieldName)) isValid = false;
        }
        return isValid;
    }

    bindEvents() {
        for (const fieldName in this.fields) {
            const field = this.fields[fieldName];
            const eventType = field.input.type === 'checkbox' ? 'change' : 'input';
            
            field.input.addEventListener(eventType, () => {
                // Показываем ошибку только если пользователь уже начал вводить
                if (field.input.value || field.input.checked) {
                    this.validateField(fieldName);
                }
            });
            
            field.input.addEventListener('blur', () => {
                this.validateField(fieldName);
            });
        }

        this.form.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            if (!this.validateAll()) {
                this.showStatus('Исправьте ошибки в форме', 'error');
                return;
            }

            const userData = new UserData(
                this.fields.username.input.value,
                this.fields.password.input.value,
                this.fields.consent.input.checked
            );
            userData.printToConsole();

            await this.submitToServer(userData);
        });
    }

    // Показывает статус отправки
    showStatus(message, type) {
        this.status.textContent = message;
        this.status.className = `form__status form__status--${type}`;
    }

    async submitToServer(userData) {
        this.submitBtn.disabled = true;
        this.showStatus('Отправка данных...', 'loading');

        try {
            const response = await fetch('http://localhost:3000/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: userData.username,
                    password: userData.password,
                    consent: userData.consent,
                    timestamp: userData.timestamp
                })
            });

            if (!response.ok) {
                throw new Error(`Ошибка сервера: ${response.status}`);
            }

            const result = await response.json();
            console.log('Данные успешно сохранены на сервере:', result);
            this.showStatus('Данные успешно отправлены на сервер!', 'success');
            this.form.reset();
            
            // Сбрасываем стили полей
            for (const fieldName in this.fields) {
                this.fields[fieldName].input.classList.remove('form__input--success');
                this.fields[fieldName].hint.classList.remove('form__hint--visible');
            }
        } catch (error) {
            console.error('Ошибка отправки:', error);
            this.showStatus(`Ошибка: ${error.message}. Убедитесь, что mock-json-server запущен.`, 'error');
        } finally {
            this.submitBtn.disabled = false;
        }
    }
}

// ===== Инициализация =====
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        const validator = new FormValidator(loginForm);
        validator.bindEvents();
    }
});