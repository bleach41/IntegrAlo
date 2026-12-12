---
title: Panel y alarmas
description: Cómo leer el panel, enviar órdenes y atender las alarmas.
sidebar:
  order: 1
---

La app tiene cinco secciones: **Inicio**, **Alarmas**, **Auditoría**, **Usuarios** y **Ajustes**.
Lo que cada persona ve y puede hacer depende de su perfil (ver [Perfiles](#perfiles) al final).
Los datos llegan en tiempo real. Si se pierde la conexión con el servidor, la app lo indica y se
reconecta sola.

## Inicio: los nodos

Cada nodo aprobado tiene una tarjeta con:

- su nombre, el icono del módulo y si está **En línea** o **Fuera de línea**;
- la variable principal en grande (en temperatura, la temperatura de la habitación) y debajo las
  secundarias (la consigna y el modo);
- el número de alarmas abiertas, si hay alguna;
- la hora de la última lectura.

Arriba aparecen los **Pendientes de aprobación**: nodos que se anunciaron en la red pero que
todavía no se supervisan. Apruébalos solo si los reconoces; al aprobar puedes darles un nombre, por
ejemplo «Habitación 1». Mientras un nodo está pendiente, el nodo ya publica sus lecturas, pero el
servidor no las guarda ni le envía órdenes.

## La página de un nodo

Toca una tarjeta para abrir el nodo. La página reúne, de arriba abajo:

### Estado actual

Un **sinóptico** del proceso, al estilo ISA-101: colores neutros en funcionamiento normal y color
solo para lo que requiere atención. En temperatura muestra la habitación, el climatizador y la
lectura con las marcas de consigna (**SP**) y de los umbrales de alarma alta y baja (**HI** y
**LO**). En **Ajustes → Preferencias → Vista de los procesos** se elige entre el sinóptico plano y
una vista isométrica. Debajo están las demás variables. Las simuladas, como la temperatura
exterior, aparecen aparte y con «(simulada)» en el nombre.

### Alarmas abiertas

Las alarmas de ese nodo que aún requieren atención. Se explican más abajo.

### Tendencia

Gráfica de las variables en la ventana elegida: **1 h**, **6 h**, **24 h** o **7 días**. La
consigna se dibuja como línea discontinua, y la salida del climatizador como una franja bajo la
gráfica. En las ventanas largas, cada punto es el promedio de varias lecturas, y la gráfica lo
indica. Pasa el ratón o desliza el dedo sobre ella para ver los valores exactos. **CSV** descarga
todas las lecturas de la ventana, sin promediar y de la más antigua a la más reciente, para
analizarlas en una hoja de cálculo o en MATLAB. Una semana con una lectura cada 2 s son unas
300 000 filas.

### Control

Las órdenes de uso diario. En temperatura:

- **Consigna:** se arrastra el arco o se usan los botones − / + (de 16 a 30 °C, en pasos de 0,5).
- **Modo:** Apagado, Manual o Automático.
- **Salida manual:** de 0 a 100 %. Solo está disponible en modo Manual.

Al pulsar **Enviar**, la app muestra «Enviando al nodo…» y después el resultado:

- **Confirmada por el nodo en 180 ms:** el nodo aplicó la orden. El valor nuevo ya se ve en el
  panel.
- **Rechazada por el nodo:** con el motivo, por ejemplo «valor fuera del rango permitido».
- **Sin confirmar:** el nodo no respondió en 5 s. La orden puede no haberse aplicado; comprueba el
  valor en el panel antes de repetirla.

Con el nodo fuera de línea, las órdenes se desactivan.

### Ingeniería

Órdenes de configuración, plegadas para no cambiarlas por accidente. Cada una envía solo los
valores que se modifican. En temperatura: **Parámetros de control** (algoritmo todo/nada o PI,
histéresis, tiempos mínimos de encendido y apagado, Kp y Ki) y **Simulación (banco de pruebas)**
(perturbación exterior).

### Configuración de alarmas y gestión del nodo

Solo para ingeniería. La configuración de alarmas se explica más abajo. La gestión del nodo
permite:

- renombrarlo;
- **Desconectar de la plataforma:** deja de supervisarlo al instante y pasa a pendiente; se puede
  volver a aprobar.
- **Retirar de la lista:** para una placa sustituida o que ya no existe. Si vuelve a conectarse,
  aparece como pendiente.

En los dos casos se conservan su historial y la auditoría.

## Alarmas

Una alarma avisa de una condición anormal en un nodo. Hay dos clases:

- **De umbral**, declaradas por el módulo. En temperatura: **Temperatura alta** (28 °C) y
  **Temperatura baja** (18 °C).
- **Pérdida de comunicación**, común a todos los nodos. Se activa si el nodo se desconecta o si
  deja de enviar lecturas durante 30 s, y se normaliza sola cuando vuelven a llegar.

### Estados

Siguiendo la norma ISA-18.2, una alarma tiene tres momentos: se **activa** cuando aparece la
condición, alguien la **reconoce** y se **normaliza** cuando la condición desaparece.

| Estado | Qué significa | Qué hacer |
| --- | --- | --- |
| **Activa** | La condición existe y nadie la ha reconocido. | Reconocerla y atender la causa. |
| **Reconocida** | Alguien la vio, pero la condición sigue. | Atender la causa. |
| **Normalizada sin reconocer** | La condición ya pasó, pero nadie la vio. | Reconocerla. |
| **Cerrada** | Reconocida y normalizada. | Nada: sale de la lista y queda en la auditoría. |

**Reconocer** no corrige nada: deja constancia de que una persona vio la alarma. La tarjeta muestra
desde qué hora está activa, el valor que la disparó y quién la reconoció.

Si una alarma sin reconocer vuelve a activarse, no se añade otra a la lista: la misma tarjeta indica
«Se activó 3 veces · última a las 14:20». Así la lista nunca tiene más alarmas que puntos
vigilados.

La sección **Alarmas** reúne las alarmas abiertas de todos los nodos. La página de cada nodo
muestra solo las suyas.

### Configurar una alarma

En la página del nodo, **Configuración de alarmas** permite ajustar cada alarma de ese nodo:

- **Umbral:** el valor que la dispara.
- **Banda muerta:** cuánto debe volver el valor para normalizarla. Con umbral alto de 28 °C y banda
  de 0,5 °C, la alarma se activa por encima de 28 °C y se normaliza al bajar de 27,5 °C. Evita que
  se active y se normalice una y otra vez cuando el valor ronda el umbral.
- **Retardo:** segundos que debe durar la condición antes de activarse. Filtra picos breves. De
  serie son 60 s en temperatura.
- **Activa / Desactivada.**

Cada cambio queda en la auditoría, con quién lo hizo y los valores nuevos.

## Auditoría

Registro de quién hizo qué y cuándo: nodos detectados, aprobados o desconectados, órdenes con su
resultado y tiempo de respuesta, alarmas activadas, reconocidas y normalizadas, inicios de sesión y
cambios de usuarios. Se puede filtrar por categoría y recorrer día a día.

## Perfiles

| Puede… | Usuario | Ingeniería |
| --- | --- | --- |
| Ver nodos, lecturas, tendencias y alarmas | Sí | Sí |
| Cambiar la consigna y el modo | Sí | Sí |
| Reconocer alarmas | Sí | Sí |
| Salida manual y órdenes de ingeniería | No | Sí |
| Aprobar, renombrar, desconectar y retirar nodos | No | Sí |
| Configurar alarmas | No | Sí |
| Ver la auditoría y gestionar usuarios | No | Sí |

La primera cuenta, creada en el primer uso, es de ingeniería. Las demás se crean en **Usuarios**.
