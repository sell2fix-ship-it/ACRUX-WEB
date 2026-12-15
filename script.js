// Spanish pages live under /es/ and set <html lang="es">
const IS_ES = (document.documentElement.lang || '').toLowerCase().startsWith('es');

// Send a GA4 event if the Google tag is loaded (no personal data is sent)
function trackEvent(name, params) {
    if (typeof gtag === 'function') {
        gtag('event', name, Object.assign({ transport_type: 'beacon' }, params || {}));
    }
}

// Phone taps: any tel: link on any page, including links added later
document.addEventListener('click', function(e) {
    const link = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (link) {
        trackEvent('phone_call_click', {
            link_text: (link.textContent || '').trim().slice(0, 100),
            language: IS_ES ? 'es' : 'en',
            page_path: window.location.pathname
        });
    }
}, true);

document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.nav');

    if (mobileMenuToggle && nav) {
        mobileMenuToggle.addEventListener('click', function() {
            const open = nav.classList.toggle('active');
            mobileMenuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        const navLinks = nav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                nav.classList.remove('active');
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Shared EmailJS sender
    async function sendViaEmailJS(params) {
        const emailjsPayload = {
            service_id: 'service_utvgzgj',
            template_id: 'template_uco8l4a',
            user_id: 'bXF5c1UFpUY4KtofM',
            template_params: {
                from_name: params.name,
                from_email: params.email || '',
                phone: params.phone,
                property_address: params.address || params.property_address || '',
                situation: params.situation || 'Not specified',
                price_range: params.price_range || 'Not specified',
                message: (IS_ES ? '[LEAD EN ESPAÑOL] ' : '') + (params.message || 'No additional details provided'),
                to_email: 'info@acruxtrust.com'
            }
        };

        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(emailjsPayload)
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || 'Failed to send');
        }
    }

    // Generic form handler
    function attachFormHandler(formId) {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', async function(e) {
            e.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = IS_ES ? 'Enviando...' : 'Sending...';

            const formData = new FormData(form);
            const data = Object.fromEntries(formData);

            try {
                await sendViaEmailJS(data);
                trackEvent('generate_lead', {
                    form_id: formId,
                    language: IS_ES ? 'es' : 'en',
                    situation: data.situation || 'Not specified',
                    page_path: window.location.pathname
                });
                alert(IS_ES
                    ? '¡Gracias! Lo contactaremos en menos de 24 horas con una oferta justa en efectivo.'
                    : 'Thank you for your submission! We will contact you within 24 hours with a fair cash offer.');
                form.reset();
            } catch (error) {
                console.error('Form submission error:', error);
                alert(IS_ES
                    ? 'Hubo un error al enviar su mensaje. Intente de nuevo o llámenos al (305) 925-2475.'
                    : 'There was an error sending your message. Please try again or call us at (305) 925-2475.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    // Attach to both forms
    attachFormHandler('offer-form');
    attachFormHandler('offer-form-2');

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const headerEl = document.querySelector('.header');
                    const headerOffset = (headerEl ? headerEl.offsetHeight : 80) + 12;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                }
            }
        });
    });

    // Header scroll shadow
    const header = document.querySelector('.header');
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 100) {
            header.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
        } else {
            header.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
        }
    });

    // Acrux Name Popup
    const acruxBtn = document.getElementById('acrux-name-btn');
    const acruxPopup = document.getElementById('acrux-popup');
    const popupClose = document.getElementById('popup-close');

    if (acruxBtn && acruxPopup) {
        acruxBtn.addEventListener('click', function() {
            acruxPopup.classList.add('active');
        });

        if (popupClose) {
            popupClose.addEventListener('click', function() {
                acruxPopup.classList.remove('active');
            });
        }

        acruxPopup.addEventListener('click', function(e) {
            if (e.target === acruxPopup) {
                acruxPopup.classList.remove('active');
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && acruxPopup.classList.contains('active')) {
                acruxPopup.classList.remove('active');
            }
        });
    }
});
