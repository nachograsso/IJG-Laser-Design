// Los precios se editan en precios.json. "fiestas" vale hasta la fecha indicada, inclusive;
// al día siguiente la página pasa sola a "precio".
const lista = document.getElementById('piezas');
const pesos = n => '$' + n.toLocaleString('es-AR');
const crear = (tag, props = {}, ...hijos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...hijos);
    return el;
};

// Fecha de hoy en Argentina, como AAAA-MM-DD
const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
const enFiestas = pieza => Boolean(datos.fiestas && pieza.fiestas && hoy() <= datos.fiestas.hasta);
const vigente = pieza => enFiestas(pieza) ? pieza.fiestas : pieza.precio;
function fechaLarga(fecha, masDias = 0) {
    const d = new Date(fecha + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + masDias);
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

function tarjeta(pieza) {
    const promo = enFiestas(pieza);
    const cantidad = crear('input', { type: 'number', min: 0, max: 9999, value: 0, inputMode: 'numeric' });
    cantidad.setAttribute('aria-label', 'Cantidad de ' + pieza.nombre);
    const paso = (texto, n, ayuda) => {
        const b = crear('button', { type: 'button', textContent: texto });
        b.setAttribute('aria-label', ayuda + ' ' + pieza.nombre);
        b.addEventListener('click', () => { cantidad.value = Math.max(0, (parseInt(cantidad.value) || 0) + n); sumar(); });
        return b;
    };
    const foto = crear('span', { className: 'marco' }, crear('img', { src: 'img/' + pieza.foto, width: 960, height: 1200, alt: '', loading: 'lazy' }));
    const detalle = (pieza.grabado ? `Grabado ${pieza.grabado}, por unidad` : 'Por unidad');
    return crear('li', {}, foto, crear('div', {},
        crear('h2', { textContent: pieza.nombre }),
        crear('p', { className: 'precio' },
            ...(promo ? [crear('em', { textContent: datos.fiestas.etiqueta })] : []),
            crear('strong', { textContent: pesos(vigente(pieza)) }),
            crear('span', { textContent: detalle }),
            ...(promo ? [crear('span', { className: 'despues' },
                crear('b', { textContent: `Ahorrás ${pesos(pieza.precio - pieza.fiestas)} antes de la suba` }),
                crear('span', { textContent: `Desde el ${fechaLarga(datos.fiestas.hasta, 1)}: ${pesos(pieza.precio)}` }))] : [])),
        crear('div', { className: 'cantidad' }, paso('−', -1, 'Quitar'), cantidad, paso('+', 1, 'Agregar'))));
}

function sumar() {
    const pedido = [...lista.children].map((li, i) => {
        const cantidad = Math.min(9999, Math.max(0, parseInt(li.querySelector('input[type=number]').value) || 0));
        return { ...datos.piezas[i], cantidad };
    }).filter(p => p.cantidad);
    const unidades = pedido.reduce((t, p) => t + p.cantidad, 0);
    const total = pedido.reduce((t, p) => t + p.cantidad * vigente(p), 0);
    const empresarial = pedido.some(p => p.cantidad > 10);
    document.getElementById('pedido').hidden = !unidades;
    document.body.classList.toggle('con-pedido', unidades > 0);
    document.getElementById('total').textContent = `${pesos(total)} estimado`;
    document.getElementById('detalle').textContent = `${unidades} ${unidades === 1 ? 'pieza' : 'piezas'}, sin envío.` + (empresarial ? ' Más de 10: consultá el precio empresarial.' : '');
    const texto = ['Hola Ignacio, vengo de la web y quería pedir estos grabados:',
        ...pedido.map(p => `- ${p.cantidad} x ${p.nombre}${p.grabado ? ` (${p.grabado})` : ''}`),
        `Total estimado de lista: ${pesos(total)}`].join('\n');
    document.getElementById('enviar').href = 'https://wa.me/5493492302853?text=' + encodeURIComponent(texto);
}

let datos;
fetch('precios.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => {
    datos = d;
    if (d.piezas.some(enFiestas)) {
        const dias = Math.round((Date.parse(d.fiestas.hasta) - Date.parse(hoy())) / 864e5);
        const aviso = document.getElementById('promo');
        aviso.textContent = `Precios de fiestas hasta el ${fechaLarga(d.fiestas.hasta)}. ` + (dias === 0 ? 'Último día.' : dias === 1 ? 'Queda 1 día.' : `Quedan ${dias} días.`);
        aviso.hidden = false;
    }
    document.getElementById('actualizado').textContent = 'Última actualización: ' + d.actualizado + '.';
    document.getElementById('envio').textContent = `A sucursal o a domicilio: ${pesos(d.envio)}.`;
    lista.replaceChildren(...d.piezas.map(p => tarjeta(p)));
    lista.addEventListener('input', sumar);
    dispatchEvent(new Event('contenido-listo'));
}).catch(() => {
    lista.replaceChildren();
    document.getElementById('actualizado').textContent = 'No pudimos cargar los precios. Pedilos por WhatsApp y te los pasamos.';
});
