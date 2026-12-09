window.DeskmateData = (() => {
  const STORAGE_KEY = 'deskmate_state_v1';

  const DEFAULT_STATE = {
    user: {
      username: 'Shashi',
      rollNo: '111724043039',
      primarySubject: 'Java Programming',
      loggedIn: false,
      streakDays: 7,
      focusMinutesToday: 160, // 2h 40m
      sessionsToday: 6,
      dailyGoalPct: 80,
      focusDurationMin: 25,
      breakDurationMin: 5
    },
    activeView: 'dashboard',
    activeRoomId: 'room-java',
    timer: {
      phase: 'focus', // 'focus' | 'break'
      secondsLeft: 24 * 60 + 35,
      totalSeconds: 25 * 60,
      running: false,
      completedCycles: 2
    },
    goals: [
      { id: 'g1', text: 'Complete Java DSA practice', subject: 'Java Programming', done: true },
      { id: 'g2', text: 'Study Cloud Computing', subject: 'Cloud Computing', done: false },
      { id: 'g3', text: 'Finish DBMS notes', subject: 'DBMS', done: false },
      { id: 'g4', text: 'Take a 30 min break', subject: 'Wellness', done: false }
    ],
    rooms: [
      {
        id: 'room-java',
        subject: 'Java Programming',
        title: 'Java DSA & OOP Deep Dive',
        icon: '</>',
        color: '#6324e6',
        bg: '#ede9fe',
        host: 'Shashi',
        studentsOnline: 12,
        phase: 'Focus Session',
        cycle: '25m / 5m',
        ttlHours: 6,
        isBookmarked: true,
        peers: [
          { id: 'p1', name: 'Shashi', status: 'Focusing', goal: 'Solving Graph BFS/DFS', isHost: true, muted: false },
          { id: 'p2', name: 'Vinod', status: 'Focusing', goal: 'Java Streams & Lambdas', isHost: false, muted: false },
          { id: 'p3', name: 'Harsh', status: 'Focusing', goal: 'Dynamic Programming Prep', isHost: false, muted: false },
          { id: 'p4', name: 'Alex', status: 'Goal Completed', goal: 'Complete Java DSA practice', isHost: false, muted: false },
          { id: 'p5', name: 'Riya_Dev', status: 'Focusing', goal: 'Spring Boot REST APIs', isHost: false, muted: false }
        ]
      },
      {
        id: 'room-cloud',
        subject: 'Cloud Computing',
        title: 'AWS Serverless & Lambda Sprint',
        icon: '☁️',
        color: '#0284c7',
        bg: '#e0f2fe',
        host: 'Harsh',
        studentsOnline: 8,
        phase: 'Focus Session',
        cycle: '50m / 10m',
        ttlHours: 4,
        isBookmarked: true,
        peers: [
          { id: 'p6', name: 'Harsh', status: 'Focusing', goal: 'API Gateway WebSocket Lab', isHost: true, muted: false },
          { id: 'p7', name: 'Karan_CS', status: 'Focusing', goal: 'DynamoDB TTL Design', isHost: false, muted: false },
          { id: 'p8', name: 'Meera', status: 'On Break', goal: 'IAM & Cognito Auth Flow', isHost: false, muted: false }
        ]
      },
      {
        id: 'room-dbms',
        subject: 'DBMS',
        title: 'SQL Normalization & Indexing',
        icon: '🗄️',
        color: '#0d9488',
        bg: '#ccfbf1',
        host: 'Vinod',
        studentsOnline: 5,
        phase: 'Focus Session',
        cycle: '25m / 5m',
        ttlHours: 5,
        isBookmarked: false,
        peers: [
          { id: 'p9', name: 'Vinod', status: 'Focusing', goal: 'B+ Trees & Transactions', isHost: true, muted: false },
          { id: 'p10', name: 'Ananya', status: 'Focusing', goal: 'ACID Properties Notes', isHost: false, muted: false }
        ]
      },
      {
        id: 'room-python',
        subject: 'Python',
        title: 'Python Algorithms & ML Basics',
        icon: '🐍',
        color: '#ca8a04',
        bg: '#fef9c3',
        host: 'Priya_Py',
        studentsOnline: 9,
        phase: 'Short Break',
        cycle: '25m / 5m',
        ttlHours: 8,
        isBookmarked: false,
        peers: [
          { id: 'p11', name: 'Priya_Py', status: 'On Break', goal: 'NumPy Vectorization', isHost: true, muted: false },
          { id: 'p12', name: 'Dev_Raj', status: 'Focusing', goal: 'Flask Backend Endpoints', isHost: false, muted: false }
        ]
      },
      {
        id: 'room-os',
        subject: 'Operating Systems',
        title: 'CPU Scheduling & Deadlocks',
        icon: '⚙️',
        color: '#dc2626',
        bg: '#fee2e2',
        host: 'Arjun_OS',
        studentsOnline: 7,
        phase: 'Focus Session',
        cycle: '45m / 10m',
        ttlHours: 3,
        isBookmarked: false,
        peers: [
          { id: 'p13', name: 'Arjun_OS', status: 'Focusing', goal: 'Banker’s Algorithm Practice', isHost: true, muted: false },
          { id: 'p14', name: 'Neha_K', status: 'Focusing', goal: 'Virtual Memory Paging', isHost: false, muted: false }
        ]
      }
    ],
    blockedUsers: [],
    reportedUsers: [],
    weeklyFocus: {
      'This Week': [
        { day: 'Mon', hours: 2.0 },
        { day: 'Tue', hours: 3.0 },
        { day: 'Wed', hours: 1.5 },
        { day: 'Thu', hours: 3.5 },
        { day: 'Fri', hours: 2.5 },
        { day: 'Sat', hours: 3.0 },
        { day: 'Sun', hours: 2.0 }
      ],
      'Last Week': [
        { day: 'Mon', hours: 1.5 },
        { day: 'Tue', hours: 2.2 },
        { day: 'Wed', hours: 2.8 },
        { day: 'Thu', hours: 2.0 },
        { day: 'Fri', hours: 3.1 },
        { day: 'Sat', hours: 2.4 },
        { day: 'Sun', hours: 1.8 }
      ]
    },
    upcomingPlan: [
      { time: 'Today, 6:00 PM', title: 'Cloud Computing Review' },
      { time: 'Tomorrow, 10:00 AM', title: 'DBMS Important Questions' },
      { time: 'Thu, 8:00 PM', title: 'Java Practice Test' }
    ],
    history: [
      { id: 'h1', date: 'Today, 10:30 AM', subject: 'Java Programming', room: 'Java DSA & OOP Deep Dive', duration: '50 min', goalsDone: '2/2', status: 'Completed' },
      { id: 'h2', date: 'Today, 08:15 AM', subject: 'Cloud Computing', room: 'AWS Serverless & Lambda Sprint', duration: '25 min', goalsDone: '1/1', status: 'Completed' },
      { id: 'h3', date: 'Yesterday, 07:00 PM', subject: 'DBMS', room: 'SQL Normalization & Indexing', duration: '50 min', goalsDone: '3/3', status: 'Completed' },
      { id: 'h4', date: 'Yesterday, 04:00 PM', subject: 'Operating Systems', room: 'CPU Scheduling & Deadlocks', duration: '45 min', goalsDone: '2/3', status: 'Completed' },
      { id: 'h5', date: '2 days ago', subject: 'Python', room: 'Python Algorithms & ML Basics', duration: '25 min', goalsDone: '1/1', status: 'Completed' }
    ],
    achievements: [
      { id: 'a1', emoji: '🔥', title: '7-Day Focus Streak', desc: 'Study with peers for 7 consecutive days', unlocked: true, progress: 100 },
      { id: 'a2', emoji: '💡', title: 'Night Desk Scholar', desc: 'Switch on the study lamp and complete a night session', unlocked: true, progress: 100 },
      { id: 'a3', emoji: '⏱️', title: 'Pomodoro Synchronizer', desc: 'Complete 5 shared room focus cycles', unlocked: true, progress: 100 },
      { id: 'a4', emoji: '☕', title: 'Java Marathon', desc: 'Log 20 hours in Java Programming rooms', unlocked: false, progress: 78 },
      { id: 'a5', emoji: '🎯', title: 'Goal Crusher', desc: 'Mark 25 session goals complete', unlocked: false, progress: 64 },
      { id: 'a6', emoji: '🤝', title: 'Supportive Peer', desc: 'Send 30 preset encouragement reactions', unlocked: false, progress: 45 }
    ],
    notifications: [
      { id: 'n1', text: 'Vinod sent 👏 Great Focus! in Java Programming', time: '2m ago', unread: true },
      { id: 'n2', text: 'Shared Focus Timer cycle completed (+25 min)', time: '18m ago', unread: true },
      { id: 'n3', text: 'Harsh started Cloud Computing Review room', time: '1h ago', unread: true }
    ],
    presetReactions: [
      '👏 Great Focus!',
      '🔥 Keep Going!',
      '💪 You Got This!',
      '✅ Goal Done!',
      '☕ Break Time'
    ],
    reactionLog: [
      { sender: 'Vinod', text: '🔥 Keep Going!', time: 'Just now' },
      { sender: 'Harsh', text: '👏 Great Focus!', time: '2m ago' }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...parsed,
        user: { ...DEFAULT_STATE.user, ...(parsed.user || {}) },
        timer: { ...DEFAULT_STATE.timer, ...(parsed.timer || {}) }
      };
    } catch {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  function resetState() {
    localStorage.removeItem(STORAGE_KEY);
    return clone(DEFAULT_STATE);
  }

  return { loadState, saveState, resetState, DEFAULT_STATE };
})();
