
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');

if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
        const expanded =
            menuButton.getAttribute('aria-expanded') === 'true';

        menuButton.setAttribute('aria-expanded', String(!expanded));
        navigation.classList.toggle('open', !expanded);
    });
}

const themeButton = document.querySelector('#theme-toggle');

if (themeButton) {
    themeButton.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-theme');

        themeButton.textContent = isLight ? '🌙 Dark Mode' : '☀️ Light Mode';

        themeButton.setAttribute(
            'aria-label',
            isLight ? 'Switch to dark theme' : 'Switch to light theme'
        );
    });
}

document.querySelectorAll('[data-year]').forEach(element => {
    element.textContent = new Date().getFullYear();
});

const contactForm = document.querySelector('#contact-form');

if (contactForm) {
    contactForm.addEventListener('submit', event => {
        event.preventDefault();

        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            return;
        }

        document.querySelector('#form-status').textContent =
            'Your form is valid!';

        contactForm.reset();
    });
}
