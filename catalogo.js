// Los precios se editan en precios.json
const lista = document.getElementById('piezas');
const pesos = n => '$' + n.toLocaleString('es-AR');
const crear = (tag, props = {}, ...hijos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...hijos);
    return el;
};

function tarjeta(pieza, i) {
    const opciones = Object.entries(pieza.precios).map(([nombre, precio], j) => crear('label', {},
        crear('input', { type: 'radio', name: 'pieza-' + i, value: nombre, checked: j === 0 }),
        crear('span', { textContent: nombre }),
        crear('strong', { textContent: pesos(precio) })));
    const cantidad = crear('input', { type: 'number', min: 0, max: 9999, value: 0, inputMode: 'numeric' });
    cantidad.setAttribute('aria-label', 'Cantidad de ' + pieza.nombre);
    const paso = (texto, n, ayuda) => {
        const b = crear('button', { type: 'button', textContent: texto });
        b.setAttribute('aria-label', ayuda + ' ' + pieza.nombre);
        b.addEventListener('click', () => { cantidad.value = Math.max(0, (parseInt(cantidad.value) || 0) + n); sumar(); });
        return b;
    };
    const foto = crear('span', { className: 'marco' }, crear('img', { src: 'img/' + pieza.foto, width: 960, height: 1200, alt: '', loading: 'lazy' }));
    const grupo = crear('fieldset', {}, crear('legend', { textContent: pieza.nombre }), ...opciones);
    return crear('li', {}, foto, crear('div', {}, grupo,
        crear('div', { className: 'cantidad' }, paso('−', -1, 'Quitar'), cantidad, paso('+', 1, 'Agregar'))));
}

function sumar() {
    const pedido = [...lista.children].map((li, i) => {
        const opcion = li.querySelector('input[type=radio]:checked').value;
        const cantidad = Math.min(9999, Math.max(0, parseInt(li.querySelector('input[type=number]').value) || 0));
        return { nombre: datos.piezas[i].nombre, opcion, cantidad, precio: datos.piezas[i].precios[opcion] };
    }).filter(p => p.cantidad);
    const unidades = pedido.reduce((t, p) => t + p.cantidad, 0);
    const total = pedido.reduce((t, p) => t + p.cantidad * p.precio, 0);
    const empresarial = pedido.some(p => p.cantidad > 10);
    document.getElementById('pedido').hidden = !unidades;
    document.body.classList.toggle('con-pedido', unidades > 0);
    document.getElementById('total').textContent = `${pesos(total)} estimado`;
    document.getElementById('detalle').textContent = `${unidades} ${unidades === 1 ? 'pieza' : 'piezas'}, sin envío.` + (empresarial ? ' Más de 10: consultá el precio empresarial.' : '');
    const texto = ['Hola Ignacio, vengo de la web y quería pedir estos grabados:',
        ...pedido.map(p => `- ${p.cantidad} x ${p.nombre} (${p.opcion})`),
        `Total estimado de lista: ${pesos(total)}`].join('\n');
    document.getElementById('enviar').href = 'https://wa.me/5493492302853?text=' + encodeURIComponent(texto);
}

let datos;
fetch('precios.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => {
    datos = d;
    document.getElementById('actualizado').textContent = 'Última actualización: ' + d.actualizado + '.';
    document.getElementById('envio').textContent = `A sucursal o a domicilio: ${pesos(d.envio)}.`;
    lista.replaceChildren(...d.piezas.map(tarjeta));
    lista.addEventListener('input', sumar);
    dispatchEvent(new Event('contenido-listo'));
}).catch(() => {
    lista.replaceChildren();
    document.getElementById('actualizado').textContent = 'No pudimos cargar los precios. Pedilos por WhatsApp y te los pasamos.';
});
