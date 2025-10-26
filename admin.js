import { createClient } from "@supabase/supabase-js";

// -------------------------------------------------------------------
// ⚠️ Pega tus claves aquí (las mismas que usas en script.js)
// -------------------------------------------------------------------
const SUPABASE_URL = "https://cgpioodxsryqfyofjfvy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNncGlvb2R4c3J5cWZ5b2ZqZnZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc3MTY2MjIsImV4cCI6MjA2MzI5MjYyMn0.TB8MmMzMc18hktGiWal_Fjmuq4ptqp7pz3mi0o8LJLY";
// -------------------------------------------------------------------

let supabaseClient;

// --- Función principal al cargar la página ---
document.addEventListener("DOMContentLoaded", () => {
    try {
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log("Supabase client inicializado para Admin.");
        loadDashboardData();
    } catch (error) {
        console.error("Error inicializando Supabase:", error);
        document.getElementById("agenda-container").innerHTML = "<p>Error de conexión DB.</p>";
        document.getElementById("chats-container").innerHTML = "<p>Error de conexión DB.</p>";
    }
});

/**
 * Carga todos los datos de las tablas
 */
async function loadDashboardData() {
    await loadAgenda();
    await loadChats();
}

/**
 * Carga y renderiza las citas de la 'agenda'
 */
async function loadAgenda() {
    const container = document.getElementById("agenda-container");
    container.innerHTML = `<div class="loading">Cargando citas...</div>`;

    const { data: appointments, error } = await supabaseClient
        .from('agenda')
        .select('*') // Selecciona todo
        .order('start_time', { ascending: true }); // Ordena por fecha

    if (error) {
        console.error("Error al cargar agenda:", error);
        container.innerHTML = `<p>Error al cargar la agenda: ${error.message}</p>`;
        return;
    }

    if (appointments.length === 0) {
        container.innerHTML = `<p>No hay citas agendadas por el momento.</p>`;
        return;
    }

    container.innerHTML = ""; // Limpiar el "Cargando..."
    
    appointments.forEach(app => {
        const card = document.createElement("div");
        card.className = "admin-card";

        // Formatear los datos para el mensaje
        const service = app.service_type || "Servicio";
        const subject = app.subject || "N/A";
        const date = new Date(app.start_time).toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short' });
        const clientId = app.client_id; // ej: "573044435307"

        // Texto para el mensaje de WhatsApp
        const messageText = `¡Hola! Te contacto desde EasyClass. Vimos que agendaste un servicio con nosotros:\n\n*Servicio:* ${service} de ${subject}\n*Fecha:* ${date}\n\n¡Quedamos atentos para confirmar!`;

        const whatsappLink = createWhatsAppLink(clientId, messageText);

        card.innerHTML = `
            <div class="info">
                <h3>${service} de ${subject}</h3>
                <p><strong>Cliente:</strong> ${clientId}</p>
                <p><strong>Fecha:</strong> ${date}</p>
            </div>
            <a href="${whatsappLink}" target="_blank" class="whatsapp-btn">
                Contactar (Enviar Agenda)
            </a>
        `;
        container.appendChild(card);
    });
}

/**
 * Carga y renderiza los clientes de la tabla 'chats'
 */
async function loadChats() {
    const container = document.getElementById("chats-container");
    container.innerHTML = `<div class="loading">Cargando clientes...</div>`;

    const { data: chats, error } = await supabaseClient
        .from('chats')
        .select('user_id, history') // Selecciona el ID y el historial
        .order('user_id', { ascending: true });

    if (error) {
        console.error("Error al cargar chats:", error);
        container.innerHTML = `<p>Error al cargar los chats: ${error.message}</p>`;
        return;
    }

    if (chats.length === 0) {
        container.innerHTML = `<p>No hay historiales de chat guardados.</p>`;
        return;
    }

    container.innerHTML = ""; // Limpiar el "Cargando..."
    
    chats.forEach(chat => {
        const card = document.createElement("div");
        card.className = "admin-card";
        const clientId = chat.user_id;
        const messageCount = chat.history ? chat.history.length : 0;

        // Mensaje genérico para contactar sobre un chat
        const messageText = `¡Hola! Te contacto desde EasyClass sobre tu consulta en nuestro chat.`;
        const whatsappLink = createWhatsAppLink(clientId, messageText);

        card.innerHTML = `
            <div class="info">
                <h3>Cliente: ${clientId}</h3>
                <p>${messageCount} mensajes en el historial.</p>
            </div>
            <a href="${whatsappLink}" target="_blank" class="whatsapp-btn">
                Contactar Cliente
            </a>
        `;
        container.appendChild(card);
    });
}

/**
 * Utilidad para crear el enlace de WhatsApp
 * @param {string} phone - El número de teléfono (ej: "57304...")
 * @param {string} message - El texto a pre-rellenar
 */
function createWhatsAppLink(phone, message) {
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${phone}?text=${encodedMessage}`;
}