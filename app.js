// ========================================
// KONFIGURASI SUPABASE
// ========================================
// ✅ SUDAH DIKONFIGURASI!
const SUPABASE_URL = 'https://lbrpvvykarooxrzdqbpd.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxicnB2dnlrYXJvb3hyemRxYnBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwNTQ3OTAsImV4cCI6MjA5NjYzMDc5MH0.-Xtmzx1A-UzvhQk9pjtzwnKzyeewJvLT3_tB4MJnppA';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// State
let isOnline = false;
let updateInterval = null;

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

async function initApp() {
    try {
        // Test connection
        const { data, error } = await supabase
            .from('device_config')
            .select('*')
            .eq('id', 1)
            .single();

        if (error) throw error;

        isOnline = true;
        document.getElementById('loading').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        
        // Load initial data
        updateUI(data);
        
        // Start realtime updates
        startRealtimeUpdates();
        
        // Setup event listeners
        setupEventListeners();
        
        // Update clock
        setInterval(updateClock, 1000);
        updateClock();
        
    } catch (error) {
        console.error('Connection error:', error);
        showError('Gagal terhubung ke Supabase. Periksa SUPABASE_URL dan SUPABASE_KEY di app.js');
        document.getElementById('connection-status').textContent = '🔴 Offline';
        document.getElementById('connection-status').className = 'status-badge offline';
    }
}

// ========================================
// REALTIME UPDATES
// ========================================
function startRealtimeUpdates() {
    // Subscribe to database changes
    const channel = supabase
        .channel('device_config_changes')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'device_config',
                filter: 'id=eq.1'
            },
            (payload) => {
                console.log('Realtime update:', payload);
                if (payload.new) {
                    updateUI(payload.new);
                }
            }
        )
        .subscribe();
    
    // Fallback: Poll every 5 seconds
    updateInterval = setInterval(fetchStatus, 5000);
}

async function fetchStatus() {
    try {
        const { data, error } = await supabase
            .from('device_config')
            .select('*')
            .eq('id', 1)
            .single();

        if (error) throw error;
        
        updateUI(data);
        
        if (!isOnline) {
            isOnline = true;
            document.getElementById('connection-status').textContent = '🟢 Online';
            document.getElementById('connection-status').className = 'status-badge online';
        }
    } catch (error) {
        console.error('Fetch error:', error);
        if (isOnline) {
            isOnline = false;
            document.getElementById('connection-status').textContent = '🔴 Offline';
            document.getElementById('connection-status').className = 'status-badge offline';
        }
    }
}

// ========================================
// UI UPDATE
// ========================================
function updateUI(data) {
    // Status
    document.getElementById('status').textContent = data.status_sistem || 'Standby';
    
    // Pompa
    const pompaEl = document.getElementById('pompa');
    pompaEl.textContent = data.pompa_on ? 'ON' : 'OFF';
    pompaEl.className = 'value ' + (data.pompa_on ? 'on' : 'off');
    
    // Jadwal
    document.getElementById('pagi').textContent = 
        `${String(data.pagi_jam).padStart(2, '0')}:${String(data.pagi_menit).padStart(2, '0')}`;
    document.getElementById('sore').textContent = 
        `${String(data.sore_jam).padStart(2, '0')}:${String(data.sore_menit).padStart(2, '0')}`;
    
    // Durasi
    document.getElementById('durasi').textContent = data.durasi + ' detik';
    
    // Terakhir siram
    document.getElementById('terakhir').textContent = data.terakhir_siram || '-';
    
    // Update form values
    document.getElementById('pagi_time').value = 
        `${String(data.pagi_jam).padStart(2, '0')}:${String(data.pagi_menit).padStart(2, '0')}`;
    document.getElementById('sore_time').value = 
        `${String(data.sore_jam).padStart(2, '0')}:${String(data.sore_menit).padStart(2, '0')}`;
    document.getElementById('durasi_input').value = data.durasi;
}

function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    document.getElementById('current-time').textContent = timeString;
}

// ========================================
// EVENT HANDLERS
// ========================================
function setupEventListeners() {
    // Save config
    document.getElementById('config-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveConfig();
    });
    
    // Water now
    document.getElementById('water-btn').addEventListener('click', async () => {
        await triggerWatering();
    });
    
    // Stop
    document.getElementById('stop-btn').addEventListener('click', async () => {
        await stopWatering();
    });
}

// ========================================
// API FUNCTIONS
// ========================================
async function saveConfig() {
    const saveBtn = document.getElementById('save-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = '⏳ Menyimpan...';
    
    try {
        const pagiTime = document.getElementById('pagi_time').value.split(':');
        const soreTime = document.getElementById('sore_time').value.split(':');
        const durasi = parseInt(document.getElementById('durasi_input').value);
        
        const { error } = await supabase
            .from('device_config')
            .update({
                pagi_jam: parseInt(pagiTime[0]),
                pagi_menit: parseInt(pagiTime[1]),
                sore_jam: parseInt(soreTime[0]),
                sore_menit: parseInt(soreTime[1]),
                durasi: durasi
            })
            .eq('id', 1);
        
        if (error) throw error;
        
        showSuccess('✓ Konfigurasi berhasil disimpan!');
        
    } catch (error) {
        console.error('Save error:', error);
        showError('✗ Gagal menyimpan konfigurasi: ' + error.message);
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = '💾 Simpan Pengaturan';
    }
}

async function triggerWatering() {
    const waterBtn = document.getElementById('water-btn');
    waterBtn.disabled = true;
    waterBtn.textContent = '⏳ Memulai...';
    
    try {
        // Set manual_trigger to true
        const { error } = await supabase
            .from('device_config')
            .update({ manual_trigger: true })
            .eq('id', 1);
        
        if (error) throw error;
        
        showSuccess('💧 Penyiraman manual dimulai!');
        
        // Reset button after 2 seconds
        setTimeout(() => {
            waterBtn.disabled = false;
            waterBtn.textContent = '💧 Siram Sekarang';
        }, 2000);
        
    } catch (error) {
        console.error('Water error:', error);
        showError('✗ Gagal memulai penyiraman: ' + error.message);
        waterBtn.disabled = false;
        waterBtn.textContent = '💧 Siram Sekarang';
    }
}

async function stopWatering() {
    const stopBtn = document.getElementById('stop-btn');
    stopBtn.disabled = true;
    stopBtn.textContent = '⏳ Menghentikan...';
    
    try {
        // Set pompa_on to false dan manual_trigger to false
        const { error } = await supabase
            .from('device_config')
            .update({ 
                pompa_on: false,
                manual_trigger: false,
                status_sistem: 'Standby'
            })
            .eq('id', 1);
        
        if (error) throw error;
        
        showSuccess('🛑 Pompa dihentikan!');
        
        setTimeout(() => {
            stopBtn.disabled = false;
            stopBtn.textContent = '🛑 Stop Darurat';
        }, 2000);
        
    } catch (error) {
        console.error('Stop error:', error);
        showError('✗ Gagal menghentikan pompa: ' + error.message);
        stopBtn.disabled = false;
        stopBtn.textContent = '🛑 Stop Darurat';
    }
}

// ========================================
// HELPER FUNCTIONS
// ========================================
function showSuccess(message) {
    showAlert(message, 'success');
}

function showError(message) {
    showAlert(message, 'error');
}

function showAlert(message, type) {
    const container = document.getElementById('alert-container');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    container.innerHTML = '';
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

// ========================================
// CLEANUP
// ========================================
window.addEventListener('beforeunload', () => {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
});
