---
title: Primera conexión
description: Cómo vincular la app web o el teléfono con el servidor.
sidebar:
  order: 4
---

Con el servidor [instalado](../instalacion/) y en marcha, la app necesita saber dónde está.

## Dónde se abre la app

- **En el navegador:** el propio servidor sirve la app en el puerto 4100. En el equipo del servidor
  se abre en `http://localhost:4100`. Desde otro equipo de la red, con la dirección del servidor,
  por ejemplo `http://192.168.1.101:4100`. El panel del servidor muestra esa dirección en la
  tarjeta **Vincular un teléfono**, marcada como «red local».
- **En el teléfono:** instala la APK desde [Descargas](../../descargas/). El teléfono tiene que
  estar en la misma red Wi-Fi que el servidor.

## Conectar con el servidor

La pantalla **Conectar con el servidor** ofrece tres formas. Las tres sirven en el navegador y en el
teléfono.

### Escanear el código QR

1. En el equipo del servidor, abre **Panel del servidor IntegrAlo** desde el menú Inicio. El código
   está en la tarjeta **Vincular un teléfono**. También aparece en la consola si el servidor se
   arranca a mano.
2. En la app, pulsa **Escanear código QR** y permite el uso de la cámara.
3. Apunta al código. La app comprueba la identidad del servidor y conecta.

En el navegador, la cámara solo se puede usar si la app se abrió desde el mismo equipo
(`localhost`) o por HTTPS. Desde otra dirección de la red, usa una de las otras dos formas.

### Buscar en la red

Pulsa **Buscar en la red**. La app pregunta a las direcciones de su red local, por ejemplo de
192.168.1.1 a 192.168.1.254, y en pocos segundos muestra los servidores IntegrAlo que responden.
Toca el tuyo para conectar.

En el navegador se busca en la red de la dirección desde la que se abrió la página. Abierta como
`localhost`, solo se pregunta al propio equipo.

### Escribir la dirección

Escribe la dirección del servidor, por ejemplo `192.168.1.101` o `192.168.1.101:4100`, y pulsa
**Conectar**. Si no se indica el puerto, se usa el 4100. En el navegador, el campo ya viene con la
dirección desde la que se abrió la página.

Si no conecta, la app dice por qué: que no hay respuesta en esa dirección (comprueba que el equipo
esté encendido, en la misma red y con el puerto 4100 abierto en el firewall) o que responde algo
que no es un servidor IntegrAlo.

## Primer uso e inicio de sesión

La primera vez que alguien se conecta a un servidor recién instalado, la app pide crear la
**cuenta de ingeniería** que lo administrará. El usuario debe tener de 3 a 32 caracteres. Las demás
cuentas se crean después en **Usuarios**. A partir de ahí, la app pide usuario y contraseña. Tras
varios intentos fallidos seguidos, hay que esperar un minuto.

## El vínculo con el servidor

Al conectar, la app queda **vinculada** con ese servidor: guarda su clave pública y, en cada
conexión, el servidor debe demostrar con una firma que es el mismo. Si otro equipo de la red se
hiciera pasar por él, la app no le enviaría la sesión.

En el teléfono, si el router da al servidor otra dirección, la app lo vuelve a encontrar en la red
local y sigue conectada sin pedir otra vez la contraseña. En el navegador basta con abrir la página
en la dirección nueva.

Para cambiar a otro servidor a propósito, pulsa **Olvidar** en la pantalla de conexión y vincula el
nuevo.
