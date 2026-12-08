# Martinez Enterprise — Catálogo Digital & Automatización de Pedidos 🛍️

Plataforma web comercial orientada a digitalizar la operación de venta mayorista y minorista de **Martinez Outlet**, centralizando el catálogo de productos y automatizando la generación de pedidos hacia WhatsApp Business.

## 🎯 Problema que resuelve
La gestión comercial dependía de enviar fotos, precios y disponibilidad manualmente por chat, generando fricción en la compra, demoras en la atención y desorden al consolidar pedidos de distintos clientes.

## 🛠️ Stack Tecnológico
- **Frontend & Framework:** Next.js, React, JavaScript (ES6+), HTML5, CSS3
- **Integración Comercial:** Generación dinámica de órdenes estructuradas para WhatsApp Business
- **Control de Versiones y Despliegue:** Git, GitHub, Vercel

## 🧠 Decisiones técnicas tomadas
- **Flujo de compra sin fricción (Checkout directo a WhatsApp):** En lugar de obligar al cliente a crear una cuenta o integrar una pasarela compleja desde el día uno, decidí diseñar un carrito ligero que arma automáticamente un mensaje estructurado con productos, cantidades y subtotal listo para enviar por WhatsApp.
- **Separación de catálogo mayorista y minorista:** Estructuré los datos de productos para manejar reglas de visualización y precios claros según el tipo de compra, evitando confusiones en la cotización.
- **Arquitectura modular:** Dividí el catálogo, filtros y resumen de pedido en componentes reutilizables para facilitar el mantenimiento y futuras integraciones con base de datos.

## 🤖 Uso de IA y verificación
- Utilicé herramientas de IA generativa como apoyo para acelerar el maquetado de componentes y estructurar la lógica inicial del carrito.
- **Verificación y corrección:** La propuesta inicial de la IA generaba enlaces de WhatsApp sin codificar correctamente caracteres especiales ni saltos de línea, rompiendo el formato del pedido en dispositivos móviles. Detecté el fallo al probar el flujo en mi propio teléfono, corregí manualmente la serialización con `encodeURIComponent` y validé el formato final tanto en móvil como en escritorio.

## ✅ Cómo se comprobó
- **Pruebas de flujo completo (End-to-End manual):** Selección de múltiples productos, actualización de cantidades, cálculo de subtotales y verificación del mensaje generado en WhatsApp.
- **Pruebas responsive:** Validación de la interfaz en pantalla móvil (donde ocurre la mayor parte del tráfico comercial) y escritorio.
- **Revisión de código:** Limpieza de componentes y verificación antes de cada push al repositorio.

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
