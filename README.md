# Martinez Outlet

Primera versión del catálogo de skincare y belleza. Creada con React 19, Vite y Lucide; funciona sin servidor de datos ni panel de administración.

## Ejecutar

Requiere Node.js 20.19+ o 22.12+ y pnpm 11.25.

```sh
pnpm install
pnpm dev
```

El enlace local se muestra en la terminal. Para una compilación lista para alojamiento estático:

```sh
pnpm build
pnpm preview
```

La carpeta `dist/` contiene la web compilada.

## Catálogo y pedidos

- `src/data/products.json`: nombres, categorías, líneas, precios referenciales y fotos.
- `public/assets/`: imágenes originales aportadas para la tienda.
- `src/store.js`: número de WhatsApp, moneda, filtros y formato del pedido.
- WhatsApp de destino: **+51 996 112 905**.
- El carrito se guarda solamente en el navegador del visitante. No se almacenan datos personales ni se procesa un pago.
- El botón de pedido abre WhatsApp con el mensaje preparado. El cliente revisa y envía el mensaje.

Los precios se tomaron de los campos completados del PDF `Catalogo Dr Rashel Octubre 2026.pdf` proporcionado por la tienda. Hay 43 fichas: 40 presentaciones disponibles en el PDF y cuatro variantes de la crema hidratante de 160 ml, cada una a S/ 28.00, en lugar de una ficha agrupada.

Se excluyeron las entradas AGOTADO y, por precaución, leche limpiadora de vitamina C 100 ml (página 42), gel limpiador de vitamina C 80 g (página 43) y protector solar Ultralight SPF 80 100 g (página 75): tienen precio, pero conservan una indicación de no disponible. Incorporarlos cuando la tienda confirme su disponibilidad.

## Verificación

```sh
node --test tests/store.test.mjs
```

La publicación inicial en Sites es privada, para revisar esta primera versión antes de compartirla con clientes.
