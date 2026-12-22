// Videos: se reproducen solo cuando están a la vista. Con "reducir movimiento" se muestran controles.
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const videos = document.querySelectorAll('video');
if (quieto) {
    videos.forEach(v => { v.controls = true; });
} else {
    const vista = new IntersectionObserver(items => items.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) target.play().catch(e => { if (e.name === 'NotAllowedError') target.controls = true; });
        else target.pause();
    }), { threshold: 0.25 });
    videos.forEach(v => vista.observe(v));
}

// Galería: filtros. galeria.html#vasos abre directamente esa categoría.
const botones = [...document.querySelectorAll('[data-filtro]')];
function filtrar(cat) {
    botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.filtro === cat));
    document.querySelectorAll('[data-cat]').forEach(li => { li.hidden = cat !== 'todos' && li.dataset.cat !== cat; });
}
function desdeEnlace() {
    const cat = location.hash.slice(1);
    filtrar(botones.some(b => b.dataset.filtro === cat) ? cat : 'todos');
}
if (botones.length) {
    botones.forEach(b => b.addEventListener('click', () => {
        history.replaceState(null, '', '#' + b.dataset.filtro);
        filtrar(b.dataset.filtro);
    }));
    addEventListener('hashchange', desdeEnlace);
    desdeEnlace();
}

// Celular: el botón flotante aparece recién cuando el de la portada queda fuera de la vista.
const flotante = document.querySelector('.wa');
const principal = document.querySelector('.portada .boton');
if (flotante && principal) {
    new IntersectionObserver(([e]) => { flotante.hidden = e.isIntersecting; }).observe(principal);
}
