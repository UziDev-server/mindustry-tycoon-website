async function login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const statusEl = document.getElementById('auth-status');

    if (!email || !password) {
        statusEl.className = 'text-sm text-center mt-2 text-yellow-400';
        statusEl.textContent = 'Email dan password wajib diisi.';
        return;
    }

    statusEl.className = 'text-sm text-center mt-2 text-blue-400';
    statusEl.textContent = 'Memproses login...';

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    
    if (error) {
        statusEl.className = 'text-sm text-center mt-2 text-red-400';
        statusEl.textContent = 'Login gagal: ' + error.message;
        return;
    }

    await checkAdmin();
}

async function logout() {
    await supabaseClient.auth.signOut();
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('admin-controls').classList.add('hidden');
    document.getElementById('auth-status').textContent = '';
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
}

async function checkAdmin() {
    const statusEl = document.getElementById('auth-status');
    const { data: { user } } = await supabaseClient.auth.getUser();
    
    if (!user) {
        statusEl.className = 'text-sm text-center mt-2 text-red-400';
        statusEl.textContent = 'Sesi tidak ditemukan.';
        return;
    }

    const { data, error } = await supabaseClient
        .from('admins')
        .select('*')
        .eq('user_id', user.id)
        .single();

    if (error || !data) {
        statusEl.className = 'text-sm text-center mt-2 text-red-400';
        statusEl.textContent = 'Akses ditolak: Akun ini bukan admin.';
        await supabaseClient.auth.signOut();
        return;
    }

    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('admin-controls').classList.remove('hidden');
    document.getElementById('admin-email').textContent = user.email;
}

async function forceWipe() {
    const actionStatus = document.getElementById('action-status');
    if (!confirm('Yakin ingin melakukan wipe paksa server?')) return;

    actionStatus.className = 'text-sm text-center text-blue-400';
    actionStatus.textContent = 'Mengirim perintah wipe...';

    const { error } = await supabaseClient
        .from('server_state')
        .update({ current_wipe_cycle: supabase.literal('current_wipe_cycle + 1') })
        .eq('id', 1);

    if (error) {
        actionStatus.className = 'text-sm text-center text-red-400';
        actionStatus.textContent = 'Gagal melakukan wipe: ' + error.message;
        return;
    }

    actionStatus.className = 'text-sm text-center text-green-400';
    actionStatus.textContent = 'Wipe server berhasil dipicu!';
}

async function loadPlayers() {
    const listEl = document.getElementById('player-list');
    listEl.innerHTML = '<p class="text-gray-400">Memuat data player...</p>';

    const { data, error } = await supabaseClient
        .from('players')
        .select('mindustry_uuid, username, created_at')
        .order('created_at', { ascending: false })
        .limit(10);

    if (error || !data || data.length === 0) {
        listEl.innerHTML = '<p class="text-gray-400">Tidak ada player ditemukan.</p>';
        return;
    }

    listEl.innerHTML = data.map(p => `
        <div class="bg-gray-900 p-2 rounded flex justify-between items-center border border-gray-700/50">
            <span>${p.username} <span class="text-xs text-gray-500 font-mono">(${p.mindustry_uuid.substring(0, 8)}...)</span></span>
            <span class="text-xs text-gray-400">${new Date(p.created_at).toLocaleDateString()}</span>
        </div>
    `).join('');
}

checkAdmin();
