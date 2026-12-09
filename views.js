window.DeskmateViews = (() => {
  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function fmtHoursMinutes(totalMinutes) {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}h ${m}m`;
  }

  function getGreeting() {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function getActiveRoom(state) {
    return state.rooms.find((r) => r.id === state.activeRoomId) || state.rooms[0];
  }

  /* =========================================================
     1. DASHBOARD VIEW
     ========================================================= */
  function renderDashboard(state, uiState) {
    const activeRoom = getActiveRoom(state);
    const completedGoals = state.goals.filter((g) => g.done).length;
    const goalPct = state.goals.length ? Math.round((completedGoals / state.goals.length) * 100) : 0;
    const weekKey = uiState.weeklyFilter || 'This Week';

    return `
      <!-- Top Greeting & Hero Banner -->
      <div class="dash-hero-row">
        <div class="dash-greeting">
          <h1>${getGreeting()}, ${escapeHtml(state.user.username)} 👋</h1>
          <p>Ready to make today productive?</p>
          <div class="dash-cta-group">
            <button class="btn-primary" data-action="start-focus">▶ Start Focus</button>
            <button class="btn-outline" data-nav="explore">👥 Join a Room</button>
            <button class="btn-outline" data-nav="video-call">📹 Video Call</button>
          </div>
        </div>

        <div class="hero-banner">
          <div class="hero-banner-text">
            <h2>Study Smart.<br/>Achieve More.</h2>
            <span>Synchronized peer rooms • Zero distractions</span>
          </div>
          <div class="hero-banner-art">
            ${DeskmateCharts.renderHeroStudentSvg()}
          </div>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon purple">🕒</div>
            <div class="kpi-meta">
              <div class="kpi-label">Focus Time</div>
              <div class="kpi-value-row">
                <span class="kpi-value">${fmtHoursMinutes(state.user.focusMinutesToday)}</span>
                <span class="kpi-trend">↑ 12%</span>
              </div>
            </div>
          </div>
          ${DeskmateCharts.renderSparkline('#6324e6', [18, 22, 20, 29, 26, 36])}
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon green">✅</div>
            <div class="kpi-meta">
              <div class="kpi-label">Sessions</div>
              <div class="kpi-value-row">
                <span class="kpi-value">${state.user.sessionsToday}</span>
                <span class="kpi-trend">↑ 20%</span>
              </div>
            </div>
          </div>
          ${DeskmateCharts.renderSparkline('#10b981', [2, 4, 3, 5, 4, 6])}
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon amber">🔥</div>
            <div class="kpi-meta">
              <div class="kpi-label">Current Streak</div>
              <div class="kpi-value-row">
                <span class="kpi-value">${state.user.streakDays} days</span>
                <span class="kpi-trend">↑ 1 day</span>
              </div>
            </div>
          </div>
          ${DeskmateCharts.renderSparkline('#f59e0b', [2, 3, 4, 5, 6, 7])}
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon indigo">🎯</div>
            <div class="kpi-meta">
              <div class="kpi-label">Daily Goal</div>
              <div class="kpi-value-row">
                <span class="kpi-value">${Math.max(state.user.dailyGoalPct, goalPct)}%</span>
              </div>
            </div>
          </div>
          <div class="kpi-progress-track">
            <div class="kpi-progress-fill" style="width: ${Math.max(state.user.dailyGoalPct, goalPct)}%"></div>
          </div>
        </div>
      </div>

      <!-- Middle Row: Weekly Focus | Continue Studying | Today's Goals -->
      <div class="dash-mid-grid">
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">📊 Your Weekly Focus</h3>
            <select id="weekly-filter-select" class="chip-btn" style="padding:5px 10px;">
              <option value="This Week" ${weekKey === 'This Week' ? 'selected' : ''}>This Week</option>
              <option value="Last Week" ${weekKey === 'Last Week' ? 'selected' : ''}>Last Week</option>
            </select>
          </div>
          ${DeskmateCharts.renderWeeklyBarChart(state.weeklyFocus[weekKey])}
        </div>

        <div class="continue-card">
          <div>
            <div class="card-title-row" style="margin-bottom:6px;">
              <h3 class="card-title" style="color:#fff;">▶ Continue Studying</h3>
            </div>
            <div class="continue-room-row">
              <div class="subject-badge-lg">${escapeHtml(activeRoom.icon)}</div>
              <div>
                <strong style="font-size:16px;">${escapeHtml(activeRoom.subject)}</strong>
                <div class="online-pill">
                  <span class="ws-dot"></span>
                  <span>${activeRoom.studentsOnline} students online</span>
                </div>
              </div>
            </div>
          </div>

          <div class="continue-timer-display">
            <div class="continue-clock" id="dash-continue-clock">${fmtClock(state.timer.secondsLeft)}</div>
            <div class="continue-phase">${state.timer.phase === 'focus' ? 'Focus Session' : 'Break Cycle'}</div>
          </div>

          <button class="btn-white-pill" data-action="resume-session">Resume Session →</button>
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">🎯 Today's Goals</h3>
            <button class="btn-outline btn-sm" data-action="open-add-goal">+ Add</button>
          </div>

          <div class="goal-list">
            ${state.goals.slice(0, 4).map((g) => `
              <label class="goal-item ${g.done ? 'done' : ''}">
                <input type="checkbox" data-toggle-goal="${g.id}" ${g.done ? 'checked' : ''} />
                <span>${escapeHtml(g.text)}</span>
              </label>
            `).join('')}
          </div>

          <div class="goals-footer-progress">
            <div class="kpi-progress-track">
              <div class="kpi-progress-fill" style="width: ${goalPct}%"></div>
            </div>
            <span class="goals-count">${completedGoals} / ${state.goals.length}</span>
          </div>
        </div>
      </div>

      <!-- Bottom Row: Popular Study Rooms | Study Analytics | Upcoming Study Plan -->
      <div class="dash-bot-grid">
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">⭐ Popular Study Rooms</h3>
            <button class="link-btn" data-nav="explore">View All →</button>
          </div>
          <div class="room-mini-list">
            ${state.rooms.slice(0, 3).map((room) => `
              <div class="room-mini-row">
                <div class="room-mini-left">
                  <div class="room-icon-box" style="background:${room.bg}; color:${room.color};">${escapeHtml(room.icon)}</div>
                  <div class="room-mini-info">
                    <strong>${escapeHtml(room.subject)}</strong>
                    <small>${room.studentsOnline} students • Active now</small>
                  </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="live-pill">Live</span>
                  <button class="btn-primary btn-sm" data-join-room="${room.id}">Join</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">📈 Your Study Analytics</h3>
            <span class="meta-pill">This Month</span>
          </div>
          <div class="analytics-donut-wrap">
            ${DeskmateCharts.renderDonutChart(68)}
            <div class="analytics-legend">
              <div class="legend-item">
                <span><span class="legend-dot" style="background:#6324e6;"></span>Focus Time</span>
                <strong>32h</strong>
              </div>
              <div class="legend-item">
                <span><span class="legend-dot" style="background:#38bdf8;"></span>Break Time</span>
                <strong>14h</strong>
              </div>
              <div class="progress-callout">
                <span>🏆</span>
                <div><strong>Great Progress!</strong><br/>Keep going to reach your goal!</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">📅 Upcoming Study Plan</h3>
            <button class="link-btn" data-nav="goals">Manage →</button>
          </div>
          <div class="plan-list">
            ${state.upcomingPlan.map((p) => `
              <div class="plan-item">
                <span class="plan-dot"></span>
                <div>
                  <small>${escapeHtml(p.time)}</small>
                  <strong>${escapeHtml(p.title)}</strong>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================
     2. EXPLORE ROOMS VIEW
     ========================================================= */
  function renderExplore(state, uiState) {
    const subjects = ['All', 'Java Programming', 'Python', 'Operating Systems', 'Cloud Computing', 'DBMS'];
    const selectedSubject = uiState.subjectFilter || 'All';
    const q = (uiState.searchQuery || '').toLowerCase().trim();

    const filtered = state.rooms.filter((r) => {
      const matchesSubj = selectedSubject === 'All' || r.subject === selectedSubject;
      const matchesQuery = !q || r.subject.toLowerCase().includes(q) || r.title.toLowerCase().includes(q) || r.host.toLowerCase().includes(q);
      return matchesSubj && matchesQuery;
    });

    return `
      <div class="page-header-bar">
        <div>
          <h1>Explore Subject Study Rooms</h1>
          <p>Join synchronized public study rooms organized by subject. Display-name-only profiles for privacy.</p>
        </div>
        <button class="btn-primary" data-action="open-create-room">+ Create Study Room</button>
      </div>

      <div class="filter-chips">
        ${subjects.map((s) => `
          <button class="chip-btn ${selectedSubject === s ? 'active' : ''}" data-filter-subject="${s}">${s}</button>
        `).join('')}
      </div>

      <div class="rooms-grid">
        ${filtered.length ? filtered.map((r) => `
          <div class="card room-card">
            <div>
              <div class="room-card-top">
                <div style="display:flex; gap:12px; align-items:center;">
                  <div class="room-icon-box" style="width:46px; height:46px; font-size:20px; background:${r.bg}; color:${r.color};">${escapeHtml(r.icon)}</div>
                  <div>
                    <span class="meta-pill" style="font-size:11px; color:${r.color}; background:${r.bg};">${escapeHtml(r.subject)}</span>
                    <h3 style="font-size:16px; margin-top:5px;">${escapeHtml(r.title)}</h3>
                  </div>
                </div>
                <span class="live-pill">Live</span>
              </div>

              <div class="room-card-meta" style="margin-top:14px;">
                <span class="meta-pill">👥 ${r.studentsOnline} studying</span>
                <span class="meta-pill">⏱️ ${r.cycle}</span>
                <span class="meta-pill">🛡️ Host: ${escapeHtml(r.host)}</span>
                <span class="meta-pill">⏳ TTL: ${r.ttlHours}h</span>
              </div>
            </div>

            <div style="display:flex; gap:10px; align-items:center;">
              <button class="btn-primary" style="flex:1;" data-join-room="${r.id}">Join Shared Timer →</button>
              <button class="btn-outline btn-sm" data-toggle-bookmark="${r.id}" title="Bookmark room">
                ${r.isBookmarked ? '★ Saved' : '☆ Save'}
              </button>
            </div>
          </div>
        `).join('') : `
          <div class="card" style="grid-column:1/-1; text-align:center; padding:42px;">
            <h3>No rooms matched your filter</h3>
            <p style="color:#64748b; margin:6px 0 14px;">Create a new subject room or clear your search query.</p>
            <button class="btn-primary" data-action="open-create-room">+ Create Study Room</button>
          </div>
        `}
      </div>
    `;
  }

  /* =========================================================
     3. MY ROOMS VIEW
     ========================================================= */
  function renderMyRooms(state) {
    const myRooms = state.rooms.filter((r) => r.host === state.user.username || r.isBookmarked);
    return `
      <div class="page-header-bar">
        <div>
          <h1>My Study Rooms</h1>
          <p>Rooms you host (with host mute/remove moderation) and rooms you've saved.</p>
        </div>
        <button class="btn-primary" data-action="open-create-room">+ Create New Room</button>
      </div>

      <div class="rooms-grid">
        ${myRooms.map((r) => {
          const isHost = r.host.toLowerCase() === state.user.username.toLowerCase();
          return `
            <div class="card room-card">
              <div>
                <div class="room-card-top">
                  <div style="display:flex; gap:12px; align-items:center;">
                    <div class="room-icon-box" style="width:44px; height:44px; background:${r.bg}; color:${r.color};">${escapeHtml(r.icon)}</div>
                    <div>
                      <h3>${escapeHtml(r.title)}</h3>
                      <small style="color:#64748b;">${escapeHtml(r.subject)}</small>
                    </div>
                  </div>
                  <span class="meta-pill">${isHost ? '👑 You Host' : '★ Saved'}</span>
                </div>
                <div class="room-card-meta" style="margin-top:12px;">
                  <span class="meta-pill">👥 ${r.studentsOnline} online</span>
                  <span class="meta-pill">🔄 ${r.cycle}</span>
                  <span class="meta-pill">DynamoDB TTL: ${r.ttlHours}h</span>
                </div>
              </div>
              <button class="btn-primary" data-join-room="${r.id}">Enter Room →</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  /* =========================================================
     4. FOCUS TIMER / LIVE STUDY ROOM VIEW
     ========================================================= */
  function renderFocusTimer(state) {
    const room = getActiveRoom(state);
    const pct = state.timer.totalSeconds > 0
      ? ((state.timer.totalSeconds - state.timer.secondsLeft) / state.timer.totalSeconds) * 100
      : 0;
    const radius = 98;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (pct / 100) * circumference;

    const visiblePeers = room.peers.filter((p) => !state.blockedUsers.includes(p.name));
    const amHost = room.host.toLowerCase() === state.user.username.toLowerCase();

    return `
      <div class="page-header-bar">
        <div>
          <h1>Shared Focus Room: ${escapeHtml(room.subject)}</h1>
          <p>${escapeHtml(room.title)} • Synchronized via API Gateway WebSocket</p>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn-primary btn-sm" data-nav="video-call">📹 Open Video Call</button>
          <button class="btn-outline btn-sm" data-nav="explore">Switch Room</button>
          <button class="btn-outline btn-sm" data-action="cycle-25">25/5 Pomodoro</button>
          <button class="btn-outline btn-sm" data-action="cycle-50">50/10 Deep Work</button>
        </div>
      </div>

      <div class="focus-room-grid">
        <!-- Left: Synchronized Pomodoro Timer + Preset Reactions -->
        <div class="timer-stage-card">
          <div class="reaction-float-layer" id="reaction-float-layer"></div>

          <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
            <span class="live-pill">🟢 WebSocket Synced • ${room.studentsOnline} online</span>
            <span class="meta-pill" style="background:rgba(255,255,255,0.14); color:#fff;">Cycle #${state.timer.completedCycles + 1}</span>
          </div>

          <div class="timer-ring-box">
            <svg viewBox="0 0 240 240" width="240" height="240">
              <circle cx="120" cy="120" r="${radius}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="14" />
              <circle id="timer-progress-circle" cx="120" cy="120" r="${radius}" fill="none" stroke="#a855f7" stroke-width="14"
                stroke-linecap="round"
                stroke-dasharray="${circumference.toFixed(1)}"
                stroke-dashoffset="${dashOffset.toFixed(1)}"
                transform="rotate(-90 120 120)" />
            </svg>
            <div class="timer-ring-center">
              <div class="timer-big-digits" id="live-timer-digits">${fmtClock(state.timer.secondsLeft)}</div>
              <div class="timer-phase-label" id="live-timer-phase">${state.timer.phase === 'focus' ? 'Focus Session' : 'Break Time'}</div>
            </div>
          </div>

          <div class="timer-controls">
            <button class="btn-white-pill" style="width:auto; padding:11px 26px;" data-action="toggle-timer">
              ${state.timer.running ? '⏸ Pause Shared Timer' : '▶ Start Shared Timer'}
            </button>
            <button class="reaction-btn" data-action="reset-timer">↺ Reset</button>
            <button class="reaction-btn" data-action="skip-phase">⏭ Switch Focus/Break</button>
          </div>

          <div style="font-size:12px; color:#ddd6fe; margin-bottom:8px;">
            Preset Supportive Reactions (replaces free-text chat for distraction-free safety):
          </div>
          <div class="preset-reactions-bar">
            ${state.presetReactions.map((rx) => `
              <button class="reaction-btn" data-send-reaction="${escapeHtml(rx)}">${escapeHtml(rx)}</button>
            `).join('')}
          </div>
        </div>

        <!-- Right: Online Peers & Moderation + Session Goals -->
        <div style="display:flex; flex-direction:column; gap:18px;">
          <div class="card">
            <div class="card-title-row">
              <h3 class="card-title">👥 Online Peers (${visiblePeers.length})</h3>
              <span class="meta-pill">Display-Name-Only</span>
            </div>
            <div class="peer-list">
              ${visiblePeers.map((peer) => `
                <div class="peer-row">
                  <div class="peer-left">
                    <div class="peer-avatar">${escapeHtml(peer.name.charAt(0).toUpperCase())}</div>
                    <div>
                      <strong style="font-size:13.5px;">
                        ${escapeHtml(peer.name)} ${peer.isHost ? '👑' : ''} ${peer.muted ? '🔇' : ''}
                      </strong>
                      <div style="font-size:11.5px; color:#64748b;">
                        ${escapeHtml(peer.status)} • ${escapeHtml(peer.goal)}
                      </div>
                    </div>
                  </div>
                  ${peer.name !== state.user.username ? `
                    <div class="peer-actions">
                      ${amHost ? `<button class="icon-mini-btn" data-mute-peer="${escapeHtml(peer.name)}" title="Host mute">${peer.muted ? 'Unmute' : 'Mute'}</button>` : ''}
                      ${amHost ? `<button class="icon-mini-btn" data-remove-peer="${escapeHtml(peer.name)}" title="Host remove">Remove</button>` : ''}
                      <button class="icon-mini-btn" data-report-peer="${escapeHtml(peer.name)}" title="Report user">Report</button>
                      <button class="icon-mini-btn" data-block-peer="${escapeHtml(peer.name)}" title="Block user">Block</button>
                    </div>
                  ` : `<span class="live-pill">You</span>`}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-title-row">
              <h3 class="card-title">💬 Recent Room Reactions</h3>
            </div>
            <div style="display:flex; flex-direction:column; gap:7px; max-height:140px; overflow-y:auto;">
              ${state.reactionLog.slice(0, 6).map((item) => `
                <div style="display:flex; justify-content:space-between; font-size:12.5px; padding:6px 10px; background:#f8fafc; border-radius:8px;">
                  <span><strong>${escapeHtml(item.sender)}:</strong> ${escapeHtml(item.text)}</span>
                  <small style="color:#94a3b8;">${escapeHtml(item.time)}</small>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-title-row">
              <h3 class="card-title">🎯 Session Goals</h3>
              <button class="btn-outline btn-sm" data-action="open-add-goal">+ Add</button>
            </div>
            <div class="goal-list">
              ${state.goals.map((g) => `
                <label class="goal-item ${g.done ? 'done' : ''}">
                  <input type="checkbox" data-toggle-goal="${g.id}" ${g.done ? 'checked' : ''} />
                  <span>${escapeHtml(g.text)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================
     5. MY GOALS VIEW
     ========================================================= */
  function renderGoals(state, uiState) {
    const filter = uiState.goalFilter || 'all';
    const items = state.goals.filter((g) => {
      if (filter === 'active') return !g.done;
      if (filter === 'done') return g.done;
      return true;
    });
    const doneCount = state.goals.filter((g) => g.done).length;

    return `
      <div class="page-header-bar">
        <div>
          <h1>My Study Goals</h1>
          <p>Set clear session goals and track completion across subjects.</p>
        </div>
        <button class="btn-primary" data-action="open-add-goal">+ Add New Goal</button>
      </div>

      <div class="filter-chips">
        <button class="chip-btn ${filter === 'all' ? 'active' : ''}" data-goal-filter="all">All (${state.goals.length})</button>
        <button class="chip-btn ${filter === 'active' ? 'active' : ''}" data-goal-filter="active">Active (${state.goals.length - doneCount})</button>
        <button class="chip-btn ${filter === 'done' ? 'active' : ''}" data-goal-filter="done">Completed (${doneCount})</button>
      </div>

      <div class="card">
        <div class="goal-list">
          ${items.map((g) => `
            <div class="goal-item ${g.done ? 'done' : ''}" style="justify-content:space-between;">
              <label style="display:flex; align-items:center; gap:10px; cursor:pointer; flex:1;">
                <input type="checkbox" data-toggle-goal="${g.id}" ${g.done ? 'checked' : ''} />
                <span>${escapeHtml(g.text)}</span>
              </label>
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="meta-pill">${escapeHtml(g.subject || 'General')}</span>
                <button class="icon-mini-btn" data-delete-goal="${g.id}">✕</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* =========================================================
     6. ANALYTICS VIEW
     ========================================================= */
  function renderAnalytics(state) {
    const subjects = [
      { name: 'Java Programming', hrs: 14.5, pct: 82, color: '#6324e6' },
      { name: 'Cloud Computing', hrs: 8.2, pct: 58, color: '#0284c7' },
      { name: 'DBMS', hrs: 6.0, pct: 46, color: '#0d9488' },
      { name: 'Operating Systems', hrs: 3.3, pct: 30, color: '#ea580c' }
    ];

    return `
      <div class="page-header-bar">
        <div>
          <h1>Focus Analytics</h1>
          <p>Evaluate consistency through session length, streaks, and goal completion.</p>
        </div>
        <span class="meta-pill">Total This Month: 32h Focus • 14h Break</span>
      </div>

      <div class="dash-mid-grid" style="grid-template-columns: 1.4fr 1fr;">
        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">📊 Weekly Focus Distribution</h3>
          </div>
          ${DeskmateCharts.renderWeeklyBarChart(state.weeklyFocus['This Week'])}
        </div>

        <div class="card">
          <div class="card-title-row">
            <h3 class="card-title">🎯 Monthly Goal Completion</h3>
          </div>
          <div class="analytics-donut-wrap">
            ${DeskmateCharts.renderDonutChart(68)}
            <div class="analytics-legend">
              <div class="legend-item"><span>Focus Hours</span><strong>32h</strong></div>
              <div class="legend-item"><span>Break Hours</span><strong>14h</strong></div>
              <div class="legend-item"><span>Completed Sessions</span><strong>42</strong></div>
              <div class="legend-item"><span>Avg Session</span><strong>45 min</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3 class="card-title">📚 Time Spent by Subject</h3>
        </div>
        <div style="display:flex; flex-direction:column; gap:14px;">
          ${subjects.map((s) => `
            <div>
              <div style="display:flex; justify-content:space-between; font-size:13.5px; font-weight:700; margin-bottom:5px;">
                <span>${s.name}</span>
                <span>${s.hrs} hrs</span>
              </div>
              <div class="kpi-progress-track">
                <div class="kpi-progress-fill" style="width:${s.pct}%; background:${s.color};"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* =========================================================
     7. STUDY HISTORY VIEW
     ========================================================= */
  function renderHistory(state) {
    return `
      <div class="page-header-bar">
        <div>
          <h1>Study Session History</h1>
          <p>Stored via AWS DynamoDB session history records.</p>
        </div>
        <button class="btn-outline" data-action="export-history">⬇ Export CSV</button>
      </div>

      <div class="card" style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Subject</th>
              <th>Study Room</th>
              <th>Duration</th>
              <th>Goals</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${state.history.map((h) => `
              <tr>
                <td>${escapeHtml(h.date)}</td>
                <td><strong>${escapeHtml(h.subject)}</strong></td>
                <td>${escapeHtml(h.room)}</td>
                <td>${escapeHtml(h.duration)}</td>
                <td>${escapeHtml(h.goalsDone)}</td>
                <td><span class="live-pill">${escapeHtml(h.status)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  /* =========================================================
     8. ACHIEVEMENTS VIEW
     ========================================================= */
  function renderAchievements(state) {
    return `
      <div class="page-header-bar">
        <div>
          <h1>Achievements &amp; Focus Milestones</h1>
          <p>Build consistent study habits and unlock peer milestones.</p>
        </div>
      </div>

      <div class="badges-grid">
        ${state.achievements.map((a) => `
          <div class="card badge-card ${a.unlocked ? '' : 'locked'}">
            <div class="badge-emoji">${a.emoji}</div>
            <h3 style="font-size:15.5px; margin-bottom:5px;">${escapeHtml(a.title)}</h3>
            <p style="font-size:12.5px; color:#64748b; margin-bottom:14px;">${escapeHtml(a.desc)}</p>
            <div class="kpi-progress-track">
              <div class="kpi-progress-fill" style="width:${a.progress}%;"></div>
            </div>
            <div style="margin-top:8px; font-size:12px; font-weight:700; color:${a.unlocked ? '#059669' : '#64748b'};">
              ${a.unlocked ? '✓ Unlocked' : `${a.progress}% Progress`}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* =========================================================
     9. AI STUDY ASSISTANT VIEW
     ========================================================= */
  function renderAssistant(state, uiState) {
    const messages = uiState.aiMessages || [];
    return `
      <div class="page-header-bar">
        <div>
          <h1>AI Study Assistant</h1>
          <p>Break down any subject into Pomodoro goals and add them directly to your study list.</p>
        </div>
        <div class="filter-chips">
          <button class="chip-btn" data-ai-prompt="Plan a 2-hour Java DSA Pomodoro session">Java DSA Plan</button>
          <button class="chip-btn" data-ai-prompt="Create DBMS exam revision goals">DBMS Revision</button>
          <button class="chip-btn" data-ai-prompt="Summarize AWS Serverless architecture for viva">AWS Viva Prep</button>
        </div>
      </div>

      <div class="card">
        <div class="ai-chat-box" id="ai-chat-box">
          ${messages.map((m, idx) => `
            <div class="ai-msg ${m.role}">
              <div>${m.html}</div>
              ${m.suggestedGoal ? `
                <button class="btn-outline btn-sm" style="margin-top:8px;" data-add-ai-goal="${escapeHtml(m.suggestedGoal)}">
                  + Add "${escapeHtml(m.suggestedGoal)}" to Today's Goals
                </button>
              ` : ''}
            </div>
          `).join('')}
        </div>

        <form id="ai-chat-form" style="display:flex; gap:10px; margin-top:14px;">
          <input id="ai-chat-input" type="text" placeholder="Ask for a Pomodoro study plan, topic breakdown, or revision tips..."
            style="flex:1; padding:12px 14px; border:1.5px solid #cbd5e1; border-radius:12px; font-family:inherit; font-size:13.5px;" required />
          <button type="submit" class="btn-primary">Ask Assistant →</button>
        </form>
      </div>
    `;
  }

  /* =========================================================
     10. SETTINGS & ARCHITECTURE INFO VIEW
     ========================================================= */
  function renderSettings(state) {
    return `
      <div class="page-header-bar">
        <div>
          <h1>Settings &amp; Serverless Architecture</h1>
          <p>Manage your display-name-only profile, timer cycles, and privacy controls.</p>
        </div>
      </div>

      <div class="dash-mid-grid" style="grid-template-columns: 1fr 1fr;">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;">👤 Display-Name-Only Profile</h3>
          <form id="settings-profile-form" class="modal-form">
            <div>
              <label style="font-size:12.5px; font-weight:700;">Public Display Name</label>
              <input id="set-username" type="text" value="${escapeHtml(state.user.username)}" required />
            </div>
            <div>
              <label style="font-size:12.5px; font-weight:700;">Primary Subject</label>
              <select id="set-subject">
                ${['Java Programming', 'Python', 'Operating Systems', 'Cloud Computing', 'DBMS'].map((s) => `
                  <option value="${s}" ${state.user.primarySubject === s ? 'selected' : ''}>${s}</option>
                `).join('')}
              </select>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div>
                <label style="font-size:12.5px; font-weight:700;">Focus (min)</label>
                <input id="set-focus-min" type="number" min="10" max="90" value="${state.user.focusDurationMin}" />
              </div>
              <div>
                <label style="font-size:12.5px; font-weight:700;">Break (min)</label>
                <input id="set-break-min" type="number" min="3" max="30" value="${state.user.breakDurationMin}" />
              </div>
            </div>
            <button type="submit" class="btn-primary">Save Preferences</button>
          </form>

          <div style="margin-top:18px; border-top:1px solid #e2e8f0; padding-top:14px;">
            <strong style="font-size:13px;">Blocked Users (${state.blockedUsers.length})</strong>
            <div style="margin-top:8px; display:flex; flex-wrap:wrap; gap:8px;">
              ${state.blockedUsers.length
                ? state.blockedUsers.map((u) => `<button class="chip-btn" data-unblock-user="${escapeHtml(u)}">${escapeHtml(u)} ✕ Unblock</button>`).join('')
                : '<span style="font-size:12.5px; color:#64748b;">No blocked participants.</span>'}
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:14px;">☁️ Deskmate Serverless Architecture &amp; Team</h3>
          <div style="display:flex; flex-direction:column; gap:10px; font-size:13px; color:#334155; line-height:1.55;">
            <div class="room-mini-row">
              <span><strong>API Gateway WebSocket</strong><br/><small>Synchronizes shared Pomodoro timers &amp; live room presence</small></span>
              <span class="live-pill">Active</span>
            </div>
            <div class="room-mini-row">
              <span><strong>AWS Lambda</strong><br/><small>Serverless room logic, goal updates &amp; preset reactions</small></span>
              <span class="live-pill">Active</span>
            </div>
            <div class="room-mini-row">
              <span><strong>Amazon DynamoDB + TTL</strong><br/><small>Stores subjects, rooms, session history &amp; auto-expires inactive rooms</small></span>
              <span class="live-pill">TTL On</span>
            </div>
            <div class="room-mini-row">
              <span><strong>Amazon Cognito</strong><br/><small>Manages user access with display-name-only public privacy</small></span>
              <span class="live-pill">Secured</span>
            </div>
          </div>

          <div style="margin-top:16px; padding:14px; border-radius:14px; background:#f5f3ff; border:1px solid #ddd6fe;">
            <strong style="font-size:13.5px; color:#4c1d95;">🎓 Final Year Project Team</strong>
            <ul style="margin:8px 0 0 18px; font-size:13px; color:#334155; line-height:1.7;">
              <li><strong>Vinod</strong> — 111724043040</li>
              <li><strong>Harsh</strong> — 111724043027</li>
              <li><strong>Shashi</strong> — 111724043039</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================
     4B. VIDEO CALL VIEW
     ========================================================= */
  function renderVideoCall(state) {
    const room = getActiveRoom(state);
    return `
      <div class="page-header-bar">
        <div>
          <h1>Study Video Call &amp; Screen Share</h1>
          <p>Room: <strong>${escapeHtml(room.title)}</strong> (${escapeHtml(room.subject)}) • Live WebRTC Camera, Audio &amp; Screen Share</p>
        </div>
        <div style="display:flex; gap:10px;">
          <button class="btn-outline btn-sm" data-nav="focus-timer">⏱️ Back to Focus Timer</button>
          <button class="btn-outline btn-sm" data-nav="explore">Switch Room</button>
        </div>
      </div>

      ${DeskmateVideoCall.renderVideoStage(state, escapeHtml)}
    `;
  }

  return {
    fmtClock,
    renderDashboard,
    renderExplore,
    renderMyRooms,
    renderFocusTimer,
    renderVideoCall,
    renderGoals,
    renderAnalytics,
    renderHistory,
    renderAchievements,
    renderAssistant,
    renderSettings,
    escapeHtml
  };
})();
