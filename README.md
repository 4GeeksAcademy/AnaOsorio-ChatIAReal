# RACASTORE - Chat con IA

Aplicación de chat construida con Next.js que permite conversar con el modelo Qwen 3.8 a través de la API de Groq. El historial y las métricas de la conversación se conservan en el navegador.

## Funcionalidades

- Conversación con mensajes del usuario y respuestas de la IA diferenciados.
- Envío del historial completo en cada petición para mantener el contexto.
- Indicador de carga y mensajes claros cuando ocurre un error.
- Métricas acumuladas de tokens de entrada, salida y consumo total, además del modelo y el tiempo de la última respuesta.
- Persistencia del historial y las métricas con `localStorage`, y opción para borrar la conversación.
- Interfaz adaptable a escritorio y dispositivos móviles.

## Tecnologías

- Next.js 16 y React 19.
- TypeScript, Tailwind CSS y CSS.
- API de Groq mediante `fetch`, sin SDK de Groq.
- Lucide React para los iconos.

## Requisitos

- Node.js 20.9 o superior y npm.
- Una clave de API de [Groq](https://console.groq.com/keys).

## Instalación y ejecución

1. Entra en la carpeta de la aplicación e instala las dependencias:

	```bash
	cd groq_chatbot
	npm install
	```

2. Crea el archivo `groq_chatbot/.env.local` y configura tu clave:

	```env
	GROQ_API_KEY=tu_clave_de_groq
	```

3. Inicia el servidor de desarrollo:

	```bash
	npm run dev
	```

4. Abre [http://localhost:3000](http://localhost:3000). Si modificas la clave, reinicia el servidor.

## Uso

Escribe un mensaje y pulsa el botón de envío o la tecla Enter. Para añadir un salto de línea, usa Mayús + Enter. El panel de uso muestra los tokens acumulados a partir de las respuestas de Groq; el tiempo corresponde a la última respuesta cuando la API lo proporciona.

La conversación y sus métricas se recuperan al recargar la página en el mismo navegador. El botón **Borrar conversación** elimina el historial y reinicia las métricas.

## Funcionamiento y privacidad

El navegador envía los mensajes a la ruta `/api/chat` de Next.js. Esta ruta llama a Groq con `fetch`, utilizando el modelo `qwen/qwen3.8-27b` y las cabeceras `Authorization: Bearer` y `Content-Type: application/json`. La clave se lee desde el servidor y no se envía al navegador.

No publiques ni compartas tu clave o el archivo `.env.local`. Los mensajes se guardan en el almacenamiento local del navegador y se envían a Groq para generar las respuestas; evita incluir información sensible. Para un despliegue público, protege la ruta API frente al uso no autorizado y configura `GROQ_API_KEY` en el entorno de despliegue.

## Comandos disponibles

Ejecuta estos comandos desde `groq_chatbot`:

```bash
npm run dev    # Servidor de desarrollo
npm run lint   # Comprobación de ESLint
npm run check:groq # Prueba de conexión con la clave y el modelo configurado
npm run build  # Compilación de producción
npm run start  # Servidor de producción, después de compilar
```

La prueba usa la clave de `groq_chatbot/.env`. Para comprobar otro modelo disponible sin modificar el chat, ejecuta `GROQ_TEST_MODEL=nombre-del-modelo npm run check:groq`.

## Estructura principal

```text
groq_chatbot/
  app/
	 api/chat/route.ts  # Conexión con Groq
	 page.tsx           # Interfaz y estado del chat
	 globals.css        # Estilos
	 layout.tsx         # Estructura y metadatos
  package.json         # Dependencias y comandos
```