POKECARDS MARKET - PARCIAL #2

Descripcion:
Aplicacion web interactiva que consume datos de la Pokemon TCG API para mostrar
cartas coleccionables dinamicas con imagenes oficiales, rareza, tipo, set y
precio real de mercado. Permite realizar compras simuladas mediante integracion
con PayPal Sandbox.

Como ejecutar:
1. Abre la carpeta pokecards-market.
2. Abre index.html en el navegador.
3. Recomendado: usar Live Server en Visual Studio Code.
4. Asegurate de tener conexion a internet (Pokemon TCG API + PayPal).

Funcionalidades:
- Consumo de datos desde Pokemon TCG API (api.pokemontcg.io).
- Muestra 40 cartas dinamicas con imagen oficial.
- Cada carta incluye imagen oficial TCG, nombre, tipo, rareza, set y precio.
- Identificacion de cartas exclusivas como "Carta Exclusiva".
- Filtro por nombre.
- Filtro por tipo.
- Ordenamiento por precio ascendente/descendente y nombre A-Z.
- Modal interactivo para compra con detalle completo de la carta.
- Integracion con PayPal Sandbox.
- Validacion de pago mediante evento onApprove.
- Desbloqueo automatico de carta al aprobar el pago.
- Mensajes visuales de compra exitosa, pago cancelado y error.
- Almacenamiento de compras en LocalStorage.
- Seccion "Mis compras" con historial visual.
- Diseno responsive con animaciones modernas.

Configuracion de PayPal:
1. Crear app en https://developer.paypal.com
2. Ir a Apps & Credentials.
3. Seleccionar entorno Sandbox.
4. Crear una aplicacion.
5. Copiar el Client ID.
6. Reemplazar en index.html el valor de client-id.

Credenciales de prueba (PayPal Sandbox):

  Comprador (Personal/Buyer):
  Email:      sb-drrif50925683@personal.example.com
  Contrasena: E,<2zOIV

Pasos para probar el pago:
1. Abrir la aplicacion y seleccionar una carta.
2. Hacer clic en "Comprar".
3. En el modal, hacer clic en el boton de PayPal.
4. Iniciar sesion con las credenciales de prueba indicadas arriba.
5. Completar la compra con saldo Sandbox.
6. La carta se desbloqueara automaticamente al confirmar el pago.

Notas importantes:
- El sistema utiliza PayPal Sandbox, no se usa dinero real.
- Si PayPal no carga, se habilita un boton de simulacion de pago.
- Las compras se almacenan en LocalStorage del navegador.
