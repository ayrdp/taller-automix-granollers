/* Taller Automix: abierto/cerrado con el horario de Google y mensaje de WhatsApp que se compone al elegir. */
(() => {
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const OPEN = 8 * 60, CLOSE = 17 * 60; // lunes a viernes

  // hora de Granollers, aunque el visitante esté en otro huso
  const parts = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).reduce((o, p) => (o[p.type] = p.value, o), {});
  const map = { dom: 0, lun: 1, mar: 2, mié: 3, jue: 4, vie: 5, sáb: 6 };
  const day = map[(parts.weekday || '').replace('.', '').slice(0, 3)] ?? new Date().getDay();
  const min = parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10);
  const weekday = day >= 1 && day <= 5;
  const open = weekday && min >= OPEN && min < CLOSE;

  let short, long;
  if (open) {
    short = `Abierto ahora, hasta las 17:00`;
    long = `Hoy ${DIAS[day]}: abierto hasta las 17:00.`;
  } else if (weekday && min < OPEN) {
    short = `Cerrado ahora. Abre hoy a las 8:00`;
    long = `Hoy ${DIAS[day]}: abre a las 8:00.`;
  } else {
    const next = (day >= 1 && day <= 4) ? 'mañana' : 'el lunes';
    short = `Cerrado ahora. Abre ${next} a las 8:00`;
    long = `Ahora está cerrado. Abre ${next} a las 8:00.`;
  }
  document.querySelectorAll('[data-status]').forEach(el => el.textContent = short);
  document.querySelectorAll('[data-status-long]').forEach(el => el.textContent = long);
  if (open) document.querySelectorAll('.today').forEach(el => el.classList.add('is-open'));
  const row = document.querySelector(`.days tr[data-day="${day}"]`);
  if (row) row.classList.add('is-today');

  // el logo pequeño solo aparece cuando el nombre grande sale de pantalla
  const top = document.querySelector('.top'), mark = document.querySelector('.wordmark');
  if (top && mark && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => top.classList.toggle('at-hero', e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' }).observe(mark);
  }

  // mensaje de WhatsApp
  const msg = document.querySelector('[data-msg]');
  const bubble = document.querySelector('.bubble');
  const wa = document.querySelector('[data-wa]');
  const chips = [...document.querySelectorAll('.chip')];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const base = 'Hola, quiero pedir cita para ';
  const pick = (service, scroll) => {
    msg.textContent = service + '.';
    wa.href = 'https://wa.me/34605632687?text=' + encodeURIComponent(base + service + '.');
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.service === service)));
    if (!RM) { bubble.classList.add('tick'); setTimeout(() => bubble.classList.remove('tick'), 250); }
    if (scroll) document.getElementById('cita').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  };
  chips.forEach(c => { c.setAttribute('aria-pressed', 'false'); c.addEventListener('click', () => pick(c.dataset.service, false)); });
  document.querySelectorAll('.list__row').forEach(b => b.addEventListener('click', () => pick(b.dataset.service, true)));
})();
