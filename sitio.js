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

// Recuadros de carga: titilan en el lugar de cada foto o video hasta que la imagen está lista.
function esperarImagenes() {
    document.querySelectorAll('.marco:not(.lista)').forEach(marco => {
        const media = marco.querySelector('img, video');
        if (!media) return;
        const lista = () => marco.classList.add('lista');
        let img = media;
        if (media.tagName === 'VIDEO') {
            img = new Image();
            img.src = media.poster;
        }
        if (img.complete) return lista();
        img.addEventListener('load', lista);
        img.addEventListener('error', lista);
    });
}
esperarImagenes();
addEventListener('contenido-listo', esperarImagenes);

// Aparición al bajar. Solo se ocultan los elementos que todavía no se vieron.
function animar() {
    if (quieto) return;
    const partes = 'section h2, .productos li, .tira figure, .empresas > *, .empresas li, dl > div, .contacto > *, #trabajos li, #piezas li, .cierre';
    const aparicion = new IntersectionObserver(items => {
        items.filter(i => i.isIntersecting).forEach(({ target }, n) => {
            target.style.setProperty('--espera', Math.min(n, 5) * 90 + 'ms');
            target.classList.add('visto');
            aparicion.unobserve(target);
        });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll(partes).forEach(el => {
        if (el.classList.contains('aparece') || el.getBoundingClientRect().top < innerHeight) return;
        el.classList.add('aparece');
        aparicion.observe(el);
    });
}
animar();
addEventListener('contenido-listo', animar);
