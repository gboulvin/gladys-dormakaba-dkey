# Dormakaba dKey

Desbloquee sus cerraduras Dormakaba dKey desde Gladys, por Bluetooth local.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Dormakaba dKey** y pulse **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** e indique:

- **Dirección Bluetooth**: dirección MAC de la cerradura (p. ej. `AA:BB:CC:DD:EE:FF`);
- **Código de activación**: el código de la tarjeta dKey;
- **Intervalo de actualización**: frecuencia de lectura de la cerradura (mínimo 60 s).

Use **Probar la conexión con la cerradura** y añada el dispositivo desde la lista de descubrimiento. El acceso es solo local: el host de Gladys debe estar al alcance Bluetooth de la cerradura.

> **Limitación:** esta versión incluye la lógica de la integración (dispositivo, escenas, widget) pero aún no un transporte de radio Bluetooth, por lo que una cerradura real no es accesible. La prueba de conexión la indica como inaccesible.

## Uso

El dispositivo tiene una función **Cerradura** (1 = bloqueada) y una función **Batería**. Una dKey se vuelve a bloquear sola: solo se puede **desbloquear** (valor 0); bloquearla a distancia se rechaza.

## Escenas y paneles

- **Disparador** _Estado de la cerradura modificado_: se emite cuando una lectura ve la cerradura bloqueada o desbloqueada (filtros cerradura y estado; variable `state`). Las órdenes enviadas desde Gladys no lo disparan, para evitar bucles.
- **Acciones** _Desbloquear una cerradura_ (salida `unlocked`) y _Actualizar una cerradura_ (salida `locked`).
- **Widget** _Cerradura Dormakaba_: estado, batería, conexión y botón de desbloqueo.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-dormakaba-dkey/issues).
