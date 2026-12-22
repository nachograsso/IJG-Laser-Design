// Las piezas se editan en piezas.json.
const lista = document.getElementById('piezas');
const crear = (tag, props = {}, ...hijos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...hijos);
    return el;
};

function tarjeta(pieza) {
    const cantidad = crear('input', { type: 'number', min: 0, max: 9999, value: 0, inputMode: 'numeric' });
    cantidad.setAttribute('aria-label', 'Cantidad de ' + pieza.nombre);
    const paso = (texto, n, ayuda) => {
        const b = crear('button', { type: 'button', textContent: texto });
        b.setAttribute('aria-label', ayuda + ' ' + pieza.nombre);
        b.addEventListener('click', () => { cantidad.value = Math.max(0, (parseInt(cantidad.value) || 0) + n); sumar(); });
        return b;
    };
    const foto = crear('span', { className: 'marco' }, crear('img', { src: 'img/' + pieza.foto, width: 960, height: 1200, alt: '', loading: 'lazy' }));
    return crear('li', {}, foto, crear('div', {},
        crear('h2', { textContent: pieza.nombre }),
        crear('div', { className: 'cantidad' }, paso('−', -1, 'Quitar'), cantidad, paso('+', 1, 'Agregar'))));
}

function sumar() {
    const pedido = [...lista.children].map((li, i) => {
        const cantidad = Math.min(9999, Math.max(0, parseInt(li.querySelector('input[type=number]').value) || 0));
        return { ...datos.piezas[i], cantidad };
    }).filter(p => p.cantidad);
    const unidades = pedido.reduce((t, p) => t + p.cantidad, 0);
    const empresarial = pedido.some(p => p.cantidad > 10);
    document.getElementById('pedido').hidden = !unidades;
    document.body.classList.toggle('con-pedido', unidades > 0);
    document.getElementById('total').textContent = `${unidades} ${unidades === 1 ? 'pieza' : 'piezas'}`;
    document.getElementById('detalle').textContent = empresarial ? 'Más de 10 iguales: precio empresarial.' : 'Te pasamos el presupuesto por WhatsApp.';
    const texto = ['Hola Ignacio, vengo de la web y quería un presupuesto para:',
        ...pedido.map(p => `- ${p.cantidad} x ${p.nombre}`)].join('\n');
    document.getElementById('enviar').href = 'https://wa.me/5493492302853?text=' + encodeURIComponent(texto);
}

let datos;
fetch('piezas.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => {
    datos = d;
    lista.replaceChildren(...d.piezas.map(p => tarjeta(p)));
    lista.addEventListener('input', sumar);
    dispatchEvent(new Event('contenido-listo'));
}).catch(() => {
    lista.replaceChildren();
    const aviso = document.getElementById('aviso');
    aviso.textContent = 'No pudimos cargar el catálogo. Escribinos por WhatsApp y te pasamos el presupuesto.';
    aviso.hidden = false;
});
