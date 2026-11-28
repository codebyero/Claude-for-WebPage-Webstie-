(function () {
    'use strict';
    var root = document.documentElement;

    // Dark / light mode switch (remembers the choice)
    var toggle = document.getElementById('theme-toggle');
    function applyTheme(theme) {
        root.dataset.theme = theme;
        if (!toggle) return;
        var light = theme === 'light';
        toggle.textContent = light ? 'Dark' : 'Light';
        toggle.setAttribute('aria-pressed', light ? 'true' : 'false');
        toggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    }
    applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
    if (toggle) toggle.addEventListener('click', function () {
        var next = root.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });

    // Billing period (monthly / yearly) updates prices and the order form
    var billing = 'monthly';
    var planSel = document.getElementById('f-plan');
    var billSel = document.getElementById('f-billing');
    var summary = document.querySelector('.order-summary');

    function updateSummary() {
        var price = document.querySelector('.plan [data-m]');
        var card = Array.prototype.find.call(document.querySelectorAll('.plan'), function (p) {
            return p.querySelector('.plan-name').textContent.indexOf(planSel.value) === 0;
        });
        var el = card && card.querySelector('.price');
        if (el && summary) {
            var yearly = billSel.value === 'yearly';
            summary.textContent = planSel.value + ' \u00b7 $' + (yearly ? el.dataset.y : el.dataset.m) + (yearly ? ' per year' : ' per month');
        }
    }
    function setBilling(mode) {
        billing = mode;
        document.querySelectorAll('[data-billing]').forEach(function (b) {
            b.setAttribute('aria-pressed', b.dataset.billing === mode ? 'true' : 'false');
        });
        document.querySelectorAll('.price').forEach(function (p) {
            p.textContent = '$' + (mode === 'yearly' ? p.dataset.y : p.dataset.m);
        });
        document.querySelectorAll('.period').forEach(function (p) {
            p.textContent = mode === 'yearly' ? 'per year' : 'per month';
        });
        billSel.value = mode;
        updateSummary();
    }
    document.querySelectorAll('[data-billing]').forEach(function (b) {
        b.addEventListener('click', function () { setBilling(b.dataset.billing); });
    });
    billSel.addEventListener('change', function () { setBilling(billSel.value); });
    planSel.addEventListener('change', updateSummary);
    document.querySelectorAll('[data-plan]').forEach(function (btn) {
        btn.addEventListener('click', function () { planSel.value = btn.dataset.plan; updateSummary(); });
    });
    setBilling(billing);

    // "To the top" button
    var top = document.getElementById('to-top');
    if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // Order form validation (demo: no backend, shows a confirmation only)
    var form = document.querySelector('.contact-form');
    var status = form.querySelector('.form-status');
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var domainOk = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var valid = true;
        form.querySelectorAll('.field').forEach(function (field) {
            var input = field.querySelector('input, select');
            var value = input.value.trim();
            var bad = !value || (input.type === 'email' && !emailOk.test(value)) || (input.name === 'domain' && !domainOk.test(value));
            field.classList.toggle('invalid', bad);
            input.setAttribute('aria-invalid', bad ? 'true' : 'false');
            if (bad && valid) { input.focus(); valid = false; }
        });
        if (valid) {
            status.textContent = 'Thank you. Your order for ' + summary.textContent + ' has been received (demo).';
            form.reset();
            planSel.value = 'Pro'; setBilling(billing);
        } else {
            status.textContent = 'Please check the highlighted fields.';
        }
    });
})();
