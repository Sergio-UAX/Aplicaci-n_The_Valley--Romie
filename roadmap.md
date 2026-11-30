\documentclass[11pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage[margin=2.5cm]{geometry}
\usepackage{xcolor}
\usepackage{enumitem}

\definecolor{primary}{RGB}{30, 58, 138}
\definecolor{accent}{RGB}{14, 116, 144}

\begin{document}

\begin{center}
    {\Huge \color{primary} \textbf{Hoja de Ruta (Roadmap)}}\\
    \vspace{0.2cm}
    {\large \textbf{Plataforma de Alojamiento y Co-inquilinos para Estudiantes}}\\[0.3cm]
    \normalsize \textit{Estrategia de desarrollo, validación y escalabilidad del proyecto}
    \vspace{0.4cm}
\end{center}

\section*{Fase 1: Validación y Prototipo Low-Code (Mes 1 - 2)}
\textbf{Objetivo:} Demostrar la demanda de los estudiantes y la disponibilidad de oferta inmobiliaria antes de programar la aplicación definitiva.

\begin{itemize}[leftmargin=*]
    \item \textbf{Diseño de Flujo (UX/UI):} Prototipos en Figma centrados en el buscador geolocalizado por universidad, perfiles de estudiantes, perfiles de co-inquilinos y sección de vacantes.
    \item \textbf{Privacidad y Visibilidad:} Diseñar opciones claras para compartir información personal y distinguir pisos privados de pisos públicos.
    \item \textbf{Contenido de las Viviendas:} Definir la estructura visual para fotografías, vídeos, descripción y servicios de cada piso.
    \item \textbf{Validación de la Demanda:} Contacto con asociaciones estudiantiles (tipo ESN) y lanzamiento de una landing page piloto.
    \item \textbf{Validación de la Oferta:} Recopilación manual inicial de pisos y test de fricción con los propietarios al publicar vacantes.
\end{itemize}

\section*{Fase 2: Desarrollo del MVP (Mes 3 - 5)}
\textbf{Objetivo:} Lanzar la primera versión funcional enfocada en los elementos diferenciadores.

\begin{itemize}[leftmargin=*]
    \item \textbf{Desarrollo Técnico Core:}
    \begin{itemize}
        \item Buscador geointeligente con cálculo de tiempo de transporte público y clasificación automática de pisos por cercanía: lejos, medio o cerca de la universidad.
        \item Cobertura inicial de todas las universidades disponibles en la ciudad piloto y ampliación progresiva mediante un catálogo centralizado.
        \item Mapa interactivo con la ubicación aproximada de pisos, universidades y tiempo estimado de desplazamiento.
        \item Sistema de perfiles de compatibilidad, vacantes en pisos compartidos y perfiles detallados de las personas que comparten vivienda.
        \item Reseñas verificadas de pisos y experiencias de co-inquilinos.
        \item Galería de información e imágenes de cada piso, con soporte preparado para vídeos.
        \item Diferenciación funcional entre publicaciones privadas y públicas.
        \item Controles de privacidad para que cada usuario pueda decidir qué información comparte.
        \item Chat integrado básico con el propietario o \textit{host}, incluyendo indicadores de actividad y tiempo de respuesta.
        \item Asistente de inteligencia artificial para orientar búsquedas, explicar coincidencias y apoyar al estudiante durante el proceso.
    \end{itemize}
    \item \textbf{Seguridad y Verificación:} Validación de perfiles mediante carné de estudiante o matrícula.
    \item \textbf{Lanzamiento Beta Cerrado:} Apertura a una facultad concreta para testeo y corrección de errores.
\end{itemize}

\section*{Fase 3: Lanzamiento Comercial y Tracción (Mes 6 - 8)}
\textbf{Objetivo:} Apertura pública al mercado y activación de vías de monetización iniciales.

\begin{itemize}[leftmargin=*]
    \item \textbf{Campaña de Captación Masiva:} Sincronizada con periodos críticos de llegada de estudiantes (mayo-junio y septiembre).
    \item \textbf{Alianzas Estratégicas:} Acuerdos con oficinas de movilidad internacional.
    \item \textbf{Activación de Monetización:} Anuncios destacados para caseros y servicios de valor añadido (seguros, conectividad).
\end{itemize}

\section*{Fase 4: Optimización y Escalabilidad (Mes 9 en adelante)}
\textbf{Objetivo:} Consolidar crecimiento geográfico y herramientas avanzadas.

\begin{itemize}[leftmargin=*]
    \item \textbf{Expansión Geográfica:} Despliegue en nuevas ciudades universitarias (Barcelona, Sevilla, Granada, Valencia).
    \item \textbf{Cobertura Universitaria:} Incorporación masiva de universidades, facultades y centros asociados; clasificación geográfica dinámica por cercanía.
    \item \textbf{Mejoras Tecnológicas:} Algoritmo de matchmaking automático, asistente IA personalizado y pasarela de pago segura.
    \item \textbf{Contenido Avanzado:} Vídeos verificados de viviendas, reseñas indexadas y perfiles enriquecidos de co-inquilinos.
    \item \textbf{Confianza y Moderación:} Señales avanzadas de actividad y respuesta de propietarios, reputación consolidada y controles de privacidad por perfil.
    \item \textbf{Panel B2B Avanzado:} Gestión automatizada para grandes tenedores y residencias.
\end{itemize}

\section*{Backlog Prioritario Derivado del MVP}
\begin{enumerate}[leftmargin=*]
    \item \textbf{Corto plazo:} asistente IA, opción de no compartir datos, publicaciones privadas/públicas y perfiles de co-inquilinos.
    \item \textbf{Corto plazo:} información completa del piso con imágenes y soporte para vídeos.
    \item \textbf{Corto plazo:} filtro automático por cercanía a la universidad y mapa de resultados.
    \item \textbf{Siguiente iteración:} catálogo completo de universidades, reseñas verificadas y mensajería con host.
    \item \textbf{Optimización:} indicadores de tiempo de respuesta y actividad de las cuentas en conversaciones y perfiles.
\end{enumerate}

\end{document}