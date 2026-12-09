(() => {
  const state = DeskmateData.loadState();

  const uiState = {
    weeklyFilter: 'This Week',
    subjectFilter: 'All',
    goalFilter: 'all',
    searchQuery: '',
    aiMessages: [
      {
        role: 'bot',
        html: 'Hi! I am your <strong>Deskmate AI Study Assistant</strong>. Ask me to break down a subject into 25-minute Pomodoro goals or help you prep for your AWS Serverless viva!',
        suggestedGoal: 'Complete 2 Java Graph BFS Pomodoros'
      }
    ]
  };

  let timerInterval = null;

  function persist() {
    DeskmateData.saveState(state);
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function updateHeaderAndSidebar() {
    const initial = (state.user.username || 'S').charAt(0).toUpperCase();
    const avatar = document.getElementById('header-avatar');
    const hName = document.getElementById('header-username');
    const pName = document.getElementById('popover-username');
    const streakEl = document.getElementById('sidebar-streak-days');
    const livePill = document.getElementById('sidebar-live-pill');

    if (avatar) avatar.textContent = initial;
    if (hName) hName.textContent = state.user.username;
    if (pName) pName.textContent = state.user.username;
    if (streakEl) streakEl.textContent = `${state.user.streakDays} day`;
    if (livePill) livePill.classList.toggle('hidden', !state.timer.running);

    // Update Notifications badge
    const unreadCount = state.notifications.filter((n) => n.unread).length;
    const badge = document.getElementById('notif-badge');
    if (badge) {
      badge.textContent = unreadCount;
      badge.classList.toggle('hidden', unreadCount === 0);
    }

    const notifList = document.getElementById('notif-list');
    if (notifList) {
      notifList.innerHTML = state.notifications.map((n) => `
        <div class="notif-item ${n.unread ? 'unread' : ''}">
          ${DeskmateViews.escapeHtml(n.text)}
          <small>${DeskmateViews.escapeHtml(n.time)}</small>
        </div>
      `).join('');
    }
  }

  function navigateTo(view) {
    state.activeView = view;
    persist();

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    // Close mobile sidebar if open
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.add('hidden');

    renderCurrentView();
  }

  function renderCurrentView() {
    const container = document.getElementById('view-container');
    if (!container) return;

    const v = state.activeView;
    if (v === 'dashboard') container.innerHTML = DeskmateViews.renderDashboard(state, uiState);
    else if (v === 'explore') container.innerHTML = DeskmateViews.renderExplore(state, uiState);
    else if (v === 'my-rooms') container.innerHTML = DeskmateViews.renderMyRooms(state);
    else if (v === 'focus-timer') container.innerHTML = DeskmateViews.renderFocusTimer(state);
    else if (v === 'video-call') container.innerHTML = DeskmateViews.renderVideoCall(state);
    else if (v === 'goals') container.innerHTML = DeskmateViews.renderGoals(state, uiState);
    else if (v === 'analytics') container.innerHTML = DeskmateViews.renderAnalytics(state);
    else if (v === 'history') container.innerHTML = DeskmateViews.renderHistory(state);
    else if (v === 'achievements') container.innerHTML = DeskmateViews.renderAchievements(state);
    else if (v === 'assistant') container.innerHTML = DeskmateViews.renderAssistant(state, uiState);
    else if (v === 'settings') container.innerHTML = DeskmateViews.renderSettings(state);

    bindViewEvents();
    if (v === 'video-call') DeskmateVideoCall.attachStreams();
  }

  function startTimerLoop() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (!state.timer.running) return;
      state.timer.secondsLeft -= 1;

      if (state.timer.secondsLeft <= 0) {
        if (state.timer.phase === 'focus') {
          state.timer.completedCycles += 1;
          state.user.sessionsToday += 1;
          state.user.focusMinutesToday += state.user.focusDurationMin;
          state.timer.phase = 'break';
          state.timer.totalSeconds = state.user.breakDurationMin * 60;
          state.timer.secondsLeft = state.timer.totalSeconds;
          showToast('Focus cycle complete! Syncing room to Break Time ☕');
        } else {
          state.timer.phase = 'focus';
          state.timer.totalSeconds = state.user.focusDurationMin * 60;
          state.timer.secondsLeft = state.timer.totalSeconds;
          showToast('Break finished! Starting next Focus Session ⏱️');
        }
        persist();
        renderCurrentView();
        return;
      }

      // Live DOM tick without re-rendering whole view
      const clockStr = DeskmateViews.fmtClock(state.timer.secondsLeft);
      const dashClock = document.getElementById('dash-continue-clock');
      const liveDigits = document.getElementById('live-timer-digits');
      const progressCircle = document.getElementById('timer-progress-circle');

      if (dashClock) dashClock.textContent = clockStr;
      if (liveDigits) liveDigits.textContent = clockStr;
      if (progressCircle && state.timer.totalSeconds > 0) {
        const radius = 98;
        const circumference = 2 * Math.PI * radius;
        const pct = ((state.timer.totalSeconds - state.timer.secondsLeft) / state.timer.totalSeconds) * 100;
        const dashOffset = circumference - (pct / 100) * circumference;
        progressCircle.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));
      }
      persist();
    }, 1000);
  }

  function openModal(title, bodyHtml, onMount) {
    const backdrop = document.getElementById('modal-backdrop');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');
    if (onMount) onMount();
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function openAddGoalModal() {
    openModal(
      'Add New Study Goal',
      `
        <form id="modal-goal-form" class="modal-form">
          <div>
            <label style="font-size:12.5px; font-weight:700;">Goal Description</label>
            <input id="new-goal-text" type="text" placeholder="e.g. Solve 5 Dynamic Programming problems" required />
          </div>
          <div>
            <label style="font-size:12.5px; font-weight:700;">Subject Tag</label>
            <select id="new-goal-subject">
              <option value="Java Programming">Java Programming</option>
              <option value="Cloud Computing">Cloud Computing</option>
              <option value="DBMS">DBMS</option>
              <option value="Operating Systems">Operating Systems</option>
              <option value="Python">Python</option>
            </select>
          </div>
          <button type="submit" class="btn-primary">Save Goal</button>
        </form>
      `,
      () => {
        document.getElementById('new-goal-text').focus();
        document.getElementById('modal-goal-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const text = document.getElementById('new-goal-text').value.trim();
          const subject = document.getElementById('new-goal-subject').value;
          if (!text) return;
          state.goals.unshift({ id: `g-${Date.now()}`, text, subject, done: false });
          persist();
          closeModal();
          renderCurrentView();
          showToast('Goal added to your study plan 🎯');
        });
      }
    );
  }

  function openCreateRoomModal() {
    openModal(
      'Create Subject Study Room',
      `
        <form id="modal-room-form" class="modal-form">
          <div>
            <label style="font-size:12.5px; font-weight:700;">Subject</label>
            <select id="new-room-subject">
              <option value="Java Programming">Java Programming</option>
              <option value="Python">Python</option>
              <option value="Operating Systems">Operating Systems</option>
              <option value="Cloud Computing">Cloud Computing</option>
              <option value="DBMS">DBMS</option>
            </select>
          </div>
          <div>
            <label style="font-size:12.5px; font-weight:700;">Room Title</label>
            <input id="new-room-title" type="text" placeholder="e.g. Java Collections & Multithreading" required />
          </div>
          <div>
            <label style="font-size:12.5px; font-weight:700;">Shared Pomodoro Cycle</label>
            <select id="new-room-cycle">
              <option value="25m / 5m">25 min Focus / 5 min Break</option>
              <option value="50m / 10m">50 min Focus / 10 min Break</option>
            </select>
          </div>
          <p style="font-size:12px; color:#64748b;">Inactive rooms automatically expire via DynamoDB TTL after 6 hours.</p>
          <button type="submit" class="btn-primary">Launch Room →</button>
        </form>
      `,
      () => {
        document.getElementById('modal-room-title').focus();
        document.getElementById('modal-room-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const subject = document.getElementById('new-room-subject').value;
          const title = document.getElementById('new-room-title').value.trim();
          const cycle = document.getElementById('new-room-cycle').value;
          if (!title) return;

          const icons = {
            'Java Programming': { icon: '</>', color: '#6324e6', bg: '#ede9fe' },
            'Python': { icon: '🐍', color: '#ca8a04', bg: '#fef9c3' },
            'Operating Systems': { icon: '⚙️', color: '#dc2626', bg: '#fee2e2' },
            'Cloud Computing': { icon: '☁️', color: '#0284c7', bg: '#e0f2fe' },
            'DBMS': { icon: '🗄️', color: '#0d9488', bg: '#ccfbf1' }
          };
          const meta = icons[subject] || icons['Java Programming'];

          const newRoom = {
            id: `room-${Date.now()}`,
            subject,
            title,
            icon: meta.icon,
            color: meta.color,
            bg: meta.bg,
            host: state.user.username,
            studentsOnline: 1,
            phase: 'Focus Session',
            cycle,
            ttlHours: 6,
            isBookmarked: true,
            peers: [
              { id: 'self', name: state.user.username, status: 'Focusing', goal: 'Room Host', isHost: true, muted: false }
            ]
          };

          state.rooms.unshift(newRoom);
          state.activeRoomId = newRoom.id;
          persist();
          closeModal();
          navigateTo('focus-timer');
          showToast(`Created & joined "${title}" 🚀`);
        });
      }
    );
  }

  function openReportModal(peerName) {
    openModal(
      `Report ${peerName}`,
      `
        <form id="modal-report-form" class="modal-form">
          <p style="font-size:13px; color:#475569;">Help keep public study rooms supportive and focused.</p>
          <select id="report-reason">
            <option value="Reaction spam">Excessive preset reaction spam</option>
            <option value="Inappropriate display name">Inappropriate display name</option>
            <option value="Disruptive behavior">Disruptive room behavior</option>
          </select>
          <textarea id="report-notes" rows="3" placeholder="Optional details..."></textarea>
          <button type="submit" class="btn-primary">Submit Report</button>
        </form>
      `,
      () => {
        document.getElementById('modal-report-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const reason = document.getElementById('report-reason').value;
          state.reportedUsers.push({ peerName, reason, at: new Date().toISOString() });
          persist();
          closeModal();
          showToast(`Reported ${peerName} (${reason}). Moderation logged.`);
        });
      }
    );
  }

  function spawnFloatingReaction(text) {
    const layer = document.getElementById('reaction-float-layer');
    if (!layer) return;
    const bubble = document.createElement('div');
    bubble.className = 'floating-reaction';
    bubble.textContent = `${state.user.username}: ${text}`;
    bubble.style.left = `${12 + Math.random() * 62}%`;
    layer.appendChild(bubble);
    setTimeout(() => bubble.remove(), 2600);
  }

  function generateAiReply(promptText) {
    const p = promptText.toLowerCase();
    if (p.includes('aws') || p.includes('serverless') || p.includes('viva')) {
      return {
        html: `<strong>Deskmate AWS Architecture Summary:</strong><br/>1. <strong>API Gateway WebSocket</strong> keeps shared Pomodoro timers &amp; peer presence synchronized.<br/>2. <strong>AWS Lambda</strong> executes stateless room, goal &amp; reaction logic.<br/>3. <strong>DynamoDB + TTL</strong> stores subjects, rooms &amp; session history and auto-deletes inactive rooms.<br/>4. <strong>Amazon Cognito</strong> handles secure display-name-only authentication.`,
        suggestedGoal: 'Review AWS Lambda & DynamoDB TTL flow'
      };
    }
    if (p.includes('dbms') || p.includes('sql')) {
      return {
        html: `<strong>DBMS 2-Cycle Pomodoro Plan:</strong><br/>• <strong>Cycle 1 (25m):</strong> Normalization (1NF to BCNF) &amp; functional dependencies.<br/>• <strong>Cycle 2 (25m):</strong> B+ Trees, Indexing, and ACID transaction isolation levels.`,
        suggestedGoal: 'Revise DBMS BCNF & ACID Properties'
      };
    }
    if (p.includes('java') || p.includes('dsa')) {
      return {
        html: `<strong>Java DSA Pomodoro Breakdown:</strong><br/>• <strong>Cycle 1 (25m):</strong> Implement Graph BFS &amp; DFS using ArrayList adjacency lists.<br/>• <strong>Cycle 2 (25m):</strong> Solve 2 Sliding Window / HashMap medium problems.`,
        suggestedGoal: 'Solve 2 Java Graph BFS/DFS problems'
      };
    }
    return {
      html: `<strong>Smart Focus Plan for "${DeskmateViews.escapeHtml(promptText)}":</strong><br/>Split your study block into two <strong>25-minute Focus Cycles</strong> with a 5-minute break in between. Pick one concrete outcome per cycle and mark it complete in Today's Goals!`,
      suggestedGoal: `Finish 25m focus on ${promptText.slice(0, 32)}`
    };
  }

  function exportHistoryCsv() {
    const rows = [['Date', 'Subject', 'Room', 'Duration', 'Goals', 'Status']];
    state.history.forEach((h) => rows.push([h.date, h.subject, h.room, h.duration, h.goalsDone, h.status]));
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deskmate-study-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported deskmate-study-history.csv ⬇');
  }

  function bindViewEvents() {
    const vc = document.getElementById('view-container');
    if (!vc) return;

    vc.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigateTo(el.dataset.nav));
    });

    vc.querySelectorAll('[data-toggle-goal]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const goal = state.goals.find((g) => g.id === cb.dataset.toggleGoal);
        if (goal) {
          goal.done = cb.checked;
          persist();
          renderCurrentView();
          if (goal.done) showToast(`Goal completed: "${goal.text}" ✅`);
        }
      });
    });

    vc.querySelectorAll('[data-delete-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.goals = state.goals.filter((g) => g.id !== btn.dataset.deleteGoal);
        persist();
        renderCurrentView();
      });
    });

    vc.querySelectorAll('[data-join-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeRoomId = btn.dataset.joinRoom;
        state.timer.running = true;
        persist();
        updateHeaderAndSidebar();
        navigateTo('focus-timer');
        const room = state.rooms.find((r) => r.id === state.activeRoomId);
        showToast(`Joined ${room ? room.subject : 'Study Room'} — Shared timer synced!`);
      });
    });

    vc.querySelectorAll('[data-toggle-bookmark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const room = state.rooms.find((r) => r.id === btn.dataset.toggleBookmark);
        if (room) {
          room.isBookmarked = !room.isBookmarked;
          persist();
          renderCurrentView();
        }
      });
    });

    vc.querySelectorAll('[data-filter-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.subjectFilter = btn.dataset.filterSubject;
        renderCurrentView();
      });
    });

    vc.querySelectorAll('[data-goal-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.goalFilter = btn.dataset.goalFilter;
        renderCurrentView();
      });
    });

    const weeklySelect = document.getElementById('weekly-filter-select');
    if (weeklySelect) {
      weeklySelect.addEventListener('change', () => {
        uiState.weeklyFilter = weeklySelect.value;
        renderCurrentView();
      });
    }

    vc.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.action;
        if (act === 'start-focus' || act === 'resume-session') {
          state.timer.running = true;
          persist();
          updateHeaderAndSidebar();
          navigateTo('focus-timer');
        } else if (act === 'open-add-goal') {
          openAddGoalModal();
        } else if (act === 'open-create-room') {
          openCreateRoomModal();
        } else if (act === 'toggle-timer') {
          state.timer.running = !state.timer.running;
          persist();
          updateHeaderAndSidebar();
          renderCurrentView();
        } else if (act === 'reset-timer') {
          state.timer.running = false;
          state.timer.totalSeconds = (state.timer.phase === 'focus' ? state.user.focusDurationMin : state.user.breakDurationMin) * 60;
          state.timer.secondsLeft = state.timer.totalSeconds;
          persist();
          updateHeaderAndSidebar();
          renderCurrentView();
        } else if (act === 'skip-phase') {
          state.timer.phase = state.timer.phase === 'focus' ? 'break' : 'focus';
          state.timer.totalSeconds = (state.timer.phase === 'focus' ? state.user.focusDurationMin : state.user.breakDurationMin) * 60;
          state.timer.secondsLeft = state.timer.totalSeconds;
          persist();
          renderCurrentView();
        } else if (act === 'cycle-25') {
          state.user.focusDurationMin = 25;
          state.user.breakDurationMin = 5;
          state.timer.phase = 'focus';
          state.timer.totalSeconds = 25 * 60;
          state.timer.secondsLeft = 25 * 60;
          persist();
          renderCurrentView();
          showToast('Switched room cycle to 25m Focus / 5m Break');
        } else if (act === 'cycle-50') {
          state.user.focusDurationMin = 50;
          state.user.breakDurationMin = 10;
          state.timer.phase = 'focus';
          state.timer.totalSeconds = 50 * 60;
          state.timer.secondsLeft = 50 * 60;
          persist();
          renderCurrentView();
          showToast('Switched room cycle to 50m Focus / 10m Break');
        } else if (act === 'export-history') {
          exportHistoryCsv();
        }
      });
    });

    // Video Call Controls
    vc.querySelectorAll('[data-video-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.videoAction;
        const refresh = () => renderCurrentView();
        if (act === 'join') {
          DeskmateVideoCall.startCall(refresh);
          showToast('Joined Study Video Call 📹');
        } else if (act === 'leave') {
          DeskmateVideoCall.endCall(refresh);
          showToast('Left Video Call');
        } else if (act === 'mic') {
          DeskmateVideoCall.toggleMic(refresh);
        } else if (act === 'cam') {
          DeskmateVideoCall.toggleCam(refresh);
        } else if (act === 'screen') {
          DeskmateVideoCall.toggleScreenShare(refresh);
        } else if (act === 'toggle-layout') {
          const cs = DeskmateVideoCall.getCallState();
          cs.layout = cs.layout === 'grid' ? 'spotlight' : 'grid';
          refresh();
          DeskmateVideoCall.attachStreams();
        }
      });
    });

    // Preset Reactions
    vc.querySelectorAll('[data-send-reaction]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.sendReaction;
        spawnFloatingReaction(text);
        state.reactionLog.unshift({ sender: state.user.username, text, time: 'Just now' });
        persist();
        // Update reaction log smoothly
        setTimeout(() => renderCurrentView(), 450);
      });
    });

    // Peer Moderation Controls
    vc.querySelectorAll('[data-mute-peer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const room = state.rooms.find((r) => r.id === state.activeRoomId);
        const peer = room && room.peers.find((p) => p.name === btn.dataset.mutePeer);
        if (peer) {
          peer.muted = !peer.muted;
          persist();
          renderCurrentView();
          showToast(`${peer.muted ? 'Muted' : 'Unmuted'} ${peer.name}'s reactions.`);
        }
      });
    });

    vc.querySelectorAll('[data-remove-peer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const room = state.rooms.find((r) => r.id === state.activeRoomId);
        if (room) {
          room.peers = room.peers.filter((p) => p.name !== btn.dataset.removePeer);
          room.studentsOnline = Math.max(1, room.studentsOnline - 1);
          persist();
          renderCurrentView();
          showToast(`Removed ${btn.dataset.removePeer} from room.`);
        }
      });
    });

    vc.querySelectorAll('[data-block-peer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.blockPeer;
        if (!state.blockedUsers.includes(target)) state.blockedUsers.push(target);
        persist();
        renderCurrentView();
        showToast(`Blocked ${target}. You can unblock in Settings.`);
      });
    });

    vc.querySelectorAll('[data-report-peer]').forEach((btn) => {
      btn.addEventListener('click', () => openReportModal(btn.dataset.reportPeer));
    });

    // AI Assistant form & prompts
    const aiForm = document.getElementById('ai-chat-form');
    if (aiForm) {
      aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('ai-chat-input');
        const q = input.value.trim();
        if (!q) return;
        uiState.aiMessages.push({ role: 'user', html: DeskmateViews.escapeHtml(q) });
        const reply = generateAiReply(q);
        uiState.aiMessages.push({ role: 'bot', ...reply });
        renderCurrentView();
      });
    }

    vc.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.aiPrompt;
        uiState.aiMessages.push({ role: 'user', html: DeskmateViews.escapeHtml(q) });
        uiState.aiMessages.push({ role: 'bot', ...generateAiReply(q) });
        renderCurrentView();
      });
    });

    vc.querySelectorAll('[data-add-ai-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.addAiGoal;
        state.goals.unshift({ id: `g-${Date.now()}`, text, subject: state.user.primarySubject, done: false });
        persist();
        showToast(`Added "${text}" to Today's Goals 🎯`);
      });
    });

    // Settings form
    const settingsForm = document.getElementById('settings-profile-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.user.username = document.getElementById('set-username').value.trim() || state.user.username;
        state.user.primarySubject = document.getElementById('set-subject').value;
        state.user.focusDurationMin = Number(document.getElementById('set-focus-min').value) || 25;
        state.user.breakDurationMin = Number(document.getElementById('set-break-min').value) || 5;
        persist();
        updateHeaderAndSidebar();
        showToast('Profile & timer preferences saved ✓');
      });
    }

    vc.querySelectorAll('[data-unblock-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.blockedUsers = state.blockedUsers.filter((u) => u !== btn.dataset.unblockUser);
        persist();
        renderCurrentView();
      });
    });
  }

  function initShellEvents() {
    // Sidebar nav
    document.querySelectorAll('#sidebar-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.view));
    });

    // Global Search
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        uiState.searchQuery = searchInput.value;
        if (state.activeView !== 'explore' && uiState.searchQuery.trim().length > 0) {
          navigateTo('explore');
        } else if (state.activeView === 'explore') {
          renderCurrentView();
        }
      });
    }

    // Popovers
    const notifBtn = document.getElementById('notif-btn');
    const notifPopover = document.getElementById('notif-popover');
    const userBtn = document.getElementById('user-menu-btn');
    const userPopover = document.getElementById('user-popover');

    if (notifBtn) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userPopover.classList.add('hidden');
        notifPopover.classList.toggle('hidden');
      });
    }

    if (userBtn) {
      userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPopover.classList.add('hidden');
        userPopover.classList.toggle('hidden');
      });
    }

    document.getElementById('mark-notifs-read')?.addEventListener('click', () => {
      state.notifications.forEach((n) => (n.unread = false));
      persist();
      updateHeaderAndSidebar();
    });

    document.querySelectorAll('#user-popover [data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        userPopover.classList.add('hidden');
        navigateTo(btn.dataset.nav);
      });
    });

    document.getElementById('back-to-lamp-btn')?.addEventListener('click', () => {
      userPopover.classList.add('hidden');
      DeskmateLamp.showLampLogin(true);
    });

    document.getElementById('logout-btn')?.addEventListener('click', () => {
      userPopover.classList.add('hidden');
      DeskmateVideoCall.endCall();
      state.user.loggedIn = false;
      state.timer.running = false;
      persist();
      DeskmateLamp.showLampLogin(false);
    });

    document.addEventListener('click', () => {
      notifPopover?.classList.add('hidden');
      userPopover?.classList.add('hidden');
    });

    // Modal close
    document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    // Mobile sidebar
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    mobileBtn?.addEventListener('click', () => {
      sidebar.classList.add('open');
      backdrop.classList.remove('hidden');
    });
    backdrop?.addEventListener('click', () => {
      sidebar.classList.remove('open');
      backdrop.classList.add('hidden');
    });
  }

  function enterDashboard(userInfo) {
    if (userInfo && userInfo.username) {
      state.user.username = userInfo.username;
    }
    if (userInfo && userInfo.primarySubject) {
      state.user.primarySubject = userInfo.primarySubject;
    }
    state.user.loggedIn = true;
    persist();

    DeskmateLamp.hideLampLogin();
    updateHeaderAndSidebar();
    navigateTo(state.activeView || 'dashboard');
    startTimerLoop();
    showToast(`Welcome to Deskmate, ${state.user.username}! 💡`);
  }

  // Bootstrap
  initShellEvents();
  DeskmateLamp.init(enterDashboard);

  // Always start on the Lamp Login Interface so the user immediately sees the requested lamp animation & login page!
  DeskmateLamp.showLampLogin(false);
})();
