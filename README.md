# Martinez Outlet

Primera versión del catálogo de skincare y belleza. Creada con React 19, Vite y Lucide; funciona sin servidor de datos ni panel de administración.

## Ejecutar

Requiere Node.js 24 y pnpm 11.25.0, las versiones fijadas para desarrollo y despliegue.

```sh
pnpm install --frozen-lockfile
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

## Desplegar en Vercel

El código de la aplicación debe quedar en la raíz del repositorio privado `Francys999/martinez-enterprise`. Al importar ese repositorio en Vercel:

- Usar la raíz `.` y el preset **Vite**. `vercel.json` fija `pnpm build` y la carpeta de salida `dist`.
- Usar Node.js **24.x**, fijado también en `package.json`.
- Añadir la variable de compilación **`ENABLE_EXPERIMENTAL_COREPACK=1`** en los entornos Preview y Production. Así Vercel respeta `packageManager: pnpm@11.25.0`; el formato del lock por sí solo puede seleccionar otra versión de pnpm.
- Mantener el comando de instalación automático. No hacen falta claves de API ni variables de entorno para el catálogo o WhatsApp.

Vercel genera una URL para revisar cada despliegue y puede publicar los cambios de la rama de producción al conectar el repositorio. El código permanece privado en GitHub; la privacidad de las vistas web depende de la configuración de protección del proyecto en Vercel.

Las carpetas `node_modules/`, `dist/`, `.sites-runtime/` y `.vercel/`, y los archivos `.env*`, están excluidos del repositorio. `.env.example` puede usarse para documentar variables sin incluir credenciales.

Referencias: [gestores de paquetes](https://vercel.com/docs/package-managers), [Corepack y compilaciones](https://vercel.com/docs/builds/configure-a-build#corepack) y [versiones de Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
