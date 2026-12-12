---
title: Crear un módulo
description: Cómo se describe un módulo nuevo para IntegrAlo.
sidebar:
  order: 1
---

Un módulo es un tipo de proceso que la plataforma sabe supervisar: la temperatura de una habitación
climatizada, el nivel de un tanque… Cada uno se describe con un manifiesto, `manifest.json`,
dentro de su carpeta en `modules/`. El servidor no contiene código de ningún módulo: lo conoce solo
por su manifiesto. Por eso, añadir un módulo consiste en añadir una carpeta, sin cambiar el
servidor.

Del manifiesto salen:

- las tarjetas del inicio, las variables, las gráficas de tendencia y la exportación CSV;
- los formularios de las órdenes, con sus límites y controles;
- las alarmas que cada nodo nuevo recibe con sus valores iniciales;
- los permisos de las órdenes, de la forma `command:<módulo>:<orden>`.

Los manifiestos de `modules/temperature` y `modules/tank-level` sirven de ejemplo completo.

## Campos del manifiesto

| Campo | Obligatorio | Qué es |
| --- | --- | --- |
| `id` | Sí | Identificador: minúsculas, cifras y guiones, empezando por letra. Es el `module` que anuncia el nodo. |
| `version` | Sí | Versión del manifiesto, con la forma `x.y.z`. |
| `label` | No | Nombre en cada idioma, por ejemplo `{ "es": "Temperatura", "en": "Temperature" }`. |
| `icon` | No | Uno de `thermometer`, `droplet`, `gauge`, `zap`, `fan`, `lightbulb`, `activity`. |
| `variables` | Sí | Lo que el nodo mide o informa. Al menos una. |
| `summary` | No | Qué muestra la tarjeta del inicio: una variable grande (`primary`) y hasta tres debajo (`secondary`). |
| `commands` | Sí | Las órdenes que acepta el nodo. Al menos una. |
| `parameters` | Sí | Configuración del nodo, con sus valores por defecto y límites. Puede estar vacía: `{}`. |
| `alarms` | Sí | Alarmas de umbral sobre variables numéricas. Puede estar vacía: `[]`. |
| `views` | Sí | Vistas que ofrece el módulo: `summary`, `trend`, `engineering`. Hoy es informativo: la app construye las tres a partir del resto del manifiesto. |

Las claves de variables, campos y alarmas se escriben en *camelCase* (`outdoorTemperature`) y los
tipos de orden con guiones bajos (`set_setpoint`).

### Variables

Cada variable tiene `key`, `type` y, opcionalmente, `label`. Si `simulated` es `true`, la app la
muestra aparte, separada de las variables medidas.

- **`number`:** `unit`, `decimals` (decimales que se muestran) y `displayRange` (escala de
  indicadores y barras; no es un límite de validación). `trend` dice cómo se dibuja en la
  gráfica: `line` (por defecto), `reference` (línea discontinua, como una consigna), `band` (franja
  bajo la gráfica cuya intensidad sigue el valor, como la salida de un actuador) o `hidden`.
- **`enum`:** `values` (los valores posibles; el primero es el de reposo) y `valueLabels` (su
  nombre en cada idioma). Con `"trend": "band"` se dibuja una franja mientras no está en reposo.
- **`boolean`:** con `"trend": "band"` se dibuja una franja mientras es verdadero.

### Órdenes

Cada orden tiene `type`, `label` y `fields`, los valores que lleva. Un campo es:

- **`number`:** `unit`, `min`, `max`, `step` (paso de los botones − / +) y `control`: `stepper`
  (solo botones, por defecto), `arc` (arco arrastrable, como una consigna) o `slider` (barra, como
  una salida). Los dos últimos necesitan `min` y `max`.
- **`enum`:** `values` y `valueLabels`. La app muestra un selector con un botón por valor.

Dos opciones más:

- `"partial": true` permite enviar solo los campos que cambian. La app pone estas órdenes en la
  sección **Ingeniería**, plegadas; las demás van en **Control**.
- `enabledWhen` deshabilita la orden salvo cuando una variable tiene ciertos valores, por ejemplo
  la salida manual solo en modo manual. El nodo sigue siendo quien decide y puede rechazarla.

### Alarmas

Cada alarma tiene `key`, `label`, `variable` (numérica), `type` (`high` o `low`) y los valores
iniciales de su umbral (`defaultThreshold`), banda muerta (`defaultDeadband`) y retardo en
segundos (`defaultDelayS`). Cada nodo aprobado recibe una copia que ingeniería puede ajustar
después. Una alarma sin `defaultThreshold` empieza desactivada. Ver
[Panel y alarmas](../../guias/panel-y-alarmas/).

### Parámetros

Configuración propia del nodo, cada una de tipo `number` (`unit`, `min`, `max`, `default`) o
`enum` (`values`, `default`). El servidor no los usa. El módulo de temperatura toma de aquí los
límites de sus órdenes (`modules/temperature/src`), para declararlos en un solo sitio.

## Ejemplo paso a paso: un módulo de iluminación

Un nodo que mide la luz de una sala en lux y enciende o apaga una lámpara.

### 1. El manifiesto

Crea `modules/lighting/manifest.json`:

```json
{
  "id": "lighting",
  "version": "0.1.0",
  "label": { "es": "Iluminación", "en": "Lighting" },
  "icon": "lightbulb",
  "summary": { "primary": "brightness", "secondary": ["lamp"] },
  "variables": [
    {
      "key": "brightness",
      "type": "number",
      "unit": "lx",
      "decimals": 0,
      "displayRange": { "min": 0, "max": 1000 },
      "label": { "es": "Iluminancia", "en": "Illuminance" }
    },
    {
      "key": "lamp",
      "type": "enum",
      "values": ["off", "on"],
      "trend": "band",
      "label": { "es": "Lámpara", "en": "Lamp" },
      "valueLabels": { "off": { "es": "Apagada", "en": "Off" }, "on": { "es": "Encendida", "en": "On" } }
    }
  ],
  "commands": [
    {
      "type": "set_lamp",
      "label": { "es": "Lámpara", "en": "Lamp" },
      "fields": {
        "lamp": {
          "type": "enum",
          "values": ["off", "on"],
          "valueLabels": { "off": { "es": "Apagar", "en": "Off" }, "on": { "es": "Encender", "en": "On" } }
        }
      }
    }
  ],
  "parameters": {
    "samplePeriodMs": { "type": "number", "unit": "ms", "min": 500, "max": 60000, "default": 2000 }
  },
  "alarms": [
    {
      "key": "lowLight",
      "label": { "es": "Poca luz", "en": "Low light" },
      "variable": "brightness",
      "type": "low",
      "defaultThreshold": 100,
      "defaultDeadband": 20,
      "defaultDelayS": 30
    }
  ],
  "views": ["summary", "trend", "engineering"]
}
```

### 2. Comprobarlo

```bash
pnpm check:manifests
```

Además de la forma de cada campo, comprueba que no haya variables ni órdenes repetidas, que
`summary`, `enabledWhen` y las alarmas se refieran a variables que existen, que las alarmas usen
variables numéricas y que los arcos y barras tengan `min` y `max`:

```text
✓ lighting: lighting@0.1.0
✓ tank-level: tank-level@0.1.0
✓ temperature: temperature@0.1.0
```

### 3. Darlo a conocer al servidor

El servidor lee los manifiestos al arrancar. En desarrollo basta con reiniciarlo. En un servidor
instalado, copia la carpeta en `C:\Program Files\IntegrAlo\modules\lighting` y reinicia el
servicio con **Detener servidor IntegrAlo** e **Iniciar servidor IntegrAlo**. El registro del
servidor muestra `module loaded: lighting@0.1.0`. Un manifiesto no válido no detiene el servidor:
se omite y el registro dice por qué.

### 4. El nodo

El nodo habla el [contrato MQTT](../../referencia/contrato-mqtt/) con este módulo:

- se anuncia con `"module": "lighting"`;
- envía `{ "brightness": 340, "lamp": "on" }` en `values` en cada lectura;
- ante una orden `set_lamp`, aplica el valor y confirma con su estado, o la rechaza con un motivo.

El firmware del ESP32 separa lo común (conexión, anuncio, confirmaciones, órdenes repetidas) de lo
propio del módulo, que está en `firmware/src/core/temperature_node.h`. Un módulo nuevo implementa
su propia versión de esa parte.

### 5. Aprobarlo y usarlo

Al conectarse, el nodo aparece en **Pendientes de aprobación**. Una vez aprobado, la app ya muestra
su tarjeta con la iluminancia en grande, las gráficas con la franja de la lámpara, el botón
**Encender / Apagar** y la alarma de poca luz.

Ingeniería puede usar todas las órdenes. Para que el perfil **Usuario** encienda la lámpara, hay
que darle el permiso `command:lighting:set_lamp`. De serie, ese perfil puede cambiar la consigna y
el modo de cualquier módulo (`command:*:set_setpoint` y `command:*:set_mode`).

### 6. Vistas propias (opcional)

Todo lo anterior funciona solo con el manifiesto. Para un sinóptico o un resumen dibujados a medida,
como los de temperatura y tanque, se añade el componente en `apps/client/src/modules/` y se
registra en `apps/client/src/modules/registry.ts`. Esto sí exige publicar una versión nueva de la
app.
