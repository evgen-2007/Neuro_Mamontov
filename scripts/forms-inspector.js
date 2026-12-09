(function () {
    const DEFAULT_ITEM = {
        id: 'concussion-mild-tbi',
        title: 'Струс головного мозку та легка ЧМТ',
        category: 'traumatic',
        icd11_code: '8A00',
        summary: 'Гостра функціональна дисфункція головного мозку після механічного удару чи прискорення/гальмування без грубих структурних змін на рутинній візуалізації.',
        severity: 'moderate',
        prevalence_per_100k: '650',
        is_emergency: 'true',
        updated_at: '2026-12-09'
    };

    function getValidationMessage(el) {
        const v = el.validity;
        if (v.valid) return '';
        if (v.valueMissing) return 'Це поле є обов’язковим для заповнення.';
        if (v.tooShort) return `Мінімальна довжина: ${el.minLength} символів (зараз ${el.value.length}).`;
        if (v.tooLong) return `Максимальна довжина: ${el.maxLength} символів.`;
        if (v.patternMismatch) return 'Значення не відповідає очікуваному формату.';
        if (v.typeMismatch) return 'Введіть коректне значення відповідно до типу поля.';
        if (v.rangeUnderflow) return `Значення не може бути меншим за ${el.min}.`;
        if (v.rangeOverflow) return `Значення не може бути більшим за ${el.max}.`;
        if (v.stepMismatch) return `Оберіть коректний крок значення (step=${el.step}).`;
        return el.validationMessage || 'Некоректне значення поля.';
    }

    function updateFieldValidationUI(el) {
        if (!el || !el.name || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') {
            return;
        }
        const message = getValidationMessage(el);
        const group = el.closest('.form-group, .form-fieldset');
        let errorNode = group ? group.querySelector('.field-error') : null;

        if (message) {
            el.setAttribute('aria-invalid', 'true');
            if (!errorNode && group) {
                errorNode = document.createElement('div');
                errorNode.className = 'field-error';
                errorNode.setAttribute('role', 'alert');
                group.appendChild(errorNode);
            }
            if (errorNode) {
                errorNode.textContent = message;
            }
        } else {
            el.setAttribute('aria-invalid', 'false');
            if (errorNode) {
                errorNode.remove();
            }
        }
    }

    function prefillEditForm(form) {
        if (!form || form.dataset.prefill !== 'true') return;

        const params = new URLSearchParams(window.location.search);
        const data = {};
        Object.keys(DEFAULT_ITEM).forEach((key) => {
            data[key] = params.has(key) ? params.get(key) : DEFAULT_ITEM[key];
        });

        Array.from(form.elements).forEach((el) => {
            if (!el.name || !(el.name in data)) return;
            const val = data[el.name];

            if (el.type === 'radio') {
                el.checked = el.value === val;
            } else if (el.type === 'checkbox') {
                el.checked = val === 'true' || val === '1' || val === 'on';
            } else {
                el.value = val;
            }
        });
    }

    function logFormEvent(form, eventName, detail) {
        console.log(`[FormEvent:${form.id || 'form'}] ${eventName}`, detail || '');
    }

    function inspectCurrentGetParams() {
        const params = new URLSearchParams(window.location.search);
        if ([...params.keys()].length === 0) return;

        const rows = [];
        params.forEach((value, key) => {
            rows.push({ параметр: key, значення: value });
        });

        console.group('[GET Query] Параметри, отримані з адресного рядка');
        console.log('Повний search:', window.location.search);
        console.table(rows);
        console.groupEnd();
    }

    function bindForm(form) {
        prefillEditForm(form);

        const statusBox = form.querySelector('.form-response');

        form.addEventListener('focusin', (e) => {
            logFormEvent(form, 'focusin', { name: e.target.name, id: e.target.id });
        });

        form.addEventListener('focusout', (e) => {
            logFormEvent(form, 'focusout', { name: e.target.name, id: e.target.id });
            if (e.target.name) {
                updateFieldValidationUI(e.target);
            }
        });

        form.addEventListener('input', (e) => {
            logFormEvent(form, 'input', { name: e.target.name, value: e.target.value });
            if (e.target.getAttribute('aria-invalid') === 'true') {
                updateFieldValidationUI(e.target);
            }
        });

        form.addEventListener('change', (e) => {
            logFormEvent(form, 'change', {
                name: e.target.name,
                value: e.target.type === 'checkbox' ? e.target.checked : e.target.value
            });
            updateFieldValidationUI(e.target);
        });

        form.addEventListener('invalid', (e) => {
            e.preventDefault();
            logFormEvent(form, 'invalid', {
                name: e.target.name,
                reason: getValidationMessage(e.target)
            });
            updateFieldValidationUI(e.target);
        }, true);

        form.addEventListener('reset', () => {
            logFormEvent(form, 'reset');
            form.querySelectorAll('.field-error').forEach((n) => n.remove());
            form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
            if (statusBox) statusBox.textContent = '';
        });

        form.addEventListener('submit', (e) => {
            const elements = Array.from(form.elements).filter((el) => el.name && typeof el.checkValidity === 'function');
            let firstInvalid = null;

            elements.forEach((el) => {
                updateFieldValidationUI(el);
                if (!el.checkValidity() && !firstInvalid) {
                    firstInvalid = el;
                }
            });

            if (firstInvalid) {
                e.preventDefault();
                firstInvalid.focus();
                logFormEvent(form, 'submit [blocked by validation]', { firstInvalid: firstInvalid.name });
                if (statusBox) {
                    statusBox.style.color = '#b91c1c';
                    statusBox.textContent = 'Перевірте виділені поля — частина даних не пройшла валідацію.';
                }
                return;
            }

            const formData = new FormData(form);
            const params = new URLSearchParams(formData);
            const actionUrl = form.getAttribute('action') || window.location.pathname;
            const fullGetUrl = `${actionUrl}?${params.toString()}`;

            logFormEvent(form, 'submit [valid GET]', {
                method: (form.method || 'get').toUpperCase(),
                queryString: params.toString(),
                fullGetUrl
            });

            if (statusBox) {
                statusBox.style.color = '#1e3a8a';
                statusBox.textContent = `Надсилання GET-запиту: ${fullGetUrl}`;
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        inspectCurrentGetParams();
        document.querySelectorAll('form').forEach(bindForm);
    });
})();