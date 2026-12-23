/* ==================== INITIALISATION ==================== */

const $ = id => document.getElementById(id);
const key = 'maison-barber-reviews-v1';

let reviews = [];
let rating = 0;

/* ==================== AVIS DE DÉMONSTRATION ==================== */

const examples = [
    {
        name: 'Client exemple — avis fictif',
        message: 'Un accueil chaleureux et une coupe soignée.',
        rating: 5
    },
    {
        name: 'Client exemple — avis fictif',
        message: 'Un salon agréable et une équipe attentive.',
        rating: 5
    }
];

/* ==================== RÉCUPÉRATION DES AVIS ==================== */

try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');

    if (Array.isArray(data)) {
        reviews = data.filter(review =>
            review &&
            typeof review.id === 'string' &&
            typeof review.name === 'string' &&
            typeof review.message === 'string' &&
            Number.isInteger(review.rating) &&
            review.rating >= 1 &&
            review.rating <= 5
        );
    }
} catch {
    reviews = [];
}

/* ==================== SAUVEGARDE ==================== */

function save() {
    try {
        localStorage.setItem(key, JSON.stringify(reviews));
        return true;
    } catch {
        return false;
    }
}

function showStatus(message) {
    if ($('status')) {
        $('status').textContent = message;
    }
}

/* ==================== AFFICHAGE DES AVIS ==================== */

function render() {
    const container = $('reviews');
    const summary = $('summary');
    const all = [...examples, ...reviews];

    const average = all.reduce(
        (sum, review) => sum + review.rating, 0
    ) / all.length;

    if (summary) {
        summary.textContent =
            `${average.toFixed(1)} / 5 · ${all.length} avis (dont ${examples.length} exemples fictifs)`;
    }

    if (!container) return;

    container.replaceChildren();

    all.forEach(review => {
        const card = document.createElement('article');

        // Note sur cinq étoiles

        const stars = document.createElement('div');
        stars.className = 'rating';
        stars.textContent =
            '★'.repeat(review.rating) +
            '☆'.repeat(5 - review.rating);
        stars.setAttribute('aria-label', `${review.rating} sur 5`);

        // Nom et commentaire

        const name = document.createElement('h3');
        name.textContent = review.name;

        const message = document.createElement('p');
        message.textContent = review.message;

        card.append(stars, name, message);

        // Seuls les avis saisis sur cet appareil sont supprimables.

        if (review.id) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'delete';
            button.textContent = 'Supprimer mon avis';

            button.addEventListener('click', () => {
                if (!confirm('Supprimer cet avis ?')) return;

                reviews = reviews.filter(item => item.id !== review.id);
                const saved = save();

                render();

                showStatus(
                    saved
                        ? 'Avis supprimé.'
                        : 'Avis retiré pour cette session uniquement.'
                );
            });

            card.append(button);
        }

        container.append(card);
    });
}

/* ==================== SYSTÈME D'ÉTOILES ==================== */

const starsContainer = $('stars');

function updateStars() {
    if (!starsContainer) return;

    [...starsContainer.children].forEach((button, index) => {
        button.classList.toggle('active', index < rating);
        button.setAttribute('aria-pressed', String(index + 1 === rating));
    });
}

if (starsContainer) {
    starsContainer.replaceChildren();

    for (let i = 1; i <= 5; i++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = '★';
        button.setAttribute('aria-label', `${i} étoile(s)`);
        button.setAttribute('aria-pressed', 'false');

        button.addEventListener('click', () => {
            rating = i;
            updateStars();
        });

        starsContainer.append(button);
    }
}

/* ==================== PUBLICATION DES AVIS ==================== */

$('reviewForm')?.addEventListener('submit', event => {
    event.preventDefault();

    const name = $('name')?.value.trim() || '';
    const message = $('message')?.value.trim() || '';

    if (!rating || !name || !message) {
        showStatus('Veuillez compléter tous les champs et choisir une note.');
        return;
    }

    reviews.push({
        id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
        name,
        message,
        rating
    });

    const saved = save();

    render();
    event.target.reset();

    rating = 0;
    updateStars();

    showStatus(
        saved
            ? 'Merci ! Cet avis de démonstration est enregistré sur cet appareil.'
            : 'Avis publié pour cette session uniquement.'
    );
});

/* ==================== LANCEMENT DES AVIS ==================== */

render();

/* ==================== MENU MOBILE ==================== */

const menu = $('menu');
const nav = $('nav');

if (menu && nav) {
    menu.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            menu.setAttribute('aria-expanded', 'false');
        });
    });
}

/* ==================== NAVIGATION CLAVIER ==================== */
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
        menu.focus();
    }
});

/* ==================== RÉSERVATION DE DÉMONSTRATION ==================== */
(() => {
    const form = $('booking-form');
    if (!form) return;
    const services = {
        coupe: { name: 'Coupe signature', price: 28, duration: 45 },
        barbe: { name: 'Rituel barbe', price: 18, duration: 30 },
        complet: { name: 'Coupe & barbe', price: 40, duration: 60 }
    };
    const barbers = ['Lucas', 'Adam', 'Thomas'];
    const storageKey = 'maison-barber-demo-booking-v2';
    const dateInput = $('booking-date');
    const serviceInput = $('service');
    const barberInput = $('barber');
    const slots = $('slots');
    const status = $('booking-status');
    const confirmation = $('booking-confirmation');
    let booking = null;
    let selectedTime = null;

    // Dates locales, sans conversion UTC (évite les décalages de jour).
    function dateKey(date) {
        return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
    }
    function parseDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
        const [year, month, day] = value.split('-').map(Number);
        const date = new Date(year, month-1, day, 12);
        return dateKey(date) === value ? date : null;
    }
    function labelDate(value) {
        const date = parseDate(value);
        return date ? new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(date) : 'À choisir';
    }
    function labelTime(minutes) {
        return String(Math.floor(minutes/60)).padStart(2,'0') + ':' + String(minutes%60).padStart(2,'0');
    }
    function closed(date) { return date.getDay() === 0 || date.getDay() === 1; }
    function datePlus(days) {
        const date = new Date(); date.setHours(12,0,0,0); date.setDate(date.getDate()+days); return date;
    }
    function allowedDate(date) {
        return date && dateKey(date) >= dateInput.min && dateKey(date) <= dateInput.max && !closed(date);
    }
    function availableTimes() {
        const date = parseDate(dateInput.value);
        if (!allowedDate(date)) return [];
        const now = new Date();
        const duration = services[serviceInput.value].duration;
        const results = [];
        for (let minute=9*60; minute+duration<=19*60; minute+=30) {
            const start = new Date(date.getTime()); start.setHours(Math.floor(minute/60),minute%60,0,0);
            if (start.getTime() >= now.getTime()+30*60000) results.push(minute);
        }
        return results;
    }
    function updateSummary() {
        const service = services[serviceInput.value];
        $('summary-service').textContent = service.name;
        $('summary-barber').textContent = booking?.barber || (barberInput.value === 'any' ? 'Sans préférence' : barberInput.value);
        $('summary-date').textContent = labelDate(dateInput.value);
        $('summary-time').textContent = selectedTime === null ? 'À choisir' : labelTime(selectedTime);
        $('summary-duration').textContent = service.duration+' min';
        $('summary-price').textContent = service.price+' €';
        $('mobile-booking-total').textContent = service.duration+' min · '+service.price+' €';
        $('confirm-booking').disabled = !!booking || selectedTime === null;
    }
    function renderSlots() {
        const date = parseDate(dateInput.value);
        const times = availableTimes();
        if (!times.includes(selectedTime)) selectedTime = null;
        slots.replaceChildren();
        const help = $('slot-help');
        if (!date) help.textContent = 'Sélectionnez une date.';
        else if (closed(date)) help.textContent = 'Le salon est fermé le dimanche et le lundi. Choisissez un autre jour.';
        else if (!allowedDate(date)) help.textContent = 'Choisissez une date dans les 60 prochains jours.';
        else if (!times.length) help.textContent = 'Aucun créneau restant pour cette journée.';
        else help.textContent = times.length+' créneaux fictifs disponibles.';
        for (const minute of times) {
            const label = document.createElement('label');
            label.className = 'slot';
            const input = document.createElement('input');
            input.type = 'radio'; input.name = 'time'; input.value = String(minute);
            input.checked = minute === selectedTime;
            input.disabled = !!booking;
            const span = document.createElement('span');
            span.textContent = labelTime(minute);
            input.addEventListener('change', () => { selectedTime=minute; status.textContent=''; updateSummary(); });
            label.append(input, span); slots.append(label);
        }
        updateSummary();
    }
    function saveBooking() {
        try {
            if (booking) localStorage.setItem(storageKey,JSON.stringify(booking));
            else localStorage.removeItem(storageKey);
            return true;
        } catch { return false; }
    }
    function setLocked(locked) {
        [serviceInput,barberInput,dateInput].forEach(input=>input.disabled=locked);
        for (const input of slots.querySelectorAll('input')) input.disabled=locked;
        updateSummary();
    }
    function displayBooking(focus=false) {
        confirmation.hidden = !booking;
        if (booking) {
            $('confirmation-text').textContent = services[booking.service].name+' avec '+booking.barber+' · '+labelDate(booking.date)+' à '+labelTime(booking.time)+' · '+services[booking.service].price+' €.';
            setLocked(true);
            if (focus) confirmation.focus({preventScroll:true});
        } else setLocked(false);
    }
    dateInput.min=dateKey(datePlus(0));
    dateInput.max=dateKey(datePlus(60));
    let initial=datePlus(0);
    for(let i=0;i<7;i++){
        dateInput.value=dateKey(initial);
        if(availableTimes().length)break;
        initial=datePlus(i+1);
    }
    // Une réservation locale par appareil ; possibilité de l'annuler à tout moment.
    try {
        const data=JSON.parse(localStorage.getItem(storageKey)||'null');
        if(data && services[data.service] && barbers.includes(data.barber) && allowedDate(parseDate(data.date)) && Number.isInteger(data.time) && data.time>=540 && data.time+services[data.service].duration<=1140 && data.time%30===0) {
            const when=parseDate(data.date); when.setHours(Math.floor(data.time/60),data.time%60,0,0);
            if(when>Date.now()){
                booking=data;serviceInput.value=data.service;barberInput.value=data.barber;dateInput.value=data.date;selectedTime=data.time;
            }else localStorage.removeItem(storageKey);
        }
    }catch{}
    [dateInput,serviceInput,barberInput].forEach(input=>input.addEventListener('change',()=>{selectedTime=null; status.textContent='';renderSlots();}));
    document.querySelectorAll('[data-service],[data-barber]').forEach(link=>link.addEventListener('click',()=>{
        if(booking){status.textContent='Annulez d’abord votre réservation de démonstration pour la modifier.';return;}
        if(link.dataset.service)serviceInput.value=link.dataset.service;
        if(link.dataset.barber)barberInput.value=link.dataset.barber;
        selectedTime=null;renderSlots();
    }));
    form.addEventListener('submit',event=>{
        event.preventDefault();
        if(booking || !availableTimes().includes(selectedTime)){
            status.textContent='Choisissez un créneau valide.';renderSlots();return;
        }
        booking={service:serviceInput.value,barber:barberInput.value==='any'?barbers[0]:barberInput.value,date:dateInput.value,time:selectedTime};
        const saved=saveBooking();
        status.textContent=saved?'Simulation enregistrée sur cet appareil. Aucun envoi réel.':'Simulation confirmée pour cette session seulement. Aucun envoi réel.';
        displayBooking(true);
        confirmation.scrollIntoView({block:'nearest'});
    });
    $('cancel-booking').addEventListener('click',()=>{
        booking=null; saveBooking();selectedTime=null;displayBooking();renderSlots();
        status.textContent='Simulation annulée. Vous pouvez choisir un nouveau créneau.';
        serviceInput.focus();
    });
    renderSlots();
    // Si le rendez-vous déjà enregistré est imminent, préserver son heure dans le récapitulatif.
    if(booking){selectedTime=booking.time;displayBooking();}
})();
if (
    'IntersectionObserver' in window &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    document.querySelectorAll(
        'section:not(.hero) h2, .split, .gallery img, .cards article, details'
    ).forEach(element => {
        observer.observe(element);
    });
}