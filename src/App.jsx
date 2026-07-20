import React, { useState, useMemo } from "react";

// ============================================================
// SISTEMA DE DISEÑO — 50 Conceptos de Diseño de Sistemas
// Arquitectura: Ruta → Prueba → Comprime → Repite
// Cada concepto incluye: definición, idea clave, ejemplo real y caso de uso
// ============================================================

const COLORES = {
  I: "#38BDF8", II: "#34D399", III: "#F59E0B", IV: "#F87171", V: "#A78BFA", VI: "#22D3EE",
};

const MODULOS = [
  {
    id: "mod1", romano: "I", nombre: "Principios de arquitectura", color: COLORES.I,
    intro: "Las decisiones fundamentales: cómo crece un sistema, qué garantías ofrece y cómo se organiza el código.",
    conceptos: [
      { n: 1, t: "Escalado vertical vs. horizontal",
        d: "Vertical: mejorar una sola máquina (más CPU, RAM, disco). Horizontal: agregar más máquinas y repartir el trabajo entre ellas.",
        k: "Vertical es simple pero topa con límites físicos y de costo. Horizontal escala casi sin límite, pero exige balanceo de carga, servicios sin estado y almacenamiento compartido.",
        e: "Stack Overflow sirvió a millones de usuarios durante años con ~9 servidores web potentes (escalado vertical agresivo). Google, en cambio, construyó su buscador sobre miles de máquinas commodity baratas (horizontal).",
        u: "Un e-commerce guatemalteco antes del Black Friday: subir el plan del servidor (vertical) resuelve hoy; migrar a varios nodos detrás de un balanceador (horizontal) resuelve los próximos 5 años." },
      { n: 2, t: "Teorema CAP",
        d: "Ante una partición de red, un sistema distribuido debe elegir entre Consistencia (todos ven los mismos datos) y Disponibilidad (el sistema siempre responde).",
        k: "No es 'elige 2 de 3': la tolerancia a particiones es obligatoria en redes reales. La elección real es C o A cuando la red falla.",
        e: "Apache Cassandra elige AP (siempre responde, datos pueden estar desactualizados). ZooKeeper y los sistemas bancarios con replicación síncrona eligen CP (prefieren no responder antes que responder mal).",
        u: "Carrito de compras: AP (que nunca falle agregar un producto). Saldo de cuenta bancaria: CP (mejor un error que mostrar un saldo incorrecto)." },
      { n: 3, t: "Teorema PACELC",
        d: "Extiende CAP: si hay Partición, elige entre A y C; si no la hay (Else), elige entre Latencia y Consistencia.",
        k: "Incluso con la red sana pagas algo: lecturas consistentes son más lentas; lecturas rápidas pueden estar desactualizadas.",
        e: "DynamoDB te deja elegir por consulta: lectura eventual (rápida y barata) o fuertemente consistente (más lenta y cara). Google Spanner paga latencia extra en cada escritura para mantener consistencia global entre continentes.",
        u: "Replicación multi-región para un ERP: sincronizar Guatemala y México con consistencia fuerte implica aceptar +50-100 ms por transacción." },
      { n: 4, t: "ACID vs. BASE",
        d: "ACID: transacciones estrictas (Atomicidad, Consistencia, Aislamiento, Durabilidad). BASE: Básicamente disponible, Estado suave, Consistencia eventual.",
        k: "ACID donde un error cuesta dinero; BASE donde importa más responder rápido y a escala. Muchos sistemas combinan ambos.",
        e: "Una transferencia bancaria en Oracle Database es ACID: o se debita y acredita todo, o nada. El contador de 'me gusta' de Instagram es BASE: puede tardar segundos en cuadrar y a nadie le afecta.",
        u: "En una pasarela de pagos: el cobro es ACID; el correo de confirmación y las métricas del dashboard son BASE." },
      { n: 5, t: "Rendimiento (throughput) vs. latencia",
        d: "Throughput: cuántas solicitudes por segundo procesa el sistema. Latencia: cuánto tarda UNA solicitud de principio a fin.",
        k: "Paralelizar sube el throughput pero puede subir la latencia si se forman colas. Un buen diseño balancea ambos.",
        e: "Kafka está optimizado para throughput masivo (millones de mensajes/seg) tolerando milisegundos de latencia. Los sistemas de trading de alta frecuencia sacrifican throughput por latencias de microsegundos.",
        u: "Carga nocturna de un data warehouse: importa el throughput. API de autocompletado en un buscador: importa la latencia (<100 ms)." },
      { n: 6, t: "Ley de Amdahl",
        d: "La aceleración por paralelización está limitada por la fracción del trabajo que es inevitablemente secuencial.",
        k: "Si el 20% del sistema es serial, ni con infinitas máquinas superas 5x de mejora. Busca el cuello de botella antes de agregar servidores.",
        e: "Un caso clásico: agregar 10 servidores de aplicación no mejora nada si todas las solicitudes terminan en la misma base de datos primaria saturada. El primario es la 'parte serial'.",
        u: "Antes de proponer más hardware a un cliente, medir: si el cuello es un lock en una tabla o un job secuencial, escalar servidores es gastar sin mejorar." },
      { n: 7, t: "Consistencia fuerte vs. eventual",
        d: "Fuerte: todos ven el dato nuevo inmediatamente después de escribir. Eventual: las actualizaciones se propagan con el tiempo y los nodos pueden discrepar brevemente.",
        k: "Fuerte es más fácil de razonar pero más lenta y menos disponible. Eventual escala mejor cuando la frescura perfecta no es crítica.",
        e: "El DNS mundial es eventualmente consistente: un cambio de dominio tarda horas en propagarse. El inventario de Amazon usa consistencia fuerte en el checkout para no vender dos veces la última unidad.",
        u: "Contador de vistas de un video: eventual. Asignación de asientos en un vuelo: fuerte." },
      { n: 8, t: "Arquitectura con estado vs. sin estado",
        d: "Con estado (stateful): el servidor recuerda contexto entre solicitudes. Sin estado (stateless): cada solicitud es nueva; el estado vive en almacenes externos.",
        k: "Stateless escala horizontal sin fricción: cualquier instancia atiende cualquier solicitud. Empuja el estado a bases de datos y cachés.",
        e: "Las APIs REST modernas son stateless usando tokens JWT: el token viaja con cada solicitud. Las sesiones se guardan en Redis, no en el servidor web, para que Kubernetes pueda matar y crear pods libremente.",
        u: "Autoscaling en la nube: si el servicio es stateless, la plataforma agrega o quita instancias según la carga sin perder sesiones de usuario." },
      { n: 9, t: "Microservicios vs. monolitos",
        d: "Monolito: una sola aplicación desplegable con todas las funciones. Microservicios: funciones divididas en servicios independientes que se comunican por red.",
        k: "Microservicios dan autonomía de equipos y escalado selectivo, a costa de complejidad en comunicación, depuración y consistencia. Empieza monolito; divide cuando el dolor sea real.",
        e: "Netflix migró de un monolito a 1,000+ microservicios para escalar equipos y streaming global. Shopify, en cambio, procesa miles de millones de dólares con un 'monolito modular' de Ruby bien organizado.",
        u: "Una startup de 5 desarrolladores: monolito. Una empresa con 15 equipos que se pisan en cada deploy: candidata a extraer microservicios." },
      { n: 10, t: "Arquitectura serverless",
        d: "Ejecutas funciones en la nube sin administrar servidores. Pagas solo cuando corre tu código; la plataforma escala por ti.",
        k: "Ideal para cargas por eventos y tráfico irregular. Contras: arranques en frío, límites de duración y costo alto en volúmenes constantes muy grandes.",
        e: "AWS Lambda: al subir una foto a S3, se dispara una función que genera miniaturas y termina. Miles de fotos simultáneas = miles de funciones en paralelo, cero servidores que administrar.",
        u: "Webhooks de Guatecompras o de una pasarela de pago: llegan pocos por hora, pero deben procesarse al instante. Serverless cuesta centavos frente a un servidor 24/7." },
    ],
  },
  {
    id: "mod2", romano: "II", nombre: "Redes y comunicación", color: COLORES.II,
    intro: "Cómo viajan las solicitudes: balanceo, proxies, protocolos y comunicación en tiempo real.",
    conceptos: [
      { n: 11, t: "Balanceo de carga",
        d: "Distribuye el tráfico entrante entre varios servidores para que ninguno se sobrecargue. Mejora confiabilidad y rendimiento.",
        k: "Con health checks, deja de enviar tráfico a servidores enfermos. Es el primer bloque al escalar horizontalmente.",
        e: "AWS Elastic Load Balancer y NGINX son los estándares. Cualquier sitio grande (Amazon, Mercado Libre) tiene capas de balanceadores antes de tocar un servidor de aplicación.",
        u: "Portal de un banco: 3 servidores detrás de un balanceador permiten dar mantenimiento a uno sin cortar el servicio (rolling deploys)." },
      { n: 12, t: "Algoritmos de balanceo",
        d: "Round Robin (turnos en orden), Least Connections (al servidor con menos conexiones activas), IP Hash (el mismo cliente va al mismo servidor).",
        k: "El algoritmo afecta equidad, uso de recursos y experiencia. Least Connections ayuda cuando las solicitudes varían en duración; IP Hash da 'sesiones pegajosas' simples.",
        e: "NGINX usa Round Robin por defecto; least_conn se activa para APIs con solicitudes de duración variable; ip_hash mantiene a un usuario en el mismo backend cuando la sesión vive en memoria local.",
        u: "Servidores de juego o aplicaciones legacy con sesión local: IP Hash. Granja de APIs stateless: Least Connections." },
      { n: 13, t: "Proxy inverso vs. proxy directo",
        d: "Inverso: se coloca frente a los SERVIDORES y los representa (oculta topología, hace TLS, caché, compresión). Directo: frente a los CLIENTES y los representa hacia afuera (filtrado, control).",
        k: "Inverso = recepción de la empresa que oculta las salas internas. Directo = puerta obligatoria por la que tu laptop sale a Internet.",
        e: "NGINX, HAProxy y Cloudflare actúan como proxy inverso de casi todo Internet moderno. Squid es el proxy directo corporativo clásico que filtra la navegación de los empleados.",
        u: "Terminación TLS centralizada: el proxy inverso descifra HTTPS una vez y habla HTTP simple con los backends internos." },
      { n: 14, t: "API Gateway",
        d: "Proxy inverso especializado: punto de entrada único para todas las llamadas API. Enruta, limita velocidad, autentica y registra.",
        k: "Reduce complejidad del cliente (un solo endpoint), pero si le pones demasiada lógica se vuelve cuello de botella o mini-monolito. Mantenerlo enfocado y delgado.",
        e: "Amazon API Gateway y Kong son productos dedicados. Netflix construyó Zuul para enrutar el tráfico de millones de dispositivos hacia sus microservicios.",
        u: "Sistema de microservicios: la app móvil llama a api.empresa.com y el gateway decide si va a pedidos, pagos o inventario, validando el token una sola vez." },
      { n: 15, t: "CDN (Red de distribución de contenido)",
        d: "Red de servidores distribuidos geográficamente que cachean contenido estático (imágenes, video, scripts) cerca de los usuarios.",
        k: "Reduce latencia drásticamente y descarga tráfico de tus servidores de origen. Esencial para aplicaciones globales.",
        e: "Cloudflare, Akamai y CloudFront sirven la web moderna. Netflix construyó su propia CDN (Open Connect) instalando servidores dentro de los ISP para que el video salga a metros del usuario.",
        u: "Sitio con clientes en Centroamérica y Europa: sin CDN, un usuario en Madrid espera ~200 ms por cada imagen; con CDN, ~20 ms desde un nodo local." },
      { n: 16, t: "DNS (Sistema de nombres de dominio)",
        d: "Traduce nombres legibles (empresa.com) a direcciones IP. Tiene múltiples capas de caché y puede hacer balanceo simple devolviendo distintas IPs.",
        k: "Explica por qué los cambios de dominio tardan en propagarse y por qué muchas interrupciones nacen de un DNS mal configurado.",
        e: "AWS Route 53 enruta por latencia o geografía. La caída global de Facebook en 2021 (~6 horas) fue en esencia un problema de BGP/DNS: los nombres dejaron de resolverse y todo desapareció de Internet.",
        u: "Failover entre datacenters: si el sitio primario cae, el DNS empieza a devolver la IP del sitio de contingencia (con TTL bajo)." },
      { n: 17, t: "TCP vs. UDP",
        d: "TCP: confiable, orientado a conexión, entrega ordenada y verificada. UDP: sin conexión, sin garantías, mucho más rápido y liviano.",
        k: "TCP = correo certificado; UDP = postal rápida. La precisión cuesta latencia.",
        e: "Toda la web (HTTP), correos y transferencias bancarias van sobre TCP. Zoom, los juegos en línea y las consultas DNS usan UDP: perder un frame de video es mejor que congelar la llamada esperándolo.",
        u: "Videollamada médica: UDP (fluidez sobre perfección). Envío de una factura electrónica a la SAT: TCP (cada byte importa)." },
      { n: 18, t: "HTTP/2 y HTTP/3 (QUIC)",
        d: "HTTP/2: multiplexación de varias solicitudes en una conexión TCP, compresión de encabezados. HTTP/3: corre sobre QUIC (basado en UDP), conexiones más rápidas y resistentes en redes malas.",
        k: "La idea central: menos apretones de manos y mejor uso de una sola conexión = menos latencia percibida.",
        e: "Google inventó ambos precursores (SPDY → HTTP/2, QUIC → HTTP/3). YouTube y la Búsqueda de Google sirven gran parte de su tráfico sobre QUIC, especialmente en móviles.",
        u: "App móvil en redes 4G inestables de Guatemala: HTTP/3 mantiene la sesión aunque el usuario cambie de antena o de WiFi a datos." },
      { n: 19, t: "gRPC vs. REST",
        d: "REST: HTTP + JSON, centrado en recursos (/users, /orders), legible y universal. gRPC: HTTP/2 + protobuf binario, más pequeño y rápido, con streaming bidireccional y contratos strictly.",
        k: "REST para clientes externos (legibilidad, compatibilidad); gRPC para servicio-a-servicio interno (rendimiento, contratos).",
        e: "Las APIs públicas de Stripe y GitHub son REST. Internamente, Google, Netflix y Uber conectan sus microservicios con gRPC porque serializar protobuf es varias veces más ligero que JSON.",
        u: "Plataforma de microservicios: el gateway expone REST al mundo, pero pedidos→inventario→facturación se hablan por gRPC." },
      { n: 20, t: "WebSockets y SSE",
        d: "WebSockets: conexión full-duplex, cliente y servidor se envían mensajes en cualquier momento. SSE: canal unidireccional servidor→cliente sobre HTTP simple.",
        k: "WebSockets para interacción bidireccional (chat, juegos, colaboración). SSE cuando solo el servidor empuja (notificaciones, marcadores en vivo): más simple y pasa firewalls sin drama.",
        e: "WhatsApp Web y Slack mantienen WebSockets abiertos para mensajería instantánea. Los tableros de precios y feeds de noticias suelen usar SSE.",
        u: "Dashboard de monitoreo de bases de datos: SSE basta (solo el servidor envía métricas). Editor colaborativo tipo Google Docs: WebSockets." },
      { n: 21, t: "Long polling (sondeo largo)",
        d: "El cliente envía una solicitud y el servidor la mantiene abierta hasta tener datos nuevos o expirar; el cliente reabre otra de inmediato. Simula tiempo real sobre HTTP simple.",
        k: "Menos eficiente que WebSockets pero más fácil y compatible con casi cualquier proxy o firewall corporativo.",
        e: "El chat original de Facebook y Gmail usaban long polling antes de que WebSockets fuera estándar. Sigue siendo el fallback de librerías como Socket.IO.",
        u: "App interna detrás de un firewall corporativo estricto que bloquea WebSockets: long polling entrega notificaciones 'casi en vivo' sin pelear con TI." },
      { n: 22, t: "Protocolo de chismes (gossip)",
        d: "Los nodos comparten información hablando periódicamente con pares aleatorios; la información se difunde como un rumor hasta que todos coinciden.",
        k: "Eventualmente consistente, sin autoridad central: perfecto para clústeres grandes donde los nodos entran y salen con frecuencia.",
        e: "Cassandra y Consul usan gossip para saber qué nodos están vivos y qué datos tiene cada uno. Amazon DynamoDB lo usó internamente desde su diseño original (paper de Dynamo, 2007).",
        u: "Clúster de 200 nodos de caché: en lugar de un coordinador central (punto único de falla), cada nodo 'chismea' su estado de salud a 3 vecinos aleatorios por segundo." },
    ],
  },
  {
    id: "mod3", romano: "III", nombre: "Bases de datos y almacenamiento", color: COLORES.III,
    intro: "Los internos que hacen que los datos escalen: particionado, replicación, índices y estructuras especializadas.",
    conceptos: [
      { n: 23, t: "Fragmentación (sharding)",
        d: "Divide los datos entre varias máquinas; cada una guarda un subconjunto. Estrategias: por rangos, por hash o por directorio.",
        k: "El reto es elegir una clave de fragmento que evite 'hot spots' (un fragmento con todo el tráfico). Re-fragmentar después es un desafío operativo mayor.",
        e: "Instagram fragmentó PostgreSQL por ID de usuario para soportar cientos de millones de cuentas. MongoDB y Oracle Sharding traen el particionado como función nativa.",
        u: "Sistema con 50M de clientes: fragmentar por hash del ID de cliente reparte la carga; fragmentar por país crearía un hot spot en el país más grande." },
      { n: 24, t: "Patrones de replicación",
        d: "Mantener copias de los datos en varios nodos. Primario-réplica: uno escribe, los demás sirven lecturas. Multi-primario: varios aceptan escrituras y concilian conflictos.",
        k: "Mejora lecturas y disponibilidad, pero complica la coherencia. Temas clave: retraso de replicación (replication lag) y conmutación por error (failover).",
        e: "Oracle Data Guard replica la base primaria a un standby para desastre y lecturas de reporte. MySQL primario-réplica sostiene la mayoría de la web; CockroachDB y Oracle GoldenGate permiten multi-primario.",
        u: "Cliente con reportería pesada que degrada el OLTP: apuntar los reportes a una réplica de lectura (Active Data Guard) y dejar el primario solo para transacciones." },
      { n: 25, t: "Hashing consistente",
        d: "Distribuye claves entre nodos sobre un anillo lógico, de modo que agregar o quitar un nodo solo mueve una fracción pequeña de las claves.",
        k: "Sin esto, cambiar el número de nodos invalidaría casi todas las asignaciones clave→nodo. Es la base de cachés y bases distribuidas.",
        e: "DynamoDB y Cassandra reparten sus particiones con hashing consistente. Facebook lo usa en su flota masiva de Memcached para no invalidar todo el caché al agregar servidores.",
        u: "Clúster de caché de 10 nodos: al agregar el nodo 11, solo ~9% de las claves se reubican; con hash módulo simple se movería ~91%." },
      { n: 26, t: "Índices: árboles B y árboles LSM",
        d: "Los índices organizan datos para búsqueda rápida. B-tree: árbol balanceado y ordenado, eficiente para rangos (bases relacionales). LSM-tree: escribe en memoria y descarga por lotes al disco (escritura rapidísima, lectura más compleja).",
        k: "B-tree favorece lecturas y rangos; LSM favorece escritura intensiva. Cada índice extra se actualiza en cada escritura: demasiados índices castigan los INSERT.",
        e: "Oracle, PostgreSQL y MySQL usan B-trees como índice estándar. Cassandra, RocksDB y LevelDB usan LSM para ingerir millones de escrituras por segundo.",
        u: "Tabla de transacciones con 12 índices donde los INSERT se arrastran: auditar cuáles índices realmente usan las consultas y eliminar el resto." },
      { n: 27, t: "Registro de escritura anticipada (WAL)",
        d: "Registra cada cambio en un log ANTES de aplicarlo a la base. Tras un crash, se reproduce el log para restaurar un estado consistente.",
        k: "Garantiza durabilidad y atomicidad; además habilita replicación a partir del flujo del log. Sin WAL, un fallo deja datos corruptos a medio escribir.",
        e: "Los redo logs de Oracle son exactamente esto: la base de la recuperación con RMAN y de la replicación con Data Guard. PostgreSQL lo llama literalmente WAL.",
        u: "Corte de energía en medio de un lote de facturación: al reiniciar, la base reproduce el redo log y las transacciones confirmadas sobreviven; las incompletas se revierten." },
      { n: 28, t: "Normalización vs. desnormalización",
        d: "Normalizar: organizar en tablas sin redundancia (1FN, 2FN, 3FN) para evitar anomalías. Desnormalizar: duplicar datos a propósito para acelerar lecturas y evitar JOINs.",
        k: "La habilidad real es saber DÓNDE desnormalizar sin romper la consistencia. Escritura íntegra vs. lectura veloz.",
        e: "Un ERP se normaliza para integridad. Twitter/X desnormaliza: guarda el nombre de usuario junto a cada tweet en la línea de tiempo en lugar de hacer JOIN con la tabla de usuarios miles de millones de veces al día.",
        u: "Data warehouse con esquema estrella: dimensiones desnormalizadas a propósito para que los reportes vuelen, alimentado desde el OLTP normalizado." },
      { n: 29, t: "Persistencia políglota",
        d: "Usar varios tipos de base de datos en el mismo sistema, cada una para lo que hace mejor: relacional para transacciones, documentos para registros, clave-valor para caché, grafos para relaciones.",
        k: "La herramienta correcta para cada trabajo, a cambio de mayor complejidad operativa y más conocimiento requerido del equipo.",
        e: "Netflix combina Cassandra (viewing history), MySQL (facturación), Elasticsearch (búsqueda) y EVCache (caché). Ninguna sola base cubre los cuatro casos bien.",
        u: "E-commerce: Oracle/PostgreSQL para pedidos y pagos, Redis para carritos y sesiones, Elasticsearch para el buscador del catálogo." },
      { n: 30, t: "Filtros Bloom",
        d: "Estructura probabilística ultracompacta que responde '¿podría estar este elemento en el conjunto?': puede dar falsos positivos, jamás falsos negativos.",
        k: "Un guardián rápido que dice 'definitivamente no' o 'tal vez'. Evita búsquedas caras en disco o consultas innecesarias.",
        e: "Cassandra y HBase consultan un filtro Bloom antes de tocar el disco: si dice 'no está', se ahorran la lectura completa. Chrome usó filtros Bloom para verificar URLs maliciosas sin descargar la lista entera.",
        u: "Validar '¿este correo ya está registrado?' en un sistema con 100M de usuarios: el filtro descarta el 99% de los casos sin tocar la base." },
      { n: 31, t: "Bases de datos vectoriales",
        d: "Almacenan y consultan vectores (representaciones numéricas de texto, imágenes o audio generadas por modelos de IA) usando búsqueda por similitud: coseno, distancia euclidiana, vecino más cercano.",
        k: "En lugar de igualdad exacta, responden 'encuéntrame lo más PARECIDO a esto'. Son la base de la búsqueda semántica y los sistemas RAG.",
        e: "Pinecone y pgvector dominan el ecosistema; Oracle Database 23ai incorporó AI Vector Search nativo, combinando vectores con datos relacionales en la misma base.",
        u: "Asistente interno que responde sobre contratos: cada documento se convierte en vectores; la pregunta del usuario busca los fragmentos más similares y un LLM redacta la respuesta (RAG)." },
    ],
  },
  {
    id: "mod4", romano: "IV", nombre: "Confiabilidad y tolerancia a fallos", color: COLORES.IV,
    intro: "Las fallas son normales en sistemas distribuidos. Estos patrones evitan que una falla pequeña se vuelva catástrofe.",
    conceptos: [
      { n: 32, t: "Limitación de velocidad (rate limiting)",
        d: "Controla cuántas solicitudes puede hacer un usuario, IP o API key en una ventana de tiempo. Estrategias: ventana fija, ventana deslizante, token bucket.",
        k: "Frenos de seguridad contra abusos, picos accidentales y bucles descontrolados. Suele aplicarse en el API gateway o el balanceador.",
        e: "GitHub limita a 5,000 solicitudes/hora por token. Stripe usa token bucket: permite ráfagas cortas pero sostiene un promedio, devolviendo HTTP 429 al excederse.",
        u: "API pública de consulta de precios: sin límite, un cliente con un bucle infinito puede tumbar el servicio para todos los demás." },
      { n: 33, t: "Patrón disyuntor (circuit breaker)",
        d: "Monitorea llamadas a un servicio remoto y 'se abre' tras demasiadas fallas: rechaza de inmediato en lugar de insistir. Tras un período, prueba con pocas llamadas y se cierra si hay éxito.",
        k: "Evita fallas en cascada donde un servicio lento arrastra a todo el sistema. Debe calibrarse: ni demasiado sensible ni demasiado tardío.",
        e: "Netflix creó Hystrix para esto (hoy Resilience4j es el estándar en Java): si el servicio de recomendaciones falla, el disyuntor se abre y la página muestra un listado genérico en vez de colgarse.",
        u: "Facturación electrónica: si el servicio del certificador no responde, el disyuntor corta los intentos 30 segundos y el sistema encola las facturas en vez de congelar las cajas." },
      { n: 34, t: "Patrón mamparo (bulkhead)",
        d: "Aísla partes del sistema (pools de conexiones, hilos o clústeres separados por función) para que la falla de un área no hunda el resto.",
        k: "Como los compartimentos estancos de un barco: si uno se inunda, los demás siguen a flote. Piensa en aislamiento de fallas y radio de explosión.",
        e: "Un patrón común: pools de conexiones a BD separados para 'checkout' y 'reportes'. Si los reportes agotan su pool, el checkout sigue vendiendo. AWS aísla sus regiones y zonas con la misma filosofía.",
        u: "API que atiende tanto a la app móvil como a un batch nocturno: darles pools separados evita que el batch consuma todas las conexiones a las 2 a.m. de un cierre fiscal." },
      { n: 35, t: "Reintentos y retroceso exponencial",
        d: "Reintentar errores transitorios esperando cada vez más (1s, 2s, 4s...) y con 'jitter' (aleatoriedad) para no sincronizar a todos los clientes.",
        k: "Reintentos SIN retroceso empeoran las caídas: miles de clientes martillando a la vez un servicio que ya sufre ('manada atronadora').",
        e: "Todos los SDKs de AWS implementan retroceso exponencial con jitter por defecto. Es política oficial: sin jitter, los reintentos se sincronizan en oleadas que rematan al servicio.",
        u: "Job que sube archivos a un SFTP inestable: reintentar a 1s, 2s, 4s, 8s con jitter; tras 5 intentos, enviar a cola de errores y alertar." },
      { n: 36, t: "Idempotencia",
        d: "Una operación es idempotente si ejecutarla varias veces tiene el mismo efecto que una: 'poner estado=activo' lo es; 'sumar Q10 al saldo' no.",
        k: "Crítica cuando hay reintentos: la misma solicitud puede llegar dos veces. Menciónala siempre que hables de entrega 'al menos una vez'.",
        e: "Stripe exige una Idempotency-Key en cada cobro: si el cliente reintenta por timeout, Stripe detecta la clave repetida y NO cobra dos veces.",
        u: "Botón de pago con doble clic: el backend usa una clave de idempotencia por orden y descarta el segundo intento en lugar de duplicar el cargo." },
      { n: 37, t: "Latido (heartbeat)",
        d: "Señal periódica que un nodo envía para indicar que está vivo. Si el monitor deja de recibirla, marca el nodo como caído y dispara failover o escalamiento.",
        k: "Simple pero poderoso: es el 'pulso' del sistema. Calibrar el timeout: muy corto genera falsos positivos, muy largo retrasa la recuperación.",
        e: "Kubernetes usa liveness probes: si un contenedor deja de responder, lo reinicia automáticamente. Oracle Clusterware y RAC usan heartbeats de red y disco para detectar nodos caídos.",
        u: "Clúster de 2 nodos de base de datos: el heartbeat detecta que el nodo A murió y promueve el nodo B en segundos, sin intervención humana." },
      { n: 38, t: "Elección de líder (Paxos, Raft)",
        d: "Proceso para elegir UN nodo coordinador entre muchos, con garantía de que todos acuerden quién es. Si el líder cae, se elige otro automáticamente.",
        k: "No necesitas memorizar la matemática: basta saber que el consenso impulsa los sistemas críticos (metadatos, registros distribuidos, configuración).",
        e: "etcd (el cerebro de Kubernetes) y Consul usan Raft. Kafka elige un 'controller' entre sus brokers. ZooKeeper implementa un protocolo tipo Paxos (ZAB).",
        u: "Tres instancias de un scheduler de jobs: la elección de líder garantiza que solo UNA dispare el batch nocturno, aunque las tres estén vivas." },
      { n: 39, t: "Transacciones distribuidas: patrón SAGA",
        d: "Modela una transacción entre varios servicios como secuencia de pasos locales, cada uno con una acción compensatoria para deshacer si algo falla después.",
        k: "Encaja natural con microservicios y consistencia eventual. El costo: lógica más compleja y fallos parciales que gestionar con elegancia.",
        e: "Reservar un viaje: vuelo + hotel + auto son tres servicios. Si el auto falla, la saga ejecuta compensaciones: cancela hotel y vuelo. Uber y los sistemas de booking operan así.",
        u: "Pedido en e-commerce: cobrar → reservar inventario → crear envío. Si el envío falla, se libera inventario y se reembolsa, cada paso publicando eventos." },
      { n: 40, t: "Compromiso de dos fases (2PC)",
        d: "Protocolo de transacción atómica multi-nodo: fase 1, el coordinador pregunta a todos si pueden confirmar; fase 2, si todos aceptan, ordena confirmar; si no, revertir.",
        k: "Garantías fuertes, pero bloquea si el coordinador cae y es caro a gran escala. Los sistemas modernos lo evitan en rutas de alto rendimiento y prefieren SAGA.",
        e: "Las transacciones XA de Oracle y los monitores de transacciones (Tuxedo) implementan 2PC entre bases y colas. Sigue vigente en banca core donde la atomicidad estricta no es negociable.",
        u: "Débito en la base de cuentas + registro en la base contable, ambos o ninguno: 2PC si el volumen lo permite; SAGA si necesitas escala." },
    ],
  },
  {
    id: "mod5", romano: "V", nombre: "Caché y mensajería", color: COLORES.V,
    intro: "Los mejores amigos del rendimiento y el desacoplamiento — con sus propios retos de coherencia y orden.",
    conceptos: [
      { n: 41, t: "Almacenamiento en caché",
        d: "Guarda datos de acceso frecuente en una capa rápida (normalmente memoria) para reducir latencia y carga del backend. Capas: proceso, clave-valor externo, CDN.",
        k: "Brutal para cargas de lectura intensa. La parte difícil: datos obsoletos e invalidación — 'uno de los dos problemas difíciles de la informática'.",
        e: "Facebook opera una de las flotas de Memcached más grandes del mundo: miles de millones de operaciones por segundo protegen a sus bases MySQL. Redis es el estándar actual para casi todos los demás.",
        u: "Catálogo de productos consultado 10,000 veces/min pero actualizado 2 veces/día: cachearlo baja la carga de la base en ~99%." },
      { n: 42, t: "Estrategias de caché",
        d: "Cache-aside: la app lee del caché y, si falla, carga de la BD y escribe al caché. Write-through: escribe en caché y BD a la vez. Write-back: escribe al caché primero y descarga a la BD después (rápido pero riesgoso).",
        k: "Cada estrategia balancea frescura, complejidad y rendimiento distinto. En entrevistas, di cuál elegirías para el escenario y por qué.",
        e: "Cache-aside con Redis es el patrón más usado en la industria. Write-through aparece en cachés de CDN; write-back, en buffers de escritura de sistemas de archivos y controladores de disco.",
        u: "Perfil de usuario: cache-aside con TTL de 5 min. Contador de inventario crítico: write-through o directamente sin caché." },
      { n: 43, t: "Políticas de desalojo (LRU, LFU)",
        d: "Deciden qué sacar cuando el caché se llena. LRU: expulsa lo menos usado RECIENTEMENTE. LFU: expulsa lo menos usado FRECUENTEMENTE. También hay FIFO y aleatorio.",
        k: "El espacio es finito: quieres mantener en memoria los elementos más valiosos. LRU apuesta por recencia; LFU por popularidad de largo plazo.",
        e: "Redis ofrece allkeys-lru, allkeys-lfu y variantes configurables por instancia; elegir mal la política puede desalojar justo las claves calientes.",
        u: "Caché de sesiones (lo reciente importa): LRU. Caché de un top-100 de productos estrella (popularidad estable): LFU." },
      { n: 44, t: "Colas de mensajes (punto a punto)",
        d: "Un componente envía mensajes a otro sin que ambos estén en línea a la vez. Cada mensaje lo consume UN receptor y se elimina. Desacopla emisor y receptor.",
        k: "Una 'lista de tareas compartida' entre servicios: ideal para trabajos en segundo plano, correos y procesamiento pesado asíncrono.",
        e: "RabbitMQ y Amazon SQS son los clásicos. Cuando compras en línea y el correo de confirmación llega 30 segundos después: pasó por una cola.",
        u: "Generación de PDFs de facturas: la API encola el trabajo y responde al instante; workers procesan la cola a su ritmo sin bloquear al usuario." },
      { n: 45, t: "Pub/Sub (publicar-suscribirse)",
        d: "Los publicadores envían mensajes a TEMAS, no a consumidores directos. Cada suscriptor interesado recibe su copia. Comunicación estilo difusión, acoplamiento flexible.",
        k: "Varios servicios reaccionan al mismo evento de formas distintas: registro, análisis, notificaciones. Corazón de las arquitecturas orientadas a eventos.",
        e: "Kafka nació en LinkedIn justamente para esto y hoy mueve billones de eventos/día en miles de empresas. Google Pub/Sub es su equivalente gestionado.",
        u: "Evento 'pedido_creado': facturación genera el documento, inventario descuenta stock, marketing dispara el correo — sin que el servicio de pedidos conozca a ninguno." },
      { n: 46, t: "Colas de mensajes muertos (DLQ)",
        d: "Almacena mensajes que fallaron tras varios reintentos, en lugar de reintentar por siempre y bloquear la cola principal.",
        k: "Evita que 'mensajes veneno' atasquen el sistema. Los ingenieros inspeccionan la DLQ para depurar, corregir datos y reprocesar.",
        e: "Amazon SQS permite configurar una DLQ con maxReceiveCount: al tercer fallo, el mensaje se aparta automáticamente y dispara una alarma de CloudWatch.",
        u: "Integración con un ERP externo: un mensaje con formato inválido va a la DLQ, alerta al equipo, se corrige y se reinyecta — mientras los demás mensajes siguen fluyendo." },
    ],
  },
  {
    id: "mod6", romano: "VI", nombre: "Observabilidad y seguridad", color: COLORES.VI,
    intro: "Sistemas que no solo son rápidos, sino también depurables y seguros.",
    conceptos: [
      { n: 47, t: "Rastreo distribuido",
        d: "Sigue UNA solicitud a través de múltiples servicios: cada servicio agrega su trace ID y spans para reconstruir la ruta completa.",
        k: "Sin rastreo ves errores aislados; con él, la historia completa entre servicios, colas y bases. Imprescindible para depurar latencia en microservicios.",
        e: "Google lo formalizó con Dapper (2010); de ahí nacieron Zipkin (Twitter), Jaeger (Uber) y el estándar actual, OpenTelemetry.",
        u: "'El checkout tarda 8 segundos': el trace revela que 7.2 s se van en una llamada al servicio de cupones — sin rastreo, habrías culpado a la base de datos." },
      { n: 48, t: "SLA vs. SLO vs. SLI",
        d: "SLA: promesa EXTERNA al cliente (contrato, con penalizaciones). SLO: objetivo INTERNO, normalmente más estricto. SLI: la métrica real medida.",
        k: "SLA = contrato, SLO = meta, SLI = marcador. Usarlos con precisión demuestra madurez en confiabilidad.",
        e: "AWS S3 ofrece SLA de 99.9% con créditos de servicio si incumple. Los equipos SRE de Google definen SLOs internos más duros (99.95%) y presupuestos de error para decidir cuándo frenar lanzamientos.",
        u: "Contrato de servicios administrados de BD: SLA de disponibilidad 99.5% con el cliente, SLO interno 99.8%, SLI medido por el monitoreo de OEM." },
      { n: 49, t: "OAuth 2.0 y OIDC",
        d: "OAuth 2.0: autorización delegada — otorgas a una app acceso limitado a tus recursos sin compartir contraseñas. OIDC: capa de autenticación sobre OAuth que verifica QUIÉN es el usuario.",
        k: "La idea central: un servidor de autorización emite tokens en los que clientes y APIs confían. Es la base de todo flujo 'Iniciar sesión con X'.",
        e: "'Iniciar sesión con Google/Microsoft' es OIDC. Cuando una app de terceros pide acceso 'solo lectura' a tu Google Drive sin conocer tu contraseña: OAuth 2.0 con scopes.",
        u: "Portal corporativo: en lugar de gestionar contraseñas propias, delega la identidad a Azure AD/Google Workspace vía OIDC — menos riesgo, single sign-on gratis." },
      { n: 50, t: "Apretón de manos TLS/SSL",
        d: "Protege la comunicación cifrando los datos en tránsito. En el handshake, cliente y servidor acuerdan algoritmos, intercambian claves de forma segura y verifican certificados.",
        k: "Es lo que pone el candado en el navegador. Sin TLS, cualquiera en la red puede leer o modificar el tráfico.",
        e: "Let's Encrypt hizo los certificados gratuitos y automáticos, llevando HTTPS del ~40% al ~95%+ del tráfico web en una década. El proxy inverso suele hacer la 'terminación TLS' por todos los backends.",
        u: "App móvil que envía credenciales y datos financieros: TLS 1.2+ obligatorio de extremo a extremo; certificados renovados automáticamente para evitar caídas por expiración." },
      { n: 51, t: "Seguridad de confianza cero (Zero Trust)",
        d: "'Nunca confíes, siempre verifica': se asume que hay amenazas dentro y fuera de la red. Cada solicitud se autentica, autoriza y cifra — aunque venga de tu propio datacenter.",
        k: "El acceso se otorga por identidad, postura del dispositivo y contexto, no por estar 'dentro del firewall'. Es el enfoque por defecto del diseño seguro moderno.",
        e: "Google fue pionero con BeyondCorp tras ser hackeado en 2009: eliminó la VPN corporativa; los empleados acceden desde cualquier red y cada solicitud se verifica individualmente.",
        u: "Acceso de un DBA remoto a producción: en lugar de una VPN que abre toda la red, un proxy Zero Trust verifica identidad + dispositivo y otorga acceso SOLO a esa base, con sesión grabada." },
    ],
  },
];

// ---------- Casos de estudio integradores ----------
const CASOS = [
  {
    id: "netflix", titulo: "Streaming de video (tipo Netflix)", color: "#EF4444",
    reto: "Servir video a 200M+ usuarios en el mundo con arranque < 2 segundos y sin caídas en el estreno de una serie popular.",
    mapa: [
      ["CDN propia (Open Connect)", "El video se sirve desde servidores dentro de los ISP, a metros del usuario. Concepto #15."],
      ["Microservicios + API Gateway", "1,000+ servicios; Zuul enruta el tráfico de todos los dispositivos. Conceptos #9 y #14."],
      ["Persistencia políglota", "Cassandra para historial, MySQL para facturación, Elasticsearch para búsqueda. Concepto #29."],
      ["Circuit breakers (Hystrix)", "Si recomendaciones falla, la página degrada con elegancia en vez de caerse. Concepto #33."],
      ["Consistencia eventual", "Tu 'continuar viendo' puede tardar segundos en sincronizar entre dispositivos — y no importa. Concepto #7."],
    ],
  },
  {
    id: "pagos", titulo: "Pasarela de pagos (tipo Stripe)", color: "#10B981",
    reto: "Procesar cobros donde un error significa dinero perdido o cobrado dos veces, con APIs públicas confiables.",
    mapa: [
      ["ACID en el núcleo", "El movimiento de dinero es transaccional estricto: todo o nada. Concepto #4."],
      ["Claves de idempotencia", "Cada cobro lleva Idempotency-Key: los reintentos jamás duplican el cargo. Concepto #36."],
      ["Rate limiting con token bucket", "Ráfagas permitidas, promedio sostenido, HTTP 429 al abusar. Concepto #32."],
      ["Reintentos con backoff + jitter", "Los SDKs oficiales reintentan errores transitorios sin crear estampidas. Concepto #35."],
      ["WAL y replicación", "Cada transacción se registra en el log antes de confirmarse; réplicas listas para failover. Conceptos #24 y #27."],
    ],
  },
  {
    id: "chat", titulo: "Mensajería instantánea (tipo WhatsApp)", color: "#38BDF8",
    reto: "Entregar miles de millones de mensajes al día en tiempo real, a dispositivos con redes móviles inestables.",
    mapa: [
      ["WebSockets persistentes", "Cada dispositivo mantiene una conexión full-duplex para enviar y recibir al instante. Concepto #20."],
      ["Colas por usuario", "Si estás sin conexión, tus mensajes esperan en cola y se entregan al reconectar. Concepto #44."],
      ["Consistencia eventual", "Los checks (✓✓) se propagan con retraso tolerable entre servidores. Concepto #7."],
      ["Sharding por usuario", "Miles de millones de cuentas repartidas por hash del ID. Concepto #23."],
      ["TLS extremo a extremo", "Cifrado de transporte + cifrado de contenido: ni el servidor lee los mensajes. Concepto #50."],
    ],
  },
];

// ---------- Banco de preguntas (Prueba) ----------
const QUIZ = [
  { q: "Tu red sufre una partición y el sistema sigue respondiendo con datos posiblemente desactualizados. Según CAP, el sistema eligió…", ops: ["Consistencia (CP)", "Disponibilidad (AP)", "Latencia (LC)", "Durabilidad (DP)"], r: 1, ex: "Responder siempre, aun con datos obsoletos, es priorizar Disponibilidad sobre Consistencia: un sistema AP, como Cassandra." },
  { q: "Stripe exige una 'Idempotency-Key' en cada cobro. ¿Qué problema resuelve?", ops: ["Acelerar el cobro", "Evitar doble cobro cuando hay reintentos", "Cifrar la tarjeta", "Balancear la carga"], r: 1, ex: "Con reintentos, la misma solicitud puede llegar dos veces. La clave de idempotencia permite detectar y descartar el duplicado." },
  { q: "Agregar 10 servidores de aplicación NO mejoró el rendimiento porque todas las solicitudes pasan por una única base primaria saturada. ¿Qué principio lo explica?", ops: ["Teorema CAP", "Ley de Amdahl", "Patrón SAGA", "Hashing consistente"], r: 1, ex: "La Ley de Amdahl: la parte secuencial (la base única) limita la aceleración total, sin importar cuánto paralelices el resto." },
  { q: "¿Qué protocolo conviene para una videollamada donde perder un frame ocasional es aceptable?", ops: ["TCP", "UDP", "SMTP", "FTP"], r: 1, ex: "UDP: sin conexión ni garantías, mucho más rápido. Congelar la llamada esperando un paquete perdido sería peor que perderlo." },
  { q: "Un fragmento (shard) recibe el 80% del tráfico mientras los demás están ociosos. El problema se llama…", ops: ["Replication lag", "Hot spot por mala clave de fragmento", "Cache miss", "Split brain"], r: 1, ex: "Una clave de fragmento mal elegida concentra el tráfico. Ej.: fragmentar por país cuando un país tiene el 80% de los usuarios." },
  { q: "¿Qué estructura responde '¿podría estar este elemento en el conjunto?' con posibles falsos positivos pero CERO falsos negativos?", ops: ["Árbol B", "Filtro Bloom", "Tabla hash", "Árbol LSM"], r: 1, ex: "El filtro Bloom: dice 'definitivamente no' o 'tal vez'. Cassandra lo usa para evitar lecturas innecesarias a disco." },
  { q: "El servicio de recomendaciones empieza a fallar y quieres evitar que arrastre a toda la página. ¿Qué patrón aplicas?", ops: ["Write-through", "Circuit breaker", "Long polling", "Round Robin"], r: 1, ex: "El disyuntor 'se abre' tras demasiadas fallas y rechaza de inmediato, degradando con elegancia en vez de colgar todo (Netflix Hystrix)." },
  { q: "Reservas vuelo + hotel + auto en tres microservicios. El auto falla y hay que deshacer lo anterior con acciones compensatorias. ¿Qué patrón es?", ops: ["2PC", "SAGA", "Bulkhead", "Gossip"], r: 1, ex: "SAGA: secuencia de pasos locales con compensaciones. 2PC bloquearía recursos entre servicios y no escala bien para esto." },
  { q: "¿Cuál índice favorece cargas de ESCRITURA intensiva (millones de inserts/seg)?", ops: ["Árbol B", "Árbol LSM", "Índice bitmap", "Índice único"], r: 1, ex: "LSM escribe en memoria y descarga por lotes: escritura rapidísima. Cassandra y RocksDB lo usan. B-tree favorece lecturas y rangos." },
  { q: "Después de un corte de energía, la base reproduce un log y recupera las transacciones confirmadas. ¿Qué mecanismo actuó?", ops: ["Réplica de lectura", "WAL (registro de escritura anticipada)", "Caché write-back", "DNS failover"], r: 1, ex: "El WAL (redo log en Oracle) registra los cambios ANTES de aplicarlos: tras un crash, se reproduce para restaurar consistencia." },
  { q: "Quieres que el mismo evento 'pedido_creado' dispare facturación, inventario y marketing sin acoplarlos. ¿Qué patrón usas?", ops: ["Cola punto a punto", "Pub/Sub", "RPC síncrono", "Proxy directo"], r: 1, ex: "Pub/Sub: se publica al tema y cada suscriptor recibe su copia y reacciona a su manera. Base de las arquitecturas de eventos (Kafka)." },
  { q: "Un mensaje malformado falla una y otra vez y bloquea la cola. ¿Qué componente lo aparta para depurarlo sin frenar el resto?", ops: ["API Gateway", "Dead Letter Queue", "Heartbeat", "Load balancer"], r: 1, ex: "La cola de mensajes muertos (DLQ) recibe los 'mensajes veneno' tras N reintentos, como el maxReceiveCount de SQS." },
  { q: "Prometes 99.5% de disponibilidad EN EL CONTRATO con el cliente, con penalización si incumples. Eso es un…", ops: ["SLI", "SLO", "SLA", "KPI"], r: 2, ex: "SLA = promesa externa contractual. El SLO es la meta interna (más estricta) y el SLI es la métrica real medida." },
  { q: "¿Qué técnica permite agregar un nodo de caché moviendo solo ~10% de las claves en lugar de casi todas?", ops: ["Hash módulo N", "Hashing consistente", "Round Robin", "Sharding por rango"], r: 1, ex: "El hashing consistente coloca claves y nodos en un anillo: al entrar un nodo, solo se reubica la fracción vecina (DynamoDB, Memcached)." },
  { q: "Los reintentos de miles de clientes se sincronizan y rematan al servicio que ya sufría. ¿Qué faltó?", ops: ["Más servidores", "Backoff exponencial con jitter", "Un CDN", "Índices"], r: 1, ex: "El retroceso exponencial espacia los reintentos y el jitter (aleatoriedad) evita que todos golpeen al mismo tiempo: la 'manada atronadora'." },
  { q: "'Iniciar sesión con Google' que además verifica QUIÉN es el usuario utiliza…", ops: ["Solo OAuth 2.0", "OIDC sobre OAuth 2.0", "TLS", "Zero Trust"], r: 1, ex: "OAuth 2.0 delega autorización; OIDC agrega la capa de autenticación (identidad verificada) encima. Los flujos 'Sign in with X' son OIDC." },
  { q: "El checkout tarda 8 segundos y no sabes qué servicio es el culpable entre 12 microservicios. ¿Qué herramienta lo revela?", ops: ["Rate limiting", "Rastreo distribuido", "Un filtro Bloom", "DNS"], r: 1, ex: "El tracing (Jaeger/OpenTelemetry) reconstruye la ruta completa con spans por servicio y muestra exactamente dónde se va el tiempo." },
  { q: "Servicio stateless con sesiones en Redis vs. sesiones en memoria del servidor. ¿Cuál escala horizontal sin fricción?", ops: ["Sesiones en memoria local", "Stateless con Redis externo", "Ambos igual", "Ninguno"], r: 1, ex: "Si el estado vive fuera, cualquier instancia atiende cualquier solicitud: Kubernetes puede crear/matar pods libremente." },
  { q: "Pool de conexiones separado para 'checkout' y otro para 'reportes', de modo que el batch nocturno no agote las conexiones de venta. ¿Qué patrón es?", ops: ["Bulkhead (mamparo)", "Circuit breaker", "Sharding", "Write-back"], r: 0, ex: "El mamparo aísla recursos por función, como los compartimentos estancos de un barco: una inundación no hunde el resto." },
  { q: "¿Qué modelo de seguridad elimina la confianza por 'estar dentro de la red' y verifica CADA solicitud?", ops: ["Perímetro con firewall", "Zero Trust", "VPN corporativa", "NAT"], r: 1, ex: "Zero Trust ('nunca confíes, siempre verifica'): acceso por identidad, dispositivo y contexto. BeyondCorp de Google es el caso emblema." },
];

// ---------- Plan de repaso espaciado ----------
const PLAN_REPASO = [
  { dia: "Día 1", tarea: "Recorre los 6 módulos de la Ruta. Marca como dominado solo lo que puedas explicar sin releer." },
  { dia: "Día 3", tarea: "Primer intento serio de la Prueba (20 preguntas). Revisa las explicaciones de cada fallo." },
  { dia: "Día 7", tarea: "Sesión de Comprime: recorre las tarjetas de los 51 conceptos. Los que no recuerdes, reléelos en la Ruta." },
  { dia: "Día 14", tarea: "Segundo intento de la Prueba. Meta: superar tu puntaje anterior. Estudia los 3 casos reales integradores." },
  { dia: "Día 30", tarea: "Intento final + explica en voz alta un caso de estudio completo (Netflix, Stripe o WhatsApp) mapeando 5+ conceptos." },
];

const AUTOEVALUACION = [
  "Puedo explicar CAP y PACELC con un ejemplo real de cada uno.",
  "Sé cuándo elegir SQL/ACID y cuándo NoSQL/BASE, y puedo defenderlo.",
  "Puedo dibujar el flujo de una solicitud: DNS → CDN → LB → Gateway → servicio → caché → BD.",
  "Distingo B-tree vs. LSM y sé cuál conviene según la carga de trabajo.",
  "Puedo nombrar 4 patrones de confiabilidad y el problema exacto que resuelve cada uno.",
  "Explico la diferencia entre cola punto a punto y pub/sub con un caso de uso de cada una.",
  "Sé qué es idempotencia y por qué es obligatoria cuando hay reintentos.",
  "Diferencio SLA, SLO y SLI, y puedo redactar uno para un contrato de servicios.",
  "Puedo describir el patrón SAGA con compensaciones para un pedido de e-commerce.",
  "Explico Zero Trust y en qué se diferencia de la seguridad de perímetro tradicional.",
];

// ============================================================
// COMPONENTES
// ============================================================

const S = {
  bg: "#0B1220", panel: "#111A2E", panel2: "#0E1626", borde: "#1E2A44",
  texto: "#DCE6F5", tenue: "#8CA0C3", titulo: "#F2F6FD",
};

function Chip({ color, children }) {
  return (
    <span style={{ background: color + "22", color, border: `1px solid ${color}55` }}
      className="text-xs font-mono px-2 py-0.5 rounded-full whitespace-nowrap">{children}</span>
  );
}

function Nodo({ n, color, done }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2 py-1 rounded"
      style={{ background: S.panel2, border: `1px solid ${S.borde}`, color: S.tenue }}>
      <span className="w-2 h-2 rounded-full" style={{ background: done ? "#34D399" : color }} />
      {String(n).padStart(2, "0")}
    </span>
  );
}

// ---------- Tarjeta de concepto (Ruta) ----------
function ConceptoCard({ c, color, done, onToggleDone }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: S.panel, border: `1px solid ${abierto ? color + "66" : S.borde}` }}>
      <button onClick={() => setAbierto(!abierto)} className="w-full text-left px-4 py-3 flex items-center gap-3">
        <Nodo n={c.n} color={color} done={done} />
        <span className="flex-1 font-semibold" style={{ color: S.titulo }}>{c.t}</span>
        <span className="font-mono text-sm" style={{ color: S.tenue }}>{abierto ? "−" : "+"}</span>
      </button>
      {abierto && (
        <div className="px-4 pb-4 space-y-3">
          <p className="text-sm leading-relaxed" style={{ color: S.texto }}>{c.d}</p>
          <div className="rounded-lg p-3 text-sm leading-relaxed" style={{ background: "#F59E0B12", borderLeft: "3px solid #F59E0B", color: S.texto }}>
            <span className="font-mono text-xs block mb-1" style={{ color: "#F59E0B" }}>IDEA CLAVE / TRADE-OFF</span>{c.k}
          </div>
          <div className="rounded-lg p-3 text-sm leading-relaxed" style={{ background: "#34D39912", borderLeft: "3px solid #34D399", color: S.texto }}>
            <span className="font-mono text-xs block mb-1" style={{ color: "#34D399" }}>EJEMPLO REAL</span>{c.e}
          </div>
          <div className="rounded-lg p-3 text-sm leading-relaxed" style={{ background: "#A78BFA12", borderLeft: "3px solid #A78BFA", color: S.texto }}>
            <span className="font-mono text-xs block mb-1" style={{ color: "#A78BFA" }}>CASO DE USO</span>{c.u}
          </div>
          <button onClick={() => onToggleDone(c.n)}
            className="text-sm font-mono px-3 py-1.5 rounded-lg transition-colors"
            style={done
              ? { background: "#34D39922", color: "#34D399", border: "1px solid #34D39955" }
              : { background: S.panel2, color: S.tenue, border: `1px solid ${S.borde}` }}>
            {done ? "✓ Dominado" : "Marcar como dominado"}
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- Vista de módulo ----------
function ModuloView({ mod, dominados, onToggleDone }) {
  const hechos = mod.conceptos.filter((c) => dominados.has(c.n)).length;
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}`, borderTop: `3px solid ${mod.color}` }}>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-mono text-2xl font-bold" style={{ color: mod.color }}>{mod.romano}</span>
          <h2 className="text-xl font-bold" style={{ color: S.titulo }}>{mod.nombre}</h2>
          <Chip color={mod.color}>{hechos}/{mod.conceptos.length} dominados</Chip>
        </div>
        <p className="mt-2 text-sm" style={{ color: S.tenue }}>{mod.intro}</p>
      </div>
      {mod.conceptos.map((c) => (
        <ConceptoCard key={c.n} c={c} color={mod.color} done={dominados.has(c.n)} onToggleDone={onToggleDone} />
      ))}
    </div>
  );
}

// ---------- Prueba (quiz con historial) ----------
function PruebaView({ historial, setHistorial }) {
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState(null);
  const [resp, setResp] = useState([]); // {correcta:bool}
  const [fin, setFin] = useState(false);

  const q = QUIZ[idx];
  const aciertos = resp.filter((r) => r).length;

  const responder = (i) => { if (sel === null) setSel(i); };
  const siguiente = () => {
    const nuevas = [...resp, sel === q.r];
    if (idx + 1 < QUIZ.length) { setResp(nuevas); setIdx(idx + 1); setSel(null); }
    else {
      const score = nuevas.filter((r) => r).length;
      setResp(nuevas); setFin(true);
      setHistorial([...historial, { fecha: new Date().toLocaleString("es-GT"), score, total: QUIZ.length }]);
    }
  };
  const reiniciar = () => { setIdx(0); setSel(null); setResp([]); setFin(false); };

  if (fin) {
    const score = resp.filter((r) => r).length;
    const pct = Math.round((score / QUIZ.length) * 100);
    return (
      <div className="space-y-4">
        <div className="rounded-xl p-6 text-center" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
          <p className="font-mono text-sm" style={{ color: S.tenue }}>RESULTADO</p>
          <p className="text-5xl font-bold my-2" style={{ color: pct >= 80 ? "#34D399" : pct >= 60 ? "#F59E0B" : "#F87171" }}>{score}/{QUIZ.length}</p>
          <p style={{ color: S.texto }}>{pct >= 80 ? "Excelente. Dominio sólido de los conceptos." : pct >= 60 ? "Buen avance. Repasa los módulos donde fallaste." : "Vuelve a la Ruta y repite en unos días — el sistema está diseñado para eso."}</p>
          <button onClick={reiniciar} className="mt-4 px-5 py-2 rounded-lg font-semibold" style={{ background: "#38BDF8", color: "#06121F" }}>Intentar de nuevo</button>
        </div>
        <HistorialIntentos historial={historial} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: S.panel2 }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${(idx / QUIZ.length) * 100}%`, background: "#38BDF8" }} />
        </div>
        <span className="font-mono text-xs" style={{ color: S.tenue }}>{idx + 1}/{QUIZ.length} · ✓ {aciertos}</span>
      </div>
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
        <p className="font-semibold leading-relaxed mb-4" style={{ color: S.titulo }}>{q.q}</p>
        <div className="space-y-2">
          {q.ops.map((op, i) => {
            let estilo = { background: S.panel2, border: `1px solid ${S.borde}`, color: S.texto };
            if (sel !== null) {
              if (i === q.r) estilo = { background: "#34D39918", border: "1px solid #34D399", color: "#B7F5DC" };
              else if (i === sel) estilo = { background: "#F8717118", border: "1px solid #F87171", color: "#FBD1D1" };
            }
            return (
              <button key={i} onClick={() => responder(i)} disabled={sel !== null}
                className="w-full text-left px-4 py-2.5 rounded-lg text-sm transition-colors" style={estilo}>
                <span className="font-mono mr-2" style={{ color: S.tenue }}>{String.fromCharCode(65 + i)}</span>{op}
              </button>
            );
          })}
        </div>
        {sel !== null && (
          <div className="mt-4 rounded-lg p-3 text-sm leading-relaxed" style={{ background: "#38BDF812", borderLeft: "3px solid #38BDF8", color: S.texto }}>
            <span className="font-mono text-xs block mb-1" style={{ color: "#38BDF8" }}>{sel === q.r ? "✓ CORRECTO" : "✗ EXPLICACIÓN"}</span>{q.ex}
          </div>
        )}
        {sel !== null && (
          <button onClick={siguiente} className="mt-4 px-5 py-2 rounded-lg font-semibold" style={{ background: "#38BDF8", color: "#06121F" }}>
            {idx + 1 < QUIZ.length ? "Siguiente →" : "Ver resultado"}
          </button>
        )}
      </div>
      <HistorialIntentos historial={historial} />
    </div>
  );
}

function HistorialIntentos({ historial }) {
  if (!historial.length) return (
    <p className="text-xs font-mono text-center" style={{ color: S.tenue }}>Sin intentos previos en esta sesión. El historial vive mientras la página esté abierta.</p>
  );
  return (
    <div className="rounded-xl p-4" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
      <p className="font-mono text-xs mb-2" style={{ color: S.tenue }}>HISTORIAL DE INTENTOS (esta sesión)</p>
      <div className="space-y-1.5">
        {historial.slice().reverse().map((h, i) => {
          const pct = Math.round((h.score / h.total) * 100);
          return (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className="font-mono text-xs w-40 shrink-0" style={{ color: S.tenue }}>{h.fecha}</span>
              <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: S.panel2 }}>
                <div className="h-full" style={{ width: `${pct}%`, background: pct >= 80 ? "#34D399" : pct >= 60 ? "#F59E0B" : "#F87171" }} />
              </div>
              <span className="font-mono text-xs" style={{ color: S.texto }}>{h.score}/{h.total}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Comprime (tarjetas flip) ----------
function ComprimeView() {
  const todos = MODULOS.flatMap((m) => m.conceptos.map((c) => ({ ...c, color: m.color, mod: m.romano })));
  const [i, setI] = useState(0);
  const [volteada, setVolteada] = useState(false);
  const c = todos[i];
  const ir = (d) => { setI((i + d + todos.length) % todos.length); setVolteada(false); };
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
        <p className="font-mono text-xs mb-1" style={{ color: S.tenue }}>COMPRIME — cada concepto en una tarjeta</p>
        <p className="text-sm" style={{ color: S.texto }}>Lee el término, intenta recitar la definición y la idea clave <em>antes</em> de voltear. Si no la recuerdas, ese concepto va de vuelta a la Ruta.</p>
      </div>
      <button onClick={() => setVolteada(!volteada)}
        className="w-full rounded-xl p-8 min-h-56 flex flex-col items-center justify-center text-center transition-colors"
        style={{ background: S.panel, border: `1px solid ${c.color}55` }}>
        {!volteada ? (
          <>
            <Chip color={c.color}>Módulo {c.mod} · #{String(c.n).padStart(2, "0")}</Chip>
            <p className="text-2xl font-bold mt-3" style={{ color: S.titulo }}>{c.t}</p>
            <p className="font-mono text-xs mt-4" style={{ color: S.tenue }}>toca para voltear</p>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed max-w-xl" style={{ color: S.texto }}>{c.d}</p>
            <p className="text-sm leading-relaxed max-w-xl mt-3 pt-3" style={{ color: "#F5C77A", borderTop: `1px dashed ${S.borde}` }}>{c.k}</p>
          </>
        )}
      </button>
      <div className="flex items-center justify-between">
        <button onClick={() => ir(-1)} className="px-4 py-2 rounded-lg font-mono text-sm" style={{ background: S.panel, border: `1px solid ${S.borde}`, color: S.texto }}>← Anterior</button>
        <span className="font-mono text-xs" style={{ color: S.tenue }}>{i + 1} / {todos.length}</span>
        <button onClick={() => ir(1)} className="px-4 py-2 rounded-lg font-mono text-sm" style={{ background: S.panel, border: `1px solid ${S.borde}`, color: S.texto }}>Siguiente →</button>
      </div>
    </div>
  );
}

// ---------- Repite ----------
function RepiteView() {
  const [checks, setChecks] = useState(new Set());
  const toggle = (i) => { const n = new Set(checks); n.has(i) ? n.delete(i) : n.add(i); setChecks(n); };
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
        <p className="font-mono text-xs mb-2" style={{ color: S.tenue }}>REPITE — plan de repaso espaciado</p>
        <div className="space-y-3">
          {PLAN_REPASO.map((p, i) => (
            <div key={i} className="flex gap-3 items-start">
              <Chip color="#38BDF8">{p.dia}</Chip>
              <p className="text-sm leading-relaxed" style={{ color: S.texto }}>{p.tarea}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
        <div className="flex items-center justify-between mb-3">
          <p className="font-mono text-xs" style={{ color: S.tenue }}>AUTOEVALUACIÓN FINAL</p>
          <Chip color={checks.size === AUTOEVALUACION.length ? "#34D399" : "#F59E0B"}>{checks.size}/{AUTOEVALUACION.length}</Chip>
        </div>
        <div className="space-y-2">
          {AUTOEVALUACION.map((a, i) => (
            <button key={i} onClick={() => toggle(i)} className="w-full text-left flex gap-3 items-start px-3 py-2 rounded-lg text-sm"
              style={{ background: checks.has(i) ? "#34D39910" : S.panel2, border: `1px solid ${checks.has(i) ? "#34D39944" : S.borde}`, color: checks.has(i) ? "#B7F5DC" : S.texto }}>
              <span className="font-mono">{checks.has(i) ? "✓" : "○"}</span>{a}
            </button>
          ))}
        </div>
        {checks.size === AUTOEVALUACION.length && (
          <p className="mt-3 text-sm font-semibold" style={{ color: "#34D399" }}>Los 51 nodos del clúster reportan estado saludable. Estás listo para una entrevista de diseño de sistemas.</p>
        )}
      </div>
    </div>
  );
}

// ---------- Casos reales ----------
function CasosView() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
        <p className="font-mono text-xs mb-1" style={{ color: S.tenue }}>CASOS REALES INTEGRADORES</p>
        <p className="text-sm" style={{ color: S.texto }}>Los conceptos aislados se olvidan; los sistemas completos se recuerdan. Cada caso mapea 5 conceptos de la guía a una arquitectura real.</p>
      </div>
      {CASOS.map((caso) => (
        <div key={caso.id} className="rounded-xl overflow-hidden" style={{ background: S.panel, border: `1px solid ${S.borde}`, borderLeft: `3px solid ${caso.color}` }}>
          <div className="p-5">
            <h3 className="text-lg font-bold" style={{ color: S.titulo }}>{caso.titulo}</h3>
            <p className="text-sm mt-1 mb-4" style={{ color: S.tenue }}><span className="font-mono text-xs" style={{ color: caso.color }}>RETO · </span>{caso.reto}</p>
            <div className="space-y-2">
              {caso.mapa.map(([comp, desc], i) => (
                <div key={i} className="rounded-lg p-3" style={{ background: S.panel2, border: `1px solid ${S.borde}` }}>
                  <p className="font-semibold text-sm" style={{ color: caso.color }}>{comp}</p>
                  <p className="text-sm mt-0.5" style={{ color: S.texto }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Inicio ----------
function InicioView({ dominados, total, historial, setVista }) {
  const mejor = historial.length ? Math.max(...historial.map((h) => h.score)) : null;
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-6" style={{ background: `linear-gradient(160deg, ${S.panel} 0%, #0D1B33 100%)`, border: `1px solid ${S.borde}` }}>
        <p className="font-mono text-xs tracking-widest" style={{ color: "#38BDF8" }}>RUTA → PRUEBA → COMPRIME → REPITE</p>
        <h1 className="text-3xl font-bold mt-2 leading-tight" style={{ color: S.titulo }}>50 conceptos de diseño de sistemas</h1>
        <p className="mt-3 text-sm leading-relaxed max-w-2xl" style={{ color: S.texto }}>
          Cómo los sistemas reales escalan, se mantienen confiables, se comunican y manejan datos — con la teoría de la guía original <em>más</em> un ejemplo real de la industria y un caso de uso práctico por cada concepto. Pensado como referencia única y preparación para entrevistas.
        </p>
        <div className="flex gap-3 mt-5 flex-wrap">
          <button onClick={() => setVista("mod1")} className="px-5 py-2 rounded-lg font-semibold" style={{ background: "#38BDF8", color: "#06121F" }}>Empezar la Ruta →</button>
          <button onClick={() => setVista("prueba")} className="px-5 py-2 rounded-lg font-semibold" style={{ background: S.panel2, color: S.texto, border: `1px solid ${S.borde}` }}>Ir directo a la Prueba</button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          ["Nodos dominados", `${dominados.size}/${total}`, "#34D399"],
          ["Mejor puntaje", mejor !== null ? `${mejor}/${QUIZ.length}` : "—", "#38BDF8"],
          ["Intentos de prueba", String(historial.length), "#A78BFA"],
        ].map(([l, v, col]) => (
          <div key={l} className="rounded-xl p-4 text-center" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
            <p className="text-2xl font-bold font-mono" style={{ color: col }}>{v}</p>
            <p className="text-xs mt-1 font-mono" style={{ color: S.tenue }}>{l}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl p-5" style={{ background: S.panel, border: `1px solid ${S.borde}` }}>
        <p className="font-mono text-xs mb-3" style={{ color: S.tenue }}>EL SISTEMA DE ESTUDIO</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm" style={{ color: S.texto }}>
          <div><span className="font-bold" style={{ color: "#38BDF8" }}>1 · Ruta.</span> Seis módulos, 51 conceptos. Cada uno con definición, trade-off, ejemplo real y caso de uso. Marca lo dominado.</div>
          <div><span className="font-bold" style={{ color: "#F87171" }}>2 · Prueba.</span> 20 preguntas de escenario con explicación inmediata e historial de intentos.</div>
          <div><span className="font-bold" style={{ color: "#F59E0B" }}>3 · Comprime.</span> Tarjetas de memoria: recita antes de voltear.</div>
          <div><span className="font-bold" style={{ color: "#34D399" }}>4 · Repite.</span> Plan espaciado (días 1-3-7-14-30) y autoevaluación final.</div>
        </div>
      </div>
    </div>
  );
}

// ---------- App principal ----------
export default function App() {
  const [vista, setVista] = useState("inicio");
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [dominados, setDominados] = useState(new Set());
  const [historial, setHistorial] = useState([]);

  const totalConceptos = useMemo(() => MODULOS.reduce((a, m) => a + m.conceptos.length, 0), []);
  const toggleDone = (n) => { const s = new Set(dominados); s.has(n) ? s.delete(n) : s.add(n); setDominados(s); };

  const NAV = [
    { id: "inicio", label: "Inicio · Ruta general", grupo: "RUTA" },
    ...MODULOS.map((m) => ({ id: m.id, label: `${m.romano} · ${m.nombre}`, grupo: "RUTA", color: m.color, count: `${m.conceptos.filter((c) => dominados.has(c.n)).length}/${m.conceptos.length}` })),
    { id: "casos", label: "Casos reales integradores", grupo: "RUTA" },
    { id: "prueba", label: "Prueba · 20 preguntas", grupo: "PRUEBA" },
    { id: "comprime", label: "Tarjetas de memoria", grupo: "COMPRIME" },
    { id: "repite", label: "Plan espaciado + autoevaluación", grupo: "REPITE" },
  ];
  const grupos = ["RUTA", "PRUEBA", "COMPRIME", "REPITE"];

  const contenido = () => {
    if (vista === "inicio") return <InicioView dominados={dominados} total={totalConceptos} historial={historial} setVista={setVista} />;
    if (vista === "prueba") return <PruebaView historial={historial} setHistorial={setHistorial} />;
    if (vista === "comprime") return <ComprimeView />;
    if (vista === "repite") return <RepiteView />;
    if (vista === "casos") return <CasosView />;
    const mod = MODULOS.find((m) => m.id === vista);
    return mod ? <ModuloView mod={mod} dominados={dominados} onToggleDone={toggleDone} /> : null;
  };

  const pct = Math.round((dominados.size / totalConceptos) * 100);

  return (
    <div className="min-h-screen" style={{ background: S.bg, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* Barra superior */}
      <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3" style={{ background: S.bg + "F2", borderBottom: `1px solid ${S.borde}`, backdropFilter: "blur(6px)" }}>
        <button onClick={() => setMenuAbierto(!menuAbierto)} className="lg:hidden font-mono px-2.5 py-1.5 rounded-lg text-sm" style={{ background: S.panel, border: `1px solid ${S.borde}`, color: S.texto }}>☰</button>
        <button onClick={() => setVista("inicio")} className="font-bold text-sm sm:text-base" style={{ color: S.titulo }}>
          <span className="font-mono" style={{ color: "#38BDF8" }}>sys.design</span> · 50 conceptos
        </button>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block w-32 h-1.5 rounded-full overflow-hidden" style={{ background: S.panel2 }}>
            <div className="h-full transition-all" style={{ width: `${pct}%`, background: "#34D399" }} />
          </div>
          <span className="font-mono text-xs" style={{ color: S.tenue }}>{pct}%</span>
        </div>
      </header>

      <div className="flex max-w-6xl mx-auto">
        {/* Sidebar */}
        <nav className={`${menuAbierto ? "block" : "hidden"} lg:block w-72 shrink-0 p-4 space-y-4 lg:sticky lg:top-14 lg:self-start lg:max-h-screen lg:overflow-y-auto`}>
          {grupos.map((g) => (
            <div key={g}>
              <p className="font-mono text-xs tracking-widest mb-1.5 px-2" style={{ color: S.tenue }}>{g}</p>
              <div className="space-y-1">
                {NAV.filter((n) => n.grupo === g).map((n) => {
                  const activo = vista === n.id;
                  return (
                    <button key={n.id} onClick={() => { setVista(n.id); setMenuAbierto(false); }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
                      style={activo
                        ? { background: "#38BDF818", border: "1px solid #38BDF855", color: "#CBEBFD" }
                        : { background: "transparent", border: "1px solid transparent", color: S.texto }}>
                      {n.color && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: n.color }} />}
                      <span className="flex-1">{n.label}</span>
                      {n.count && <span className="font-mono text-xs" style={{ color: S.tenue }}>{n.count}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="font-mono text-xs px-2 pt-2 leading-relaxed" style={{ color: S.tenue, borderTop: `1px solid ${S.borde}` }}>
            Basado en "50 System Design Concepts" (DesignGurus.io), enriquecido con ejemplos reales de la industria.
          </p>
        </nav>

        {/* Contenido */}
        <main className="flex-1 min-w-0 p-4 pb-16">{contenido()}</main>
      </div>
    </div>
  );
}
