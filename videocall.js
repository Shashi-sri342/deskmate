window.DeskmateVideoCall = (() => {
  const callState = {
    inCall: false,
    camOn: true,
    micOn: true,
    screenSharing: false,
    localStream: null,
    screenStream: null,
    cameraFallbackReason: '',
    layout: 'grid' // 'grid' | 'spotlight'
  };

  function getCallState() {
    return callState;
  }

  async function startCall(onUpdate) {
    callState.inCall = true;
    callState.cameraFallbackReason = '';

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        callState.localStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        callState.camOn = true;
        callState.micOn = true;
      } else {
        callState.cameraFallbackReason = 'Browser media API unavailable — using study avatar mode.';
        callState.camOn = false;
      }
    } catch {
      callState.cameraFallbackReason = 'Camera/Mic permission skipped or unavailable — joined in Avatar Study Mode.';
      callState.camOn = false;
    }

    if (onUpdate) onUpdate();
    attachStreams();
  }

  function stopTracks(stream) {
    if (!stream) return;
    stream.getTracks().forEach((t) => {
      try { t.stop(); } catch {}
    });
  }

  function endCall(onUpdate) {
    stopTracks(callState.localStream);
    stopTracks(callState.screenStream);
    callState.localStream = null;
    callState.screenStream = null;
    callState.inCall = false;
    callState.screenSharing = false;
    callState.cameraFallbackReason = '';
    if (onUpdate) onUpdate();
  }

  function toggleMic(onUpdate) {
    callState.micOn = !callState.micOn;
    if (callState.localStream) {
      callState.localStream.getAudioTracks().forEach((t) => {
        t.enabled = callState.micOn;
      });
    }
    if (onUpdate) onUpdate();
    attachStreams();
  }

  async function toggleCam(onUpdate) {
    if (!callState.camOn && !callState.localStream && navigator.mediaDevices?.getUserMedia) {
      try {
        callState.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        callState.camOn = true;
        callState.cameraFallbackReason = '';
      } catch {
        callState.cameraFallbackReason = 'Could not access webcam — staying in Avatar Study Mode.';
        callState.camOn = false;
      }
    } else {
      callState.camOn = !callState.camOn;
      if (callState.localStream) {
        callState.localStream.getVideoTracks().forEach((t) => {
          t.enabled = callState.camOn;
        });
      }
    }
    if (onUpdate) onUpdate();
    attachStreams();
  }

  async function toggleScreenShare(onUpdate) {
    if (callState.screenSharing) {
      stopTracks(callState.screenStream);
      callState.screenStream = null;
      callState.screenSharing = false;
      if (onUpdate) onUpdate();
      attachStreams();
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      callState.cameraFallbackReason = 'Screen sharing is not supported in this browser context.';
      if (onUpdate) onUpdate();
      return;
    }

    try {
      callState.screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      callState.screenSharing = true;
      const [track] = callState.screenStream.getVideoTracks();
      if (track) {
        track.addEventListener('ended', () => {
          callState.screenStream = null;
          callState.screenSharing = false;
          if (onUpdate) onUpdate();
          attachStreams();
        });
      }
    } catch {
      callState.screenSharing = false;
    }
    if (onUpdate) onUpdate();
    attachStreams();
  }

  function attachStreams() {
    const localVideo = document.getElementById('local-study-video');
    if (localVideo) {
      const streamToShow = callState.screenSharing && callState.screenStream
        ? callState.screenStream
        : (callState.camOn ? callState.localStream : null);
      if (streamToShow) {
        localVideo.srcObject = streamToShow;
        localVideo.play().catch(() => {});
      } else {
        localVideo.srcObject = null;
      }
    }
  }

  function renderVideoStage(state, escapeHtml) {
    const room = state.rooms.find((r) => r.id === state.activeRoomId) || state.rooms[0];
    const peers = room.peers.filter((p) => p.name !== state.user.username && !state.blockedUsers.includes(p.name));

    if (!callState.inCall) {
      return `
        <div class="card video-prejoin-card">
          <div class="video-prejoin-inner">
            <div class="video-badge-pill">📹 Opt-in Private Study Video Call</div>
            <h2>Study Face-to-Face with ${escapeHtml(room.subject)} Peers</h2>
            <p>
              Join the synchronized WebRTC video room with <strong>${peers.length} peers</strong> currently studying in
              <em>${escapeHtml(room.title)}</em>. Supports live camera, mic mute, and screen sharing for collaborative problem solving.
            </p>
            <div class="video-prejoin-peers">
              ${peers.slice(0, 4).map((p) => `
                <div class="prejoin-peer-chip">
                  <span class="peer-avatar" style="width:26px;height:26px;font-size:11px;">${escapeHtml(p.name.charAt(0).toUpperCase())}</span>
                  <span>${escapeHtml(p.name)}</span>
                </div>
              `).join('')}
            </div>
            <button class="btn-primary" style="padding:13px 28px; font-size:15px;" data-video-action="join">
              📹 Join Video Study Call
            </button>
          </div>
        </div>
      `;
    }

    const showVideoEl = (callState.camOn && callState.localStream) || (callState.screenSharing && callState.screenStream);

    return `
      <div class="video-call-shell">
        <div class="video-call-topbar">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span class="live-pill">🟢 Connected • ${escapeHtml(room.subject)}</span>
            <span class="meta-pill" style="background:rgba(255,255,255,0.12); color:#fff;">
              ⏱️ Shared Timer: ${DeskmateViews.fmtClock(state.timer.secondsLeft)}
            </span>
            ${callState.screenSharing ? '<span class="live-pill" style="background:#38bdf8;color:#082f49;">🖥️ Sharing Screen</span>' : ''}
          </div>
          <button class="reaction-btn" data-video-action="toggle-layout">
            ${callState.layout === 'grid' ? '◫ Spotlight View' : '⊞ Grid View'}
          </button>
        </div>

        ${callState.cameraFallbackReason ? `
          <div class="video-notice-banner">ℹ️ ${escapeHtml(callState.cameraFallbackReason)}</div>
        ` : ''}

        <div class="video-grid ${callState.layout === 'spotlight' ? 'spotlight' : ''}">
          <!-- Local User Tile -->
          <div class="video-tile local-tile ${callState.screenSharing ? 'screen-tile' : ''}">
            ${showVideoEl ? `
              <video id="local-study-video" autoplay muted playsinline class="video-feed"></video>
            ` : `
              <div class="video-avatar-fallback">
                <div class="video-avatar-circle">${escapeHtml(state.user.username.charAt(0).toUpperCase())}</div>
                <span>Camera Off — Focus Avatar</span>
              </div>
            `}
            <div class="video-tile-overlay">
              <span class="tile-name">${escapeHtml(state.user.username)} (You) ${callState.screenSharing ? '• Screen' : ''}</span>
              <span class="tile-status">${callState.micOn ? '🎙️' : '🔇'}</span>
            </div>
          </div>

          <!-- Remote Peer Study Tiles -->
          ${peers.map((peer, idx) => `
            <div class="video-tile peer-tile">
              <div class="video-avatar-fallback peer-bg-${idx % 3}">
                <div class="video-avatar-circle">${escapeHtml(peer.name.charAt(0).toUpperCase())}</div>
                <span class="peer-goal-tag">${escapeHtml(peer.goal)}</span>
                <div class="sound-waves ${peer.muted ? 'muted' : ''}" aria-hidden="true">
                  <span></span><span></span><span></span><span></span>
                </div>
              </div>
              <div class="video-tile-overlay">
                <span class="tile-name">${escapeHtml(peer.name)} ${peer.isHost ? '👑' : ''}</span>
                <span class="tile-status">${peer.muted ? '🔇' : '🎙️'}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Call Controls Dock -->
        <div class="video-controls-dock">
          <button class="vc-btn ${callState.micOn ? '' : 'off'}" data-video-action="mic">
            <span>${callState.micOn ? '🎙️' : '🔇'}</span>
            <span>${callState.micOn ? 'Mute' : 'Unmute'}</span>
          </button>
          <button class="vc-btn ${callState.camOn ? '' : 'off'}" data-video-action="cam">
            <span>${callState.camOn ? '📹' : '🚫'}</span>
            <span>${callState.camOn ? 'Stop Video' : 'Start Video'}</span>
          </button>
          <button class="vc-btn ${callState.screenSharing ? 'active-share' : ''}" data-video-action="screen">
            <span>🖥️</span>
            <span>${callState.screenSharing ? 'Stop Share' : 'Share Screen'}</span>
          </button>
          <button class="vc-btn end-call" data-video-action="leave">
            <span>📞</span>
            <span>Leave Call</span>
          </button>
        </div>
      </div>
    `;
  }

  return {
    getCallState,
    startCall,
    endCall,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    attachStreams,
    renderVideoStage
  };
})();
