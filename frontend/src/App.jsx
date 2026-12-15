import { useEffect, useRef, useState } from 'react'
import { BrowserQRCodeReader } from '@zxing/browser'
import './App.css'

const IS_LOCAL_FRONTEND =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
const API = IS_LOCAL_FRONTEND
  ? import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
  : '/api'

// --- SVG Icons Helper ---
function Icon({ name, size = 18, className = '' }) {
  const icons = {
    check: <polyline points="20 6 9 17 4 12" />,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 18h1v3h-1zM18 14h3v1h-3z" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    building: (
      <>
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
        <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" />
      </>
    ),
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </>
    ),
    list: (
      <>
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </>
    ),
    overview: (
      <>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </>
    ),
    location: (
      <>
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </>
    ),
    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </>
    ),
    camera: (
      <>
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    download: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </>
    ),
    trash: (
      <>
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </>
    ),
    plus: (
      <>
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </>
    ),
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`svg-icon ${className}`}
    >
      {icons[name] || null}
    </svg>
  )
}

// Persistent Hardware Device ID for Anti-Proxy Security
function getOrCreateDeviceId() {
  try {
    let devId = localStorage.getItem('attendance_device_id')
    if (!devId) {
      devId =
        'dev_' +
        (typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36))
      localStorage.setItem('attendance_device_id', devId)
    }
    return devId
  } catch {
    return 'dev_browser_fallback_' + Date.now().toString(36)
  }
}

function parseCsvMatrix(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"'
        i += 1
      } else quoted = !quoted
    } else if (char === ',' && !quoted) {
      row.push(cell.trim())
      cell = ''
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1
      row.push(cell.trim())
      if (row.some(Boolean)) rows.push(row)
      row = []
      cell = ''
    } else cell += char
  }
  row.push(cell.trim())
  if (row.some(Boolean)) rows.push(row)
  return rows
}

// Haversine distance in meters between two coordinates
function haversineDistM(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return 2 * R * Math.asin(Math.sqrt(a))
}

// Compute maximum spread (in meters) across valid collected GPS readings
function calculateSpreadM(samples) {
  if (samples.length <= 1) return 0.0
  let maxD = 0.0
  for (let i = 0; i < samples.length; i++) {
    for (let j = i + 1; j < samples.length; j++) {
      const d = haversineDistM(
        samples[i].latitude,
        samples[i].longitude,
        samples[j].latitude,
        samples[j].longitude
      )
      if (d > maxD) maxD = d
    }
  }
  return maxD
}

// Parallel Location Acquisition with Outlier Rejection & Sample Spread
function startParallelGPS({ onProgress, onUsableFix, onFinish, onError, timeoutMs = 5500 }) {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return onError(new Error('Geolocation is not supported by your browser.'))
  }

  const startTime = performance.now()
  const rawSamples = []
  let bestFix = null
  let watchId = null
  let timeoutTimer = null
  let hasSignaledUsable = false

  const evaluateAndSignal = (force = false) => {
    // Filter obvious outliers (>100m accuracy when better exists)
    const valid = rawSamples.filter((s) => s.accuracy <= 100)
    const candidates = valid.length > 0 ? valid : rawSamples
    if (!candidates.length) return null

    // Best reading by lowest error radius
    let best = candidates[0]
    for (const c of candidates) {
      if (c.accuracy < best.accuracy) best = c
    }

    // Outlier distance check if multiple readings exist
    const filtered = candidates.filter(
      (c) => haversineDistM(c.latitude, c.longitude, best.latitude, best.longitude) <= 80
    )
    const activeCluster = filtered.length > 0 ? filtered : candidates
    const spread = calculateSpreadM(activeCluster)

    const fixResult = {
      latitude: best.latitude,
      longitude: best.longitude,
      accuracy: best.accuracy,
      sampleCount: activeCluster.length,
      sampleSpread: Math.round(spread * 10) / 10,
      acquisitionTimeMs: Math.round(performance.now() - startTime),
    }

    bestFix = fixResult

    // Usable fix criteria:
    // 1. Accuracy <= 16m (high quality satellite lock - immediate!)
    // 2. >= 2 samples with accuracy <= 28m
    // 3. Forced on bounded timeout (takes best sample available)
    const isUsable =
      force ||
      fixResult.accuracy <= 16.0 ||
      (activeCluster.length >= 2 && fixResult.accuracy <= 28.0)

    if (isUsable && !hasSignaledUsable) {
      hasSignaledUsable = true
      if (onUsableFix) onUsableFix(fixResult)
    }

    return fixResult
  }

  const cleanup = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId)
      watchId = null
    }
    if (timeoutTimer !== null) {
      clearTimeout(timeoutTimer)
      timeoutTimer = null
    }
  }

  timeoutTimer = setTimeout(() => {
    const finalFix = evaluateAndSignal(true)
    cleanup()
    if (finalFix) {
      if (onFinish) onFinish(finalFix)
    } else {
      onError(new Error('GPS signal timed out. Ensure location services are on with High Accuracy.'))
    }
  }, timeoutMs)

  try {
    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const item = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          time: performance.now(),
        }
        rawSamples.push(item)

        const currentFix = evaluateAndSignal(false)
        if (onProgress && currentFix) {
          onProgress(currentFix)
        }

        // If target precision is excellent (<= 8m), conclude early
        if (currentFix && currentFix.accuracy <= 8.0) {
          cleanup()
          if (onFinish) onFinish(currentFix)
        }
      },
      (err) => {
        if (!rawSamples.length) {
          cleanup()
          onError(err)
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: timeoutMs,
      }
    )
  } catch (err) {
    cleanup()
    onError(err)
  }

  return cleanup
}

function getStoredUserId() {
  const savedId = localStorage.getItem('attendance_user_id')
  if (savedId) return savedId
  try {
    const token = localStorage.getItem('attendance_token')
    if (!token) return ''
    const encodedPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, '=')))
    return String(payload.sub || '')
  } catch {
    return ''
  }
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('attendance_token') || '')
  const [role, setRole] = useState(localStorage.getItem('attendance_role') || '')
  const [name, setName] = useState(localStorage.getItem('attendance_name') || '')
  const [currentUserId, setCurrentUserId] = useState(getStoredUserId)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState({ text: '', type: 'info' })
  const [gpsStatus, setGpsStatus] = useState(null)
  const [gpsLocking, setGpsLocking] = useState(false)


  // Teacher state
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [minutes, setMinutes] = useState('15')
  const [session, setSession] = useState(null)
  const [roster, setRoster] = useState([])
  const [enrolledStatus, setEnrolledStatus] = useState([])
  const [report, setReport] = useState(null)
  const [reportThreshold, setReportThreshold] = useState('75')

  // Student state
  const [studentData, setStudentData] = useState(null)
  const [qrToken, setQrToken] = useState('')
  const [scanning, setScanning] = useState(false)
  const [locationStatus, setLocationStatus] = useState('finding')
  const [locationFix, setLocationFix] = useState(null)
  const [locationError, setLocationError] = useState(null)
  const [checkinStage, setCheckinStage] = useState('finding_location')
  const [checkinResult, setCheckinResult] = useState(null)
  const videoRef = useRef(null)
  const scanControls = useRef(null)
  const locationFixRef = useRef(null)
  const pendingQrTokenRef = useRef(null)
  const scanStartTimeRef = useRef(null)
  const scanDurationRef = useRef(0)
  const isSubmittingRef = useRef(false)
  const locationCleanupRef = useRef(null)

  const showNotice = (text, type = 'info') => {
    setNotice({ text, type })
  }

  const request = async (path, options = {}) => {
    let response
    try {
      response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
      })
    } catch {
      throw new Error('Could not reach the backend. It may be waking up, unavailable, or blocked by the network. Wait about a minute and retry; if it continues, check the Render service.')
    }
    const type = response.headers.get('content-type') || ''
    let data
    if (type.includes('application/json')) {
      data = await response.json().catch(() => null)
    } else if (response.ok) {
      data = await response.blob()
    } else {
      const body = await response.text().catch(() => '')
      try {
        data = JSON.parse(body)
      } catch {
        data = body
      }
    }
    if (!response.ok) {
      const detail = data?.detail ?? data?.message ?? data?.error ?? data
      const message = Array.isArray(detail)
        ? detail.map((item) => item?.msg || String(item)).join('; ')
        : typeof detail === 'string'
        ? detail.trim().slice(0, 300)
        : ''
      throw new Error(message || `Request failed (${response.status}${response.statusText ? ` ${response.statusText}` : ''}). Please try again.`)
    }
    return data
  }

  const loadTeacher = async () => {
    const x = await request('/teacher/courses')
    setCourses(x)
    if (x[0] && !courseId) setCourseId(String(x[0].id))
  }

  const loadStudent = async () => {
    const [dashboard, notifications] = await Promise.all([
      request('/student/dashboard'),
      request('/student/notifications'),
    ])
    setStudentData({ dashboard, notifications })
  }

  useEffect(() => {
    if (!token) return
    ;(async () => {
      try {
        if (role === 'teacher') await loadTeacher()
        if (role === 'student') await loadStudent()
      } catch (e) {
        showNotice(e.message, 'error')
      }
    })()
  }, [token, role])

  // Teacher active session polling & QR refresh
  useEffect(() => {
    if (!session) return
    const fetchRoster = async () => {
      try {
        const [r, en] = await Promise.all([
          request(`/teacher/sessions/${session.session_id}/roster`),
          request(`/teacher/sessions/${session.session_id}/enrolled-status`),
        ])
        setRoster(r)
        setEnrolledStatus(en)
      } catch {}
    }
    fetchRoster()
    const rosterTimer = setInterval(fetchRoster, 3500)

    const qrTimer = setInterval(async () => {
      try {
        const refreshed = await request(`/teacher/sessions/${session.session_id}/refresh-qr`, { method: 'POST' })
        setSession(refreshed)
      } catch (e) {
        showNotice(e.message, 'error')
      }
    }, 25000)

    return () => {
      clearInterval(rosterTimer)
      clearInterval(qrTimer)
    }
  }, [session?.session_id])

  useEffect(() => () => scanControls.current?.stop(), [])

  const login = async (e) => {
    e.preventDefault()
    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      for (const [k, v] of Object.entries({
        attendance_token: data.access_token,
        attendance_role: data.role,
        attendance_name: data.name,
        attendance_user_id: String(data.user_id),
      })) {
        localStorage.setItem(k, v)
      }
      setToken(data.access_token)
      setRole(data.role)
      setName(data.name)
      setCurrentUserId(String(data.user_id))
      showNotice(`Welcome back, ${data.name}! Signed in as ${data.role}.`, 'success')
    } catch (e) {
      showNotice(e.message, 'error')
    }
  }

  const logout = () => {
    scanControls.current?.stop()
    localStorage.clear()
    setToken('')
    setRole('')
    setName('')
    setCurrentUserId('')
    setSession(null)
    showNotice('Successfully signed out of portal.', 'info')
  }

  const createSession = async () => {
    try {
      const data = await request('/teacher/sessions', {
        method: 'POST',
        body: JSON.stringify({ course_id: Number(courseId), duration_minutes: Number(minutes) }),
      })
      setSession(data)
      setRoster([])
      showNotice('Attendance session launched! Projector QR is active & rotating every 25s.', 'success')
    } catch (e) {
      showNotice(e.message, 'error')
    }
  }

  const closeSession = async () => {
    try {
      const data = await request(`/teacher/sessions/${session.session_id}/close`, { method: 'POST' })
      showNotice(data.message, 'success')
      setSession(null)
    } catch (e) {
      showNotice(e.message, 'error')
    }
  }

  const manualMark = async (studentId, status) => {
    try {
      const data = await request(`/teacher/sessions/${session.session_id}/manual-mark`, {
        method: 'POST',
        body: JSON.stringify({ student_id: studentId, status }),
      })
      showNotice(data.message, 'success')
      const [r, en] = await Promise.all([
        request(`/teacher/sessions/${session.session_id}/roster`),
        request(`/teacher/sessions/${session.session_id}/enrolled-status`),
      ])
      setRoster(r)
      setEnrolledStatus(en)
    } catch (e) {
      showNotice(e.message, 'error')
    }
  }

  // Parallel Location Acquisition Effect for Student
  useEffect(() => {
    if (role !== 'student' || !token) return

    if (locationCleanupRef.current) {
      locationCleanupRef.current()
      locationCleanupRef.current = null
    }

    setLocationStatus('finding')
    setLocationError(null)
    setCheckinStage('finding_location')

    const cleanup = startParallelGPS({
      timeoutMs: 5500,
      onProgress: (fix) => {
        locationFixRef.current = fix
        setLocationFix(fix)
        setCheckinStage((prev) => (prev === 'finding_location' ? 'scan_qr' : prev))
      },
      onUsableFix: (usableFix) => {
        locationFixRef.current = usableFix
        setLocationFix(usableFix)
        setLocationStatus('ready')
        setCheckinStage((prev) => (prev === 'finding_location' ? 'scan_qr' : prev))

        // Requirement 2: Submit as soon as there is a usable location fix.
        if (pendingQrTokenRef.current && !isSubmittingRef.current) {
          const tok = pendingQrTokenRef.current
          pendingQrTokenRef.current = null
          submitCheckin(tok, usableFix, scanDurationRef.current || 0)
        }
      },
      onFinish: (finalFix) => {
        locationFixRef.current = finalFix
        setLocationFix(finalFix)
        setLocationStatus('ready')
        if (pendingQrTokenRef.current && !isSubmittingRef.current) {
          const tok = pendingQrTokenRef.current
          pendingQrTokenRef.current = null
          submitCheckin(tok, finalFix, scanDurationRef.current || 0)
        }
      },
      onError: (err) => {
        setLocationStatus('error')
        setLocationError(err.message)
        if (pendingQrTokenRef.current && !isSubmittingRef.current) {
          const tok = pendingQrTokenRef.current
          pendingQrTokenRef.current = null
          submitCheckin(tok, null, scanDurationRef.current || 0, err.message)
        }
      },
    })

    locationCleanupRef.current = cleanup

    return () => {
      if (locationCleanupRef.current) {
        locationCleanupRef.current()
        locationCleanupRef.current = null
      }
    }
  }, [role, token])

  const submitCheckin = async (tokenStr, fix, scanMs = 0, locError = null) => {
    if (isSubmittingRef.current) return
    isSubmittingRef.current = true
    setCheckinStage('submitting')
    const reqStart = performance.now()

    try {
      const payload = {
        token: tokenStr,
        latitude: fix ? fix.latitude : null,
        longitude: fix ? fix.longitude : null,
        gps_accuracy_m: fix ? fix.accuracy : null,
        device_id: getOrCreateDeviceId(),
        location_time_ms: fix ? fix.acquisitionTimeMs : null,
        scan_time_ms: scanMs,
        sample_count: fix ? fix.sampleCount : 0,
        sample_spread_m: fix ? fix.sampleSpread : 0.0,
        review_requested: !fix || Boolean(locError),
        review_reason: locError ? `Client GPS error: ${locError}` : null,
      }

      const res = await request('/student/check-in', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      const reqMs = Math.round(performance.now() - reqStart)
      const fullRes = {
        ...res,
        timing: {
          locMs: fix ? fix.acquisitionTimeMs : 0,
          scanMs: scanMs || 0,
          reqMs,
        },
      }
      setCheckinResult(fullRes)

      if (res.status === 'present') {
        setCheckinStage('marked')
        showNotice(res.message, 'success')
      } else if (res.status === 'needs_review') {
        setCheckinStage('needs_review')
        showNotice(res.message, 'warning')
      } else {
        setCheckinStage('marked')
        showNotice(res.message, 'info')
      }

      await loadStudent()
    } catch (err) {
      const reqMs = Math.round(performance.now() - reqStart)
      setCheckinResult({
        status: 'error',
        message: err.message,
        timing: {
          locMs: fix ? fix.acquisitionTimeMs : 0,
          scanMs: scanMs || 0,
          reqMs,
        },
      })
      setCheckinStage('error')
      showNotice(err.message, 'error')
    } finally {
      isSubmittingRef.current = false
    }
  }

  const startScanner = async () => {
    try {
      setScanning(true)
      scanStartTimeRef.current = performance.now()
      // The video element is rendered conditionally after `scanning` changes.
      // Wait for React to mount it before asking ZXing to attach the camera.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (!videoRef.current) throw new Error('Camera preview is not ready')
      const reader = new BrowserQRCodeReader()
      scanControls.current = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
        if (result) {
          const scanDuration = Math.round(performance.now() - (scanStartTimeRef.current || performance.now()))
          scanDurationRef.current = scanDuration
          const scannedText = result.getText()
          setQrToken(scannedText)
          scanControls.current?.stop()
          setScanning(false)

          // If usable fix is already ready, submit immediately!
          if (locationFixRef.current) {
            submitCheckin(scannedText, locationFixRef.current, scanDuration)
          } else if (locationError) {
            submitCheckin(scannedText, null, scanDuration, locationError)
          } else {
            pendingQrTokenRef.current = scannedText
            showNotice('✓ QR code detected! Finalizing GPS position...', 'info')
          }
        }
      })
    } catch {
      setScanning(false)
      showNotice('Unable to access camera. Please allow camera permissions in browser settings.', 'error')
    }
  }

  const stopScanner = () => {
    scanControls.current?.stop()
    setScanning(false)
  }

  const handleManualCheckIn = () => {
    if (!qrToken) return showNotice('Please enter or scan a valid QR token.', 'warning')
    submitCheckin(qrToken, locationFixRef.current, 0, locationError)
  }

  const resetCheckin = () => {
    setQrToken('')
    setCheckinResult(null)
    setCheckinStage(locationFixRef.current ? 'scan_qr' : 'finding_location')
  }

  const loadReport = async () => {
    try {
      setReport(await request(`/teacher/courses/${courseId}/report?threshold=${reportThreshold}`))
    } catch (e) {
      showNotice(e.message, 'error')
    }
  }

  const download = async (type) => {
    try {
      const blob = await request(`/teacher/courses/${courseId}/report.${type}`)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `attendance-report.${type}`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      showNotice(e.message, 'error')
    }
  }

  return (
    <div className="campus-app">
      {/* TOP NAVIGATION BAR */}
      <header className="campus-nav">
        <div className="nav-container">
          <div className="brand-group">
            <div className="logo-badge">
              <Icon name="shield" size={20} />
            </div>
            <div>
              <div className="brand-title">Attendly Campus</div>
              <div className="brand-subtitle">Smart University Attendance Portal</div>
            </div>
          </div>

          <div className="nav-right">
            {token && (
              <div className="user-profile-chip">
                <div className="avatar-circle">{name.charAt(0).toUpperCase()}</div>
                <div className="user-info">
                  <span className="user-name">{name}</span>
                  <span className={`user-role-tag role-${role}`}>{role}</span>
                </div>
                <button className="icon-btn logout-btn" onClick={logout} title="Sign Out">
                  <Icon name="logout" size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="main-content">
        {!token ? (
          <div className="auth-hero-wrapper">
            <div className="auth-hero-intro">
              <div className="hero-pill">
                <Icon name="sparkles" size={14} /> Welcome to Attendly Campus
              </div>
              <h1 className="hero-heading">
                Campus Attendance, <br />
                <span className="gradient-text">Made Simple</span>
              </h1>
              <p className="hero-desc">
                A single place for students, faculty, and administrators to manage academic attendance.
              </p>
              <div className="auth-welcome-panel">
                <div className="auth-welcome-icon"><Icon name="users" size={22} /></div>
                <div>
                  <strong>One campus. One attendance portal.</strong>
                  <p>Sign in to continue to your student, faculty, or administrator workspace.</p>
                </div>
              </div>
            </div>

            <div className="auth-card-container">
              <div className="card auth-card">
                <div className="auth-header">
                  <div className="auth-icon-circle"><Icon name="shield" size={24} /></div>
                  <h2>Sign in to Campus Portal</h2>
                  <p>Enter your institutional email address to continue</p>
                </div>

                <form onSubmit={login} className="auth-form">
                  <div className="input-group">
                    <label>College Email Address</label>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      placeholder="Enter your institutional email"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Password</label>
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      type="password"
                      placeholder="••••••••••••"
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary btn-block">
                    Sign in to Portal →
                  </button>
                </form>

              </div>
            </div>
          </div>
        ) : role === 'admin' ? (
          <CollegeAdminPortal request={request} showNotice={showNotice} currentUserId={currentUserId} />
        ) : role === 'teacher' ? (
          <CollegeFacultyPortal
            courses={courses}
            courseId={courseId}
            setCourseId={setCourseId}
            minutes={minutes}
            setMinutes={setMinutes}
            createSession={createSession}
            session={session}
            roster={roster}
            enrolledStatus={enrolledStatus}
            manualMark={manualMark}
            closeSession={closeSession}
            loadReport={loadReport}
            report={report}
            reportThreshold={reportThreshold}
            setReportThreshold={setReportThreshold}
            download={download}
          />
        ) : (
          <CollegeStudentPortal
            studentData={studentData}
            scanning={scanning}
            videoRef={videoRef}
            startScanner={startScanner}
            stopScanner={stopScanner}
            qrToken={qrToken}
            setQrToken={setQrToken}
            checkIn={handleManualCheckIn}
            checkinStage={checkinStage}
            checkinResult={checkinResult}
            locationStatus={locationStatus}
            locationFix={locationFix}
            locationError={locationError}
            resetCheckin={resetCheckin}
          />

        )}
      </main>

      {/* FLOATING NOTIFICATION TOAST */}
      {notice.text && (
        <div className={`toast-notification toast-${notice.type}`}>
          <div className="toast-content">
            <span className="toast-indicator"></span>
            <span>{notice.text}</span>
          </div>
          <button className="toast-close" onClick={() => setNotice({ text: '', type: 'info' })}>
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

// =========================================================================
// 1. COLLEGE ADMIN MANAGEMENT PORTAL
// =========================================================================
function CollegeAdminPortal({ request, showNotice, currentUserId }) {
  const [tab, setTab] = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardLoadError, setDashboardLoadError] = useState('')
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [usersLoadError, setUsersLoadError] = useState('')
  const [classrooms, setClassrooms] = useState([])
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [enrollSubTab, setEnrollSubTab] = useState('single')
  const [bulkEnrollEmails, setBulkEnrollEmails] = useState([])
  const [bulkEnrollCourseId, setBulkEnrollCourseId] = useState('')
  const [bulkEnrollBusy, setBulkEnrollBusy] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all')

  // Forms
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'student' })
  const [userSubTab, setUserSubTab] = useState('single') // 'single' | 'bulk'
  const [bulkUsersPreview, setBulkUsersPreview] = useState([])
  const [bulkDefaultPassword, setBulkDefaultPassword] = useState('Student@123')
  const [bulkCourseId, setBulkCourseId] = useState('')
  const [bulkProcessing, setBulkProcessing] = useState(false)

  const [roomForm, setRoomForm] = useState({
    building: 'Main Academic Block',
    room_number: '',
    floor: '1',
    buffer_m: '5',
    corners: [
      { lat: '', lng: '', label: 'Corner 1 (e.g. NW Front Door)' },
      { lat: '', lng: '', label: 'Corner 2 (e.g. NE Window Edge)' },
      { lat: '', lng: '', label: 'Corner 3 (e.g. SE Back Corner)' },
      { lat: '', lng: '', label: 'Corner 4 (e.g. SW Back Door)' },
    ],
  })
  const [activeCornerIndex, setActiveCornerIndex] = useState(null)
  const [courseForm, setCourseForm] = useState({ code: '', name: '', section: 'A', classroom_id: '', teacher_id: '' })
  const [enrollForm, setEnrollForm] = useState({ course_id: '', student_id: '' })

  const loadAll = async () => {
    setUsersLoading(true)
    setDashboardLoading(true)
    setDashboardLoadError('')
    const paths = [
      '/admin/dashboard',
      '/admin/users',
      '/admin/classrooms',
      '/admin/courses',
      '/admin/enrollments',
    ]
    const labels = ['dashboard', 'user directory', 'classrooms', 'courses', 'enrollments']
    const results = await Promise.allSettled(paths.map((path) => request(path)))
    const values = results.map((result) => result.status === 'fulfilled' ? result.value : undefined)
    const [d, u, cl, co, en] = values

    if (d !== undefined) {
      setDashboard(d)
      setDashboardLoadError('')
    } else {
      setDashboardLoadError(results[0].reason?.message || 'Dashboard totals could not be loaded.')
    }
    if (u !== undefined) {
      setUsers(u)
      setUsersLoadError('')
    } else {
      setUsersLoadError(results[1].reason?.message || 'The user directory could not be loaded.')
    }
    if (cl !== undefined) setClassrooms(cl)
    if (co !== undefined) setCourses(co)
    if (en !== undefined) setEnrollments(en)

    const teachers = u?.filter((x) => x.role === 'teacher') || []
    const students = u?.filter((x) => x.role === 'student') || []
    if (cl?.[0] && !courseForm.classroom_id) setCourseForm((prev) => ({ ...prev, classroom_id: String(cl[0].id) }))
    if (teachers[0] && !courseForm.teacher_id) setCourseForm((prev) => ({ ...prev, teacher_id: String(teachers[0].id) }))
    if (co?.[0] && !enrollForm.course_id) setEnrollForm((prev) => ({ ...prev, course_id: String(co[0].id) }))
    if (co?.[0] && !bulkEnrollCourseId) setBulkEnrollCourseId(String(co[0].id))
    if (students[0] && !enrollForm.student_id) setEnrollForm((prev) => ({ ...prev, student_id: String(students[0].id) }))

    const failures = results
      .map((result, index) => result.status === 'rejected'
        ? `${labels[index]}: ${result.reason?.message || 'request failed'}`
        : null)
      .filter(Boolean)
    if (failures.length) showNotice(`Some admin data could not be loaded — ${failures.join('; ')}`, 'error')
    setDashboardLoading(false)
    setUsersLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [])

  // Create Single User
  const handleCreateUser = async (e) => {
    e.preventDefault()
    try {
      await request('/admin/users', { method: 'POST', body: JSON.stringify(userForm) })
      showNotice(`✓ User "${userForm.name}" registered successfully as ${userForm.role.toUpperCase()}!`, 'success')
      setUserForm({ name: '', email: '', password: '', role: 'student' })
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  // CSV Parsing & Bulk Import Handlers
  const handleCsvFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target.result
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
      if (!lines.length) return
      
      const firstLine = lines[0].toLowerCase()
      const startIndex = (firstLine.includes('name') || firstLine.includes('email')) ? 1 : 0

      const parsed = []
      for (let i = startIndex; i < lines.length; i++) {
        const parts = lines[i].split(',').map((p) => p.trim().replace(/^["']|["']$/g, ''))
        if (parts.length >= 2 && parts[0] && parts[1]) {
          parsed.push({
            name: parts[0],
            email: parts[1],
            password: parts[2] || '',
            role: (parts[3] && parts[3].toLowerCase() === 'teacher') ? 'teacher' : 'student',
          })
        }
      }
      setBulkUsersPreview(parsed)
      showNotice(`✓ Loaded ${parsed.length} student records from CSV! Review preview and click "Import".`, 'success')
    }
    reader.readAsText(file)
  }

  const handleDownloadSampleCsv = () => {
    const sample = "name,email,password\nAlex Johnson,alex.j@college.edu,Student@123\nEmily Clark,emily.c@college.edu,Student@123\nMichael Smith,michael.s@college.edu,Student@123\nSophia Davis,sophia.d@college.edu,Student@123\nDavid Wilson,david.w@college.edu,Student@123"
    const blob = new Blob([sample], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'students_import_template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExecuteBulkImport = async () => {
    if (!bulkUsersPreview.length) {
      return showNotice('Please choose a CSV file with student records first.', 'warning')
    }
    setBulkProcessing(true)
    showNotice(`Processing batch import of ${bulkUsersPreview.length} students...`, 'info')
    try {
      const res = await request('/admin/users/bulk', {
        method: 'POST',
        body: JSON.stringify({
          users: bulkUsersPreview,
          default_password: bulkDefaultPassword,
          course_id: bulkCourseId ? Number(bulkCourseId) : null,
        }),
      })
      showNotice(res.message, 'success')
      setBulkUsersPreview([])
      setBulkProcessing(false)
      loadAll()
    } catch (err) {
      setBulkProcessing(false)
      showNotice(err.message, 'error')
    }
  }

  const handleDeleteUser = async (id, name) => {
    const member = users.find((user) => user.id === id)
    const role = member?.role
    const relatedData = role === 'teacher'
      ? 'Their active sessions will be closed, but courses, schedules, enrollments, attendance history, and audit history will remain.'
      : 'Their enrollments, attendance history, notifications, and audit history will remain.'
    if (!window.confirm(`Archive "${name}"? Sign-in will be disabled and the account will leave the active directory. ${relatedData}`)) return
    try {
      const result = await request(`/admin/users/${id}`, { method: 'DELETE' })
      showNotice(result.message || `Archived ${name}.`, 'info')
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  const handleResetDevice = async (user) => {
    if (!window.confirm(`Reset the registered phone for ${user.name}? Their next successful mobile check-in will bind the account to the phone they use then. Attendance history will remain.`)) return
    try {
      const result = await request(`/admin/users/${user.id}/reset-device`, { method: 'POST' })
      showNotice(result.message || `Device registration reset for ${user.name}.`, 'success')
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  // 4-Corner Geolocation capture handler with multi-sample satellite lock
  const handleCaptureCorner = (index) => {
    setActiveCornerIndex(index)
    showNotice(`Stand at Corner ${index + 1} and hold still while the device finds your location (up to 15 seconds)...`, 'info')

    startParallelGPS({
      timeoutMs: 15000,
      onProgress: (info) => {
        showNotice(`Corner ${index + 1}: Sampling fix #${info.sampleCount} (Accuracy: ±${info.accuracy.toFixed(1)}m)...`, 'info')
      },
      onFinish: (fix) => {
        const acc = fix.accuracy
        setRoomForm((prev) => {
          const updated = [...prev.corners]
          updated[index] = {
            ...updated[index],
            lat: String(fix.latitude),
            lng: String(fix.longitude),
            accuracy: acc.toFixed(1),
          }
          return { ...prev, corners: updated }
        })
        setActiveCornerIndex(null)
        if (acc > 25) {
          showNotice(
            `Corner ${index + 1} captured with low accuracy (±${acc.toFixed(1)}m). Turn on High Accuracy/Precise Location for a better point. You can still save it.`,
            'warning'
          )
        } else {
          showNotice(
            `✓ Corner ${index + 1} captured: ${fix.latitude.toFixed(6)}, ${fix.longitude.toFixed(6)} (±${acc.toFixed(1)}m accuracy)`,
            'success'
          )
        }
      },
      onError: (err) => {
        setActiveCornerIndex(null)
        const message = err.code === 1
          ? 'Location permission is blocked. Allow location access for this site in your browser settings, then turn on High Accuracy/Precise Location.'
          : err.code === 2
          ? 'This device could not determine its location. Turn on device Location and High Accuracy/Precise Location, then try near a window or outdoors.'
          : err.code === 3 || /timed out/i.test(err.message)
          ? 'No location fix arrived within 15 seconds. Turn on Precise/High Accuracy location and try on a phone near a window or outdoors.'
          : err.message
        showNotice(`GPS Capture Error: ${message}`, 'error')
      },
    })
  }


  // Create Classroom with 4 Corners & 5m Buffer
  const handleCreateClassroom = async (e) => {
    e.preventDefault()
    for (let i = 0; i < 4; i++) {
      if (!roomForm.corners[i].lat || !roomForm.corners[i].lng) {
        showNotice(`Please capture coordinates for Corner ${i + 1} before saving.`, 'warning')
        return
      }
    }
    try {
      await request('/admin/classrooms', {
        method: 'POST',
        body: JSON.stringify({
          building: roomForm.building,
          room_number: roomForm.room_number,
          floor: Number(roomForm.floor),
          buffer_m: Number(roomForm.buffer_m || 5),
          corners: roomForm.corners.map((c) => ({
            lat: Number(c.lat),
            lng: Number(c.lng),
          })),
        }),
      })
      showNotice(`✓ Lecture Hall "${roomForm.room_number}" saved with 4-corner boundary & 5m buffer!`, 'success')
      setRoomForm({
        building: 'Main Academic Block',
        room_number: '',
        floor: '1',
        buffer_m: '5',
        corners: [
          { lat: '', lng: '', label: 'Corner 1 (e.g. NW Front Door)' },
          { lat: '', lng: '', label: 'Corner 2 (e.g. NE Window Edge)' },
          { lat: '', lng: '', label: 'Corner 3 (e.g. SE Back Corner)' },
          { lat: '', lng: '', label: 'Corner 4 (e.g. SW Back Door)' },
        ],
      })
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  const handleDeleteClassroom = async (id, room) => {
    if (!window.confirm(`Delete Classroom "${room}"?`)) return
    try {
      await request(`/admin/classrooms/${id}`, { method: 'DELETE' })
      showNotice(`Deleted classroom ${room}`, 'info')
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  // Create Course
  const handleCreateCourse = async (e) => {
    e.preventDefault()
    try {
      await request('/admin/courses', {
        method: 'POST',
        body: JSON.stringify({
          code: courseForm.code,
          name: courseForm.name,
          section: courseForm.section,
          classroom_id: Number(courseForm.classroom_id),
          teacher_id: Number(courseForm.teacher_id),
        }),
      })
      showNotice(`✓ Academic Course "${courseForm.code}" created!`, 'success')
      setCourseForm((prev) => ({ ...prev, code: '', name: '', section: 'A' }))
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  const handleDeleteCourse = async (id, code) => {
    if (!window.confirm(`Delete course "${code}"?`)) return
    try {
      await request(`/admin/courses/${id}`, { method: 'DELETE' })
      showNotice(`Deleted course ${code}`, 'info')
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  // Enroll Student
  const handleEnrollStudent = async (e) => {
    e.preventDefault()
    try {
      await request('/admin/enrollments', {
        method: 'POST',
        body: JSON.stringify({
          course_id: Number(enrollForm.course_id),
          student_id: Number(enrollForm.student_id),
        }),
      })
      showNotice(`✓ Student enrolled in course successfully!`, 'success')
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  const handleDeleteEnrollment = async (id) => {
    try {
      await request(`/admin/enrollments/${id}`, { method: 'DELETE' })
      showNotice('Student un-enrolled from course roster.', 'info')
      loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    }
  }

  const handleEnrollmentCsvUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const rows = parseCsvMatrix(await file.text())
      if (!rows.length) throw new Error('The CSV file is empty.')
      const header = rows[0].map((value) => value.toLowerCase().replace(/[\s-]+/g, '_'))
      const emailColumn = header.findIndex((value) => ['email', 'student_email', 'institutional_email'].includes(value))
      const hasHeader = emailColumn >= 0
      const column = hasHeader ? emailColumn : 0
      const emails = [...new Set(rows.slice(hasHeader ? 1 : 0).map((row) => (row[column] || '').trim().toLowerCase()).filter(Boolean))]
      if (!emails.length) throw new Error('No student email addresses were found. Use a student_email column or put emails in the first column.')
      setBulkEnrollEmails(emails)
      showNotice(`Loaded ${emails.length} unique email address${emails.length === 1 ? '' : 'es'} from CSV.`, 'success')
    } catch (err) {
      setBulkEnrollEmails([])
      showNotice(err.message || 'Could not read this CSV file.', 'error')
    }
    event.target.value = ''
  }

  const handleDownloadEnrollmentTemplate = () => {
    const csv = 'student_email\nstudent1@university.edu\nstudent2@university.edu\n'
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'student-enrollment-template.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleBulkEnroll = async () => {
    if (!bulkEnrollCourseId || !bulkEnrollEmails.length) return
    setBulkEnrollBusy(true)
    try {
      const result = await request('/admin/enrollments/bulk', {
        method: 'POST',
        body: JSON.stringify({ course_id: Number(bulkEnrollCourseId), student_emails: bulkEnrollEmails }),
      })
      showNotice(result.message || `Enrolled ${result.created} students; skipped ${result.skipped}.`, 'success')
      setBulkEnrollEmails([])
      await loadAll()
    } catch (err) {
      showNotice(err.message, 'error')
    } finally {
      setBulkEnrollBusy(false)
    }
  }

  const teacherUsers = users.filter((u) => u.role === 'teacher')
  const studentUsers = users.filter((u) => u.role === 'student')

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredEnrollments = enrollments.filter((en) => {
    if (selectedCourseFilter === 'all') return true
    return String(en.course_id) === selectedCourseFilter
  })

  return (
    <div className="admin-portal-wrapper">
      {/* ADMIN SUB-NAVIGATION */}
      <div className="portal-subnav">
        <div className="tab-pill-list">
          <button className={`tab-pill ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
            <Icon name="overview" size={16} /> Campus Overview
          </button>
          <button className={`tab-pill ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
            <Icon name="users" size={16} /> Faculty & Students ({users.length})
          </button>
          <button className={`tab-pill ${tab === 'classrooms' ? 'active' : ''}`} onClick={() => setTab('classrooms')}>
            <Icon name="building" size={16} /> Lecture Halls & GPS ({classrooms.length})
          </button>
          <button className={`tab-pill ${tab === 'courses' ? 'active' : ''}`} onClick={() => setTab('courses')}>
            <Icon name="book" size={16} /> Courses & Subjects ({courses.length})
          </button>
          <button className={`tab-pill ${tab === 'enrollments' ? 'active' : ''}`} onClick={() => setTab('enrollments')}>
            <Icon name="list" size={16} /> Student Enrolments ({enrollments.length})
          </button>
        </div>
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="portal-content">
          {dashboardLoadError && (
            <div className="admin-load-banner" role="alert">
              <div>
                <strong>Dashboard totals are unavailable.</strong>
                <span> They are shown as dashes instead of zero. Check your connection and try again.</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={loadAll} disabled={dashboardLoading}>
                {dashboardLoading ? 'Refreshing…' : 'Retry'}
              </button>
            </div>
          )}
          <div className="dashboard-stats-grid">
            <div className="stat-card stat-blue">
              <div className="stat-icon-wrap"><Icon name="users" size={24} /></div>
              <div className="stat-data">
                <div className="stat-number">{dashboard?.students ?? (dashboardLoading ? '…' : dashboardLoadError ? '—' : 0)}</div>
                <div className="stat-title">Enrolled Students</div>
              </div>
              <div className="stat-footer">Active student accounts</div>
            </div>

            <div className="stat-card stat-purple">
              <div className="stat-icon-wrap"><Icon name="shield" size={24} /></div>
              <div className="stat-data">
                <div className="stat-number">{dashboard?.teachers ?? (dashboardLoading ? '…' : dashboardLoadError ? '—' : 0)}</div>
                <div className="stat-title">Faculty Members</div>
              </div>
              <div className="stat-footer">Lecturers & Professors</div>
            </div>

            <div className="stat-card stat-green">
              <div className="stat-icon-wrap"><Icon name="book" size={24} /></div>
              <div className="stat-data">
                <div className="stat-number">{dashboard?.courses ?? (dashboardLoading ? '…' : dashboardLoadError ? '—' : 0)}</div>
                <div className="stat-title">Academic Courses</div>
              </div>
              <div className="stat-footer">Active this semester</div>
            </div>

            <div className="stat-card stat-amber">
              <div className="stat-icon-wrap"><Icon name="building" size={24} /></div>
              <div className="stat-data">
                <div className="stat-number">{dashboard?.classrooms ?? (dashboardLoading ? '…' : dashboardLoadError ? '—' : 0)}</div>
                <div className="stat-title">Geofenced Halls</div>
              </div>
              <div className="stat-footer">Classrooms with GPS setup</div>
            </div>

            <div className="stat-card stat-indigo">
              <div className="stat-icon-wrap"><Icon name="qr" size={24} /></div>
              <div className="stat-data">
                <div className="stat-number">{dashboard?.sessions ?? (dashboardLoading ? '…' : dashboardLoadError ? '—' : 0)}</div>
                <div className="stat-title">Total Sessions Held</div>
              </div>
              <div className="stat-footer">Recorded lectures</div>
            </div>
          </div>

          <div className="admin-quick-setup-card card">
            <div className="card-header-styled">
              <div>
                <span className="subhead-pill">CAMPUS SETUP WORKFLOW</span>
                <h2>Institution Setup & Provisioning Guide</h2>
                <p>Follow these 4 simple steps to onboard your academic semester:</p>
              </div>
            </div>

            <div className="workflow-steps-grid">
              <div className="workflow-card" onClick={() => setTab('users')}>
                <div className="step-badge">01</div>
                <div className="workflow-icon"><Icon name="users" size={22} /></div>
                <h3>1. Register Members</h3>
                <p>Create student accounts and faculty members with login credentials.</p>
                <span className="step-link">Go to User Directory →</span>
              </div>

              <div className="workflow-card" onClick={() => setTab('classrooms')}>
                <div className="step-badge">02</div>
                <div className="workflow-icon"><Icon name="location" size={22} /></div>
                <h3>2. Set Lecture Halls & GPS</h3>
                <p>Register room numbers and use the 1-click GPS fetch to set exact geofences.</p>
                <span className="step-link">Configure Lecture Halls →</span>
              </div>

              <div className="workflow-card" onClick={() => setTab('courses')}>
                <div className="step-badge">03</div>
                <div className="workflow-icon"><Icon name="book" size={22} /></div>
                <h3>3. Create Courses</h3>
                <p>Assign professors, classroom halls, and section numbers to subjects.</p>
                <span className="step-link">Create Subjects & Courses →</span>
              </div>

              <div className="workflow-card" onClick={() => setTab('enrollments')}>
                <div className="step-badge">04</div>
                <div className="workflow-icon"><Icon name="list" size={22} /></div>
                <h3>4. Enroll Students</h3>
                <p>Link students into their enrolled courses so they can scan into lectures.</p>
                <span className="step-link">Manage Student Rosters →</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. USERS MANAGEMENT */}
      {tab === 'users' && (
        <div className="portal-content two-col-layout">
          <div className="form-panel card">
            <div className="sub-tab-switcher">
              <button
                type="button"
                className={`sub-tab-btn ${userSubTab === 'single' ? 'active' : ''}`}
                onClick={() => setUserSubTab('single')}
              >
                👤 Single
              </button>
              <button
                type="button"
                className={`sub-tab-btn ${userSubTab === 'bulk' ? 'active' : ''}`}
                onClick={() => setUserSubTab('bulk')}
              >
                📁 Bulk CSV (100+)
              </button>
            </div>

            {userSubTab === 'single' ? (
              <>
                <div className="panel-header">
                  <span className="subhead-pill">USER PROVISIONING</span>
                  <h3>Register Member</h3>
                  <p>Add a single faculty member or student account.</p>
                </div>

                <form onSubmit={handleCreateUser} className="styled-form">
                  <div className="input-group">
                    <label>Full Name</label>
                    <input
                      value={userForm.name}
                      onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                      placeholder="e.g. Dr. Robert Vance / Sarah Jenkins"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Institutional Email</label>
                    <input
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      type="email"
                      placeholder="e.g. s.jenkins@university.edu"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Default Password</label>
                    <input
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      type="password"
                      minLength={6}
                      placeholder="Minimum 6 characters"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Account Role</label>
                    <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                      <option value="student">Student (Undergraduate / Postgraduate)</option>
                      <option value="teacher">Faculty Member / Professor</option>
                    </select>
                  </div>

                  <button type="submit" className="btn btn-primary btn-block">
                    <Icon name="plus" size={16} /> Register Member
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="panel-header">
                  <span className="subhead-pill">BATCH ONBOARDING</span>
                  <h3>Bulk CSV Student Import</h3>
                  <p>Import an entire class or semester batch of 100+ students instantly.</p>
                </div>

                <div className="bulk-template-bar">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadSampleCsv}>
                    <Icon name="download" size={14} /> Download Sample Template
                  </button>
                </div>

                <div className="styled-form">
                  <div className="input-group">
                    <label>Upload .CSV File</label>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvFileUpload}
                      className="file-input-styled"
                    />
                  </div>

                  <div className="input-group">
                    <label>Default Password (if not in CSV)</label>
                    <input
                      value={bulkDefaultPassword}
                      onChange={(e) => setBulkDefaultPassword(e.target.value)}
                      placeholder="Student@123"
                    />
                  </div>

                  <div className="input-group">
                    <label>Auto-enroll into Course (Optional)</label>
                    <select value={bulkCourseId} onChange={(e) => setBulkCourseId(e.target.value)}>
                      <option value="">None (Don't auto-enroll)</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.name} ({c.section})
                        </option>
                      ))}
                    </select>
                  </div>

                  {bulkUsersPreview.length > 0 && (
                    <div className="bulk-preview-summary">
                      <strong>📋 {bulkUsersPreview.length} Records Parsed</strong>
                      <div className="mini-preview-list">
                        {bulkUsersPreview.slice(0, 3).map((item, idx) => (
                          <div key={idx} className="preview-row">
                            <span>{item.name}</span>
                            <span className="id-sub">{item.email}</span>
                          </div>
                        ))}
                        {bulkUsersPreview.length > 3 && (
                          <div className="more-count">...and {bulkUsersPreview.length - 3} more students</div>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={handleExecuteBulkImport}
                    disabled={!bulkUsersPreview.length || bulkProcessing}
                  >
                    {bulkProcessing ? '⏳ Importing...' : `🚀 Import ${bulkUsersPreview.length} Students Now`}
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="table-panel card">
            <div className="panel-header-with-search">
              <div>
                <span className="subhead-pill">DIRECTORY</span>
                <h3>Campus Directory ({usersLoading ? '…' : usersLoadError ? 'unavailable' : users.length})</h3>
              </div>
              <div className="search-box">
                <Icon name="search" size={16} />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, or role..."
                />
              </div>
            </div>

            <div className="styled-table-wrapper">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {usersLoading ? (
                    <tr><td colSpan={4}>Loading registered accounts…</td></tr>
                  ) : usersLoadError ? (
                    <tr><td colSpan={4}>Could not load the directory: {usersLoadError}</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr><td colSpan={4}>{searchQuery ? 'No accounts match your search.' : 'No accounts are registered yet.'}</td></tr>
                  ) : filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="user-cell">
                          <div className={`mini-avatar avatar-${u.role}`}>{u.name.charAt(0).toUpperCase()}</div>
                          <div>
                            <strong>{u.name}</strong>
                            <div className="id-sub">ID #{u.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge badge-${u.role}`}>{u.role}</span>
                        {!u.active && <div className="id-sub">Inactive account</div>}
                      </td>
                      <td className="text-right">
                        {String(u.id) !== String(currentUserId) ? (
                          <div className="directory-actions">
                            {u.bound_device_id && (
                              <button className="btn-reset-device" onClick={() => handleResetDevice(u)} title="Allow this account to bind a different phone">
                                Reset device
                              </button>
                            )}
                            <button className="btn-action-danger" onClick={() => handleDeleteUser(u.id, u.name)} title="Archive account">
                              <Icon name="trash" size={14} />
                            </button>
                          </div>
                        ) : <span className="id-sub">Signed-in account</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. CLASSROOMS & GPS */}
      {tab === 'classrooms' && (
        <div className="portal-content two-col-layout">
          <div className="form-panel card">
            <div className="panel-header">
              <span className="subhead-pill">PHYSICAL INFRASTRUCTURE</span>
              <h3>Add Lecture Hall</h3>
              <p>Configure room details and GPS geofencing perimeter.</p>
            </div>

            <form onSubmit={handleCreateClassroom} className="styled-form">
              <div className="input-group">
                <label>Building / Block</label>
                <input
                  value={roomForm.building}
                  onChange={(e) => setRoomForm({ ...roomForm, building: e.target.value })}
                  placeholder="e.g. Science & Engineering Block"
                  required
                />
              </div>

              <div className="row-2">
                <div className="input-group">
                  <label>Room Number</label>
                  <input
                    value={roomForm.room_number}
                    onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
                    placeholder="e.g. Hall 302"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Floor</label>
                  <input
                    value={roomForm.floor}
                    onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })}
                    type="number"
                    required
                  />
                </div>
              </div>

              <div className="gps-config-box">
                <div className="gps-box-header">
                  <div>
                    <strong>4-Corner Boundary Perimeter (Rectangle)</strong>
                    <div className="hint-text">Walk to each corner of the room and tap capture</div>
                  </div>
                  <span className="status-tag status-present">Strict 4-Point Geofence</span>
                </div>

                <div className="corners-grid">
                  {roomForm.corners.map((corner, idx) => (
                    <div key={idx} className="corner-card">
                      <div className="corner-card-top">
                        <span className="corner-num-badge">Corner {idx + 1}</span>
                        <span className="corner-label-text">{corner.label}</span>
                        {corner.lat && corner.lng ? (
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            {Number(corner.accuracy) > 25 ? (
                              <span className="status-tag status-late">Captured · low accuracy</span>
                            ) : (
                              <span className="status-tag status-present">✓ Captured</span>
                            )}
                            {corner.accuracy && (
                              <span className={`accuracy-pill-tag ${Number(corner.accuracy) > 25 ? 'accuracy-pill-low' : ''}`}>
                                ±{corner.accuracy}m
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="status-tag status-late">Pending</span>
                        )}
                      </div>

                      <div className="corner-coords-row">
                        <input
                          value={corner.lat}
                          onChange={(e) => {
                            const val = e.target.value
                            setRoomForm((prev) => {
                              const updated = [...prev.corners]
                              updated[idx] = { ...updated[idx], lat: val }
                              return { ...prev, corners: updated }
                            })
                          }}
                          placeholder="Latitude"
                          className="compact-input"
                          required
                        />
                        <input
                          value={corner.lng}
                          onChange={(e) => {
                            const val = e.target.value
                            setRoomForm((prev) => {
                              const updated = [...prev.corners]
                              updated[idx] = { ...updated[idx], lng: val }
                              return { ...prev, corners: updated }
                            })
                          }}
                          placeholder="Longitude"
                          className="compact-input"
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleCaptureCorner(idx)}
                          disabled={activeCornerIndex !== null}
                          title={`Walk to Corner ${idx + 1} and tap to record GPS with 3s satellite lock`}
                        >
                          <Icon name="location" size={12} />
                          {activeCornerIndex === idx ? 'Locking...' : 'Capture'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="input-group" style={{ marginTop: '14px' }}>
                  <label>
                    Perimeter Wall Buffer: <strong>{roomForm.buffer_m} meters</strong>
                  </label>
                  <div className="hint-text" style={{ marginBottom: '6px' }}>
                    Tolerance margin outside the 4 walls to absorb natural indoor multi-path satellite drift
                  </div>
                  <div className="radius-presets">
                    <button
                      type="button"
                      className={`preset-btn ${roomForm.buffer_m === '5' ? 'active' : ''}`}
                      onClick={() => setRoomForm({ ...roomForm, buffer_m: '5' })}
                    >
                      5m (Standard)
                    </button>
                    <button
                      type="button"
                      className={`preset-btn ${roomForm.buffer_m === '8' ? 'active' : ''}`}
                      onClick={() => setRoomForm({ ...roomForm, buffer_m: '8' })}
                    >
                      8m (Indoor Recommended)
                    </button>
                    <button
                      type="button"
                      className={`preset-btn ${roomForm.buffer_m === '12' ? 'active' : ''}`}
                      onClick={() => setRoomForm({ ...roomForm, buffer_m: '12' })}
                    >
                      12m (Concrete Hall)
                    </button>
                    <button
                      type="button"
                      className={`preset-btn ${roomForm.buffer_m === '15' ? 'active' : ''}`}
                      onClick={() => setRoomForm({ ...roomForm, buffer_m: '15' })}
                    >
                      15m (Deep Interior)
                    </button>
                  </div>
                </div>

              </div>

              <button type="submit" className="btn btn-primary btn-block">
                <Icon name="plus" size={16} /> Save Lecture Hall
              </button>
            </form>
          </div>

          <div className="table-panel card">
            <div className="panel-header">
              <span className="subhead-pill">CAMPUS HALLS</span>
              <h3>Configured Lecture Rooms ({classrooms.length})</h3>
            </div>

            <div className="styled-table-wrapper">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Room & Building</th>
                    <th>Floor</th>
                    <th>Geofence Boundary</th>
                    <th>Buffer Margin</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {classrooms.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.room_number}</strong>
                        <div className="id-sub">{c.building}</div>
                      </td>
                      <td>Floor {c.floor}</td>
                      <td>
                        {c.corners && c.corners.length >= 4 ? (
                          <span className="coordinate-pill" title={c.corners.map((p, i) => `C${i+1}: ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`).join(' | ')}>
                            <Icon name="shield" size={12} /> ⬡ 4-Corner Rectangular Polygon
                          </span>
                        ) : (
                          <span className="coordinate-pill">
                            <Icon name="location" size={12} /> {c.latitude?.toFixed(4)}, {c.longitude?.toFixed(4)}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="radius-pill">±{c.buffer_m || 5}m buffer</span>
                      </td>
                      <td className="text-right">
                        <button className="btn-action-danger" onClick={() => handleDeleteClassroom(c.id, c.room_number)}>
                          <Icon name="trash" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. COURSES */}
      {tab === 'courses' && (
        <div className="portal-content two-col-layout">
          <div className="form-panel card">
            <div className="panel-header">
              <span className="subhead-pill">ACADEMIC CURRICULUM</span>
              <h3>Create Course</h3>
              <p>Add subjects and assign faculty & lecture rooms.</p>
            </div>

            <form onSubmit={handleCreateCourse} className="styled-form">
              <div className="row-2">
                <div className="input-group">
                  <label>Course Code</label>
                  <input
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    placeholder="e.g. CS-301"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Section / Batch</label>
                  <input
                    value={courseForm.section}
                    onChange={(e) => setCourseForm({ ...courseForm, section: e.target.value })}
                    placeholder="e.g. Sec A / Batch 2026"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Course Name / Title</label>
                <input
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  placeholder="e.g. Distributed Systems & Cloud Computing"
                  required
                />
              </div>

              <div className="input-group">
                <label>Assigned Professor / Faculty</label>
                <select
                  value={courseForm.teacher_id}
                  onChange={(e) => setCourseForm({ ...courseForm, teacher_id: e.target.value })}
                  required
                >
                  <option value="" disabled>Select Faculty</option>
                  {teacherUsers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Assigned Lecture Hall</label>
                <select
                  value={courseForm.classroom_id}
                  onChange={(e) => setCourseForm({ ...courseForm, classroom_id: e.target.value })}
                  required
                >
                  <option value="" disabled>Select Lecture Hall</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.room_number} — {c.building} (Floor {c.floor})
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={!teacherUsers.length || !classrooms.length}>
                <Icon name="plus" size={16} /> Create Course
              </button>
            </form>
          </div>

          <div className="table-panel card">
            <div className="panel-header">
              <span className="subhead-pill">COURSE CATALOG</span>
              <h3>Active Semester Courses ({courses.length})</h3>
            </div>

            <div className="styled-table-wrapper">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Code & Section</th>
                    <th>Course Title</th>
                    <th>Faculty</th>
                    <th>Room</th>
                    <th>Enrolled</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((co) => (
                    <tr key={co.id}>
                      <td>
                        <strong>{co.code}</strong>
                        <div className="id-sub">{co.section}</div>
                      </td>
                      <td>{co.name}</td>
                      <td>
                        <span className="faculty-chip">{co.teacher}</span>
                      </td>
                      <td>{co.classroom}</td>
                      <td>
                        <span className="count-badge">{co.enrolled_count} Students</span>
                      </td>
                      <td className="text-right">
                        <button className="btn-action-danger" onClick={() => handleDeleteCourse(co.id, co.code)}>
                          <Icon name="trash" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. ENROLLMENTS */}
      {tab === 'enrollments' && (
        <div className="portal-content two-col-layout">
          <div className="form-panel card">
            <div className="sub-tab-switcher" role="tablist" aria-label="Enrollment method">
              <button type="button" className={`sub-tab-btn ${enrollSubTab === 'single' ? 'active' : ''}`} onClick={() => setEnrollSubTab('single')}>Single</button>
              <button type="button" className={`sub-tab-btn ${enrollSubTab === 'bulk' ? 'active' : ''}`} onClick={() => setEnrollSubTab('bulk')}>Bulk CSV</button>
            </div>
            {enrollSubTab === 'single' ? (
              <>
            <div className="panel-header">
              <span className="subhead-pill">STUDENT ROSTER</span>
              <h3>Enroll Student</h3>
              <p>Assign a student into a registered academic subject.</p>
            </div>

            <form onSubmit={handleEnrollStudent} className="styled-form">
              <div className="input-group">
                <label>Select Course</label>
                <select
                  value={enrollForm.course_id}
                  onChange={(e) => setEnrollForm({ ...enrollForm, course_id: e.target.value })}
                  required
                >
                  <option value="" disabled>Select Course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name} ({c.section})
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Select Student</label>
                <select
                  value={enrollForm.student_id}
                  onChange={(e) => setEnrollForm({ ...enrollForm, student_id: e.target.value })}
                  required
                >
                  <option value="" disabled>Select Student</option>
                  {studentUsers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={!courses.length || !studentUsers.length}>
                <Icon name="plus" size={16} /> Enroll Student in Course
              </button>
            </form>
              </>
            ) : (
              <>
                <div className="panel-header">
                  <span className="subhead-pill">BATCH ENROLLMENT</span>
                  <h3>Enroll Students from CSV</h3>
                  <p>Enroll existing student accounts in one course using their email addresses.</p>
                </div>
                <div className="bulk-template-bar">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownloadEnrollmentTemplate}>
                    <Icon name="download" size={14} /> Download CSV Template
                  </button>
                </div>
                <div className="styled-form">
                  <div className="input-group">
                    <label>Select Course</label>
                    <select value={bulkEnrollCourseId} onChange={(e) => setBulkEnrollCourseId(e.target.value)} required>
                      <option value="">Select Course</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name} ({c.section})</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Upload student email CSV</label>
                    <input type="file" accept=".csv,text/csv" onChange={handleEnrollmentCsvUpload} className="file-input-styled" />
                    <small>Use a <code>student_email</code> column, or put one email per row in the first column.</small>
                  </div>
                  {bulkEnrollEmails.length > 0 && (
                    <div className="bulk-preview-summary">
                      <strong>📋 {bulkEnrollEmails.length} unique student emails ready</strong>
                      <div className="mini-preview-list">
                        {bulkEnrollEmails.slice(0, 5).map((email) => <div key={email} className="preview-row"><span>{email}</span></div>)}
                        {bulkEnrollEmails.length > 5 && <div className="more-count">...and {bulkEnrollEmails.length - 5} more</div>}
                      </div>
                    </div>
                  )}
                  <button type="button" className="btn btn-primary btn-block" onClick={handleBulkEnroll} disabled={!bulkEnrollCourseId || !bulkEnrollEmails.length || bulkEnrollBusy}>
                    {bulkEnrollBusy ? '⏳ Enrolling...' : `Enroll ${bulkEnrollEmails.length || ''} Students`}
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="table-panel card">
            <div className="panel-header-with-search">
              <div>
                <span className="subhead-pill">ENROLLMENTS</span>
                <h3>Course Rosters ({enrollments.length})</h3>
              </div>
              <div className="filter-select-wrap">
                <select value={selectedCourseFilter} onChange={(e) => setSelectedCourseFilter(e.target.value)}>
                  <option value="all">All Courses</option>
                  {courses.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.code} ({c.section})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="styled-table-wrapper">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Course Code</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnrollments.map((en) => (
                    <tr key={en.id}>
                      <td>
                        <strong>{en.student_name}</strong>
                      </td>
                      <td>{en.student_email}</td>
                      <td>
                        <span className="course-code-pill">{en.course_code}</span>
                      </td>
                      <td className="text-right">
                        <button className="btn-action-danger" onClick={() => handleDeleteEnrollment(en.id)}>
                          <Icon name="trash" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// =========================================================================
// 2. COLLEGE FACULTY (TEACHER) PORTAL
// =========================================================================
function CollegeFacultyPortal(p) {
  const [secondsLeft, setSecondsLeft] = useState(25)
  const [searchStudent, setSearchStudent] = useState('')

  useEffect(() => {
    if (!p.session) return
    setSecondsLeft(25)
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 25))
    }, 1000)
    return () => clearInterval(interval)
  }, [p.session?.qr_token])

  const filteredEnrolled = p.enrolledStatus.filter((st) =>
    st.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
    st.email.toLowerCase().includes(searchStudent.toLowerCase())
  )

  const presentCount = p.enrolledStatus.filter((st) => st.status === 'present').length
  const totalCount = p.enrolledStatus.length
  const attendanceRate = totalCount ? Math.round((presentCount / totalCount) * 100) : 0

  return (
    <div className="faculty-portal-wrapper">
      {/* LAUNCH SESSION CARD */}
      <section className="card faculty-start-card">
        <div className="faculty-header-row">
          <div>
            <span className="subhead-pill">LECTURE CONTROL PANEL</span>
            <h2>Conduct Live Class Attendance</h2>
            <p>Select your assigned course to generate a dynamic rotating QR session on the projector.</p>
          </div>
        </div>

        <div className="faculty-form-grid">
          <div className="input-group">
            <label>Select Course / Lecture</label>
            <select value={p.courseId} onChange={(e) => p.setCourseId(e.target.value)}>
              {p.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name} ({c.section}) [Room {c.room}]
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Session Duration</label>
            <select value={p.minutes} onChange={(e) => p.setMinutes(e.target.value)}>
              <option value="5">5 Minutes (Quick Attendance)</option>
              <option value="10">10 Minutes (Standard)</option>
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes</option>
              <option value="60">60 Minutes (Full Lecture)</option>
            </select>
          </div>

          <div className="btn-align-end">
            <button className="btn btn-primary btn-lg" onClick={p.createSession} disabled={!p.courseId || p.session}>
              <Icon name="qr" size={18} /> Launch Projector QR Session →
            </button>
          </div>
        </div>
      </section>

      {/* ACTIVE LIVE SESSION */}
      {p.session && (
        <div className="live-session-split">
          {/* PROJECTOR QR DISPLAY */}
          <div className="card projector-qr-card">
            <div className="live-header">
              <span className="live-pulse-badge">
                <span className="live-dot"></span> LIVE LECTURE IN PROGRESS
              </span>
              <h3>Projector QR Code</h3>
              <p>Display this screen to students inside the lecture hall</p>
            </div>

            <div className="projector-qr-wrapper">
              <img
                src={`data:image/png;base64,${p.session.qr_png_base64}`}
                alt="Live Classroom QR"
                className="live-qr-image"
              />
              <div className="qr-timer-ring">
                <div className="timer-bar" style={{ width: `${(secondsLeft / 25) * 100}%` }}></div>
              </div>
            </div>

            <div className="qr-status-meta">
              <div className="countdown-text">
                <Icon name="clock" size={16} /> QR refreshes in: <strong>{secondsLeft}s</strong>
              </div>
              <div className="expiry-text">
                Session expires at {new Date(`${p.session.expires_at}Z`).toLocaleTimeString()}
              </div>
            </div>

            <button className="btn btn-danger btn-block" onClick={p.closeSession}>
              End Session & Send Defaulter Alerts
            </button>
          </div>

          {/* REAL-TIME ATTENDANCE ROSTER & OVERRIDES */}
          <div className="card live-roster-card">
            <div className="roster-header-styled">
              <div>
                <span className="subhead-pill">REAL-TIME ROSTER</span>
                <h3>Classroom Attendance</h3>
              </div>
              <div className="roster-metrics-badge">
                <strong>{presentCount} / {totalCount}</strong> Present ({attendanceRate}%)
                {p.enrolledStatus.filter((s) => s.status === 'needs_review').length > 0 && (
                  <span className="roster-review-alert-badge">
                    ⚠️ {p.enrolledStatus.filter((s) => s.status === 'needs_review').length} Review Needed
                  </span>
                )}
              </div>
            </div>

            <div className="roster-search-bar">
              <Icon name="search" size={14} />
              <input
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                placeholder="Search student by name or email..."
              />
            </div>

            <div className="styled-table-wrapper" style={{ maxHeight: '380px', overflowY: 'auto' }}>
              <table className="styled-table compact">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Distance</th>
                    <th className="text-right">Manual Override</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnrolled.map((st) => (
                    <tr key={st.student_id}>
                      <td>
                        <strong>{st.name}</strong>
                        <div className="id-sub">{st.email}</div>
                        {st.review_reason && (
                          <div className="roster-review-reason-text">⚠️ {st.review_reason}</div>
                        )}
                      </td>
                      <td>
                        <span className={`status-tag status-${st.status}`}>
                          {st.status === 'needs_review' ? 'Needs Review' : st.status}
                        </span>
                      </td>
                      <td>
                        {st.distance_m != null ? (
                          <span className="dist-text">
                            {st.distance_m}m
                            {st.gps_accuracy_m != null ? ` (±${st.gps_accuracy_m}m)` : ''}
                          </span>
                        ) : (
                          <span className="dist-text muted">—</span>
                        )}
                      </td>
                      <td className="text-right">
                        <div className="override-btn-group">
                          {st.status !== 'present' && (
                            <button
                              className="btn-mini btn-mini-success"
                              onClick={() => p.manualMark(st.student_id, 'present')}
                            >
                              Present
                            </button>
                          )}
                          {st.status !== 'late' && (
                            <button
                              className="btn-mini btn-mini-warning"
                              onClick={() => p.manualMark(st.student_id, 'late')}
                            >
                              Late
                            </button>
                          )}
                          {st.status !== 'absent' && (
                            <button
                              className="btn-mini btn-mini-danger"
                              onClick={() => p.manualMark(st.student_id, 'absent')}
                            >
                              Absent
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COURSE REPORTS & ANALYTICS */}
      <section className="card faculty-reports-card">
        <div className="reports-header-styled">
          <div>
            <span className="subhead-pill">ACADEMIC AUDIT</span>
            <h2>Course Attendance Analytics & Defaulters</h2>
            <p>View semester percentages and download official university reports.</p>
          </div>

          <div className="reports-action-bar">
            <div className="threshold-pill-selector">
              <span>Defaulter Cutoff:</span>
              <select value={p.reportThreshold} onChange={(e) => p.setReportThreshold(e.target.value)}>
                <option value="60">60%</option>
                <option value="70">70%</option>
                <option value="75">75% (University Norm)</option>
                <option value="80">80%</option>
                <option value="85">85%</option>
              </select>
            </div>

            <button className="btn btn-primary" onClick={p.loadReport} disabled={!p.courseId}>
              Generate Report
            </button>
            <button className="btn btn-secondary" onClick={() => p.download('csv')}>
              <Icon name="download" size={14} /> CSV
            </button>
            <button className="btn btn-secondary" onClick={() => p.download('pdf')}>
              <Icon name="download" size={14} /> Official PDF
            </button>
          </div>
        </div>

        {p.report && (
          <div className="report-results-wrapper">
            <div className="report-course-banner">
              <strong>{p.report.course.code}</strong>: {p.report.course.name} ({p.report.course.section})
            </div>

            <div className="styled-table-wrapper">
              <table className="styled-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Institutional Email</th>
                    <th>Lectures Attended</th>
                    <th>Attendance %</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {p.report.students.map((s) => (
                    <tr key={s.student_id} className={s.is_defaulter ? 'defaulter-row' : ''}>
                      <td><strong>{s.name}</strong></td>
                      <td>{s.email}</td>
                      <td>{s.present} / {s.total} Lectures</td>
                      <td>
                        <div className="pct-bar-wrapper">
                          <strong>{s.percentage}%</strong>
                          <div className="mini-pct-track">
                            <div
                              className={`mini-pct-fill ${s.is_defaulter ? 'fill-bad' : 'fill-good'}`}
                              style={{ width: `${Math.min(s.percentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-tag ${s.is_defaulter ? 'status-defaulter' : 'status-ok'}`}>
                          {s.is_defaulter ? '⚠️ Defaulter' : '✓ Good Standing'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

// =========================================================================
// 3. COLLEGE STUDENT COMPONENT
// =========================================================================
function CollegeStudentPortal(p) {
  return (
    <div className="student-portal-wrapper">
      {/* CHECK-IN CARD */}
      <section className="card student-checkin-card">
        <div className="checkin-header">
          <span className="subhead-pill">CAMPUS CHECK-IN STATION</span>
          <h2>Mark Classroom Attendance</h2>
          <p>Scan the rotating QR code projected by your professor while inside the lecture hall.</p>
        </div>

        {/* 1. Concise Location & Scanner Status Bar */}
        <div className="checkin-status-row">
          {p.locationStatus === 'finding' && (
            <div className="concise-status-pill status-finding">
              <span className="gps-pulse-ring"></span>
              <span>Finding location…</span>
              {p.locationFix && <span className="pill-sub">±{p.locationFix.accuracy.toFixed(1)}m</span>}
            </div>
          )}

          {p.locationStatus === 'ready' && (
            Number(p.locationFix?.accuracy) > 25 ? (
              <div className="concise-status-pill status-warning">
                <Icon name="shield" size={14} />
                <span>GPS accuracy is ±{p.locationFix.accuracy.toFixed(1)}m. Turn on Precise/High Accuracy Location and try near a window or outdoors for a better check-in.</span>
              </div>
            ) : (
              <div className="concise-status-pill status-ready">
                <Icon name="check" size={14} />
                <span>Location ready (±{p.locationFix?.accuracy?.toFixed(1)}m in {p.locationFix?.acquisitionTimeMs}ms)</span>
              </div>
            )
          )}

          {(p.locationStatus === 'error' || p.locationError) && (
            <div className="concise-status-pill status-warning">
              <Icon name="shield" size={14} />
              <span>Location unavailable: {p.locationError || 'Signal lost'}. Allow location access for this site and turn on device Location and Precise/High Accuracy Location. Teacher review enabled.</span>
            </div>
          )}
        </div>

        {/* 2. Success / Needs Review / Error Outcome Cards */}
        {p.checkinStage === 'marked' && (
          <div className="checkin-outcome-box outcome-marked">
            <div className="outcome-icon-circle mark-success">
              <Icon name="check" size={28} />
            </div>
            <div className="outcome-text">
              <h3>Attendance marked</h3>
              <p>{p.checkinResult?.message || '✓ Verified inside classroom boundary'}</p>
              <div className="outcome-diagnostics">
                <span>Boundary: <strong>{p.checkinResult?.distance_m ?? 0}m</strong></span>
                <span>GPS Error: <strong>±{p.checkinResult?.gps_accuracy_m ?? p.locationFix?.accuracy?.toFixed(1) ?? 0}m</strong></span>
                <span>Loc: <strong>{p.checkinResult?.timing?.locMs ?? 0}ms</strong></span>
                <span>Scan: <strong>{p.checkinResult?.timing?.scanMs ?? 0}ms</strong></span>
                <span>Roundtrip: <strong>{p.checkinResult?.timing?.reqMs ?? 0}ms</strong></span>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={p.resetCheckin}>
              Check In Another Lecture
            </button>
          </div>
        )}

        {p.checkinStage === 'needs_review' && (
          <div className="checkin-outcome-box outcome-review">
            <div className="outcome-icon-circle mark-review">
              <Icon name="shield" size={28} />
            </div>
            <div className="outcome-text">
              <h3>Needs teacher review</h3>
              <p className="review-reason-lead">
                {p.checkinResult?.review_reason || 'GPS fix was uncertain indoors near the classroom boundary.'}
              </p>
              <p className="review-explanation">
                Your rotating QR token and registered device were verified. Your attendance has been logged and sent to your professor’s live lecture roster for one-click approval.
              </p>
              <div className="outcome-diagnostics">
                <span>Boundary: <strong>{p.checkinResult?.distance_m ?? 0}m</strong></span>
                <span>GPS Error: <strong>±{p.checkinResult?.gps_accuracy_m ?? 0}m</strong></span>
                <span>Samples: <strong>{p.locationFix?.sampleCount ?? 1}</strong></span>
                <span>Spread: <strong>{p.locationFix?.sampleSpread ?? 0}m</strong></span>
                <span>Loc: <strong>{p.checkinResult?.timing?.locMs ?? 0}ms</strong></span>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={p.resetCheckin}>
              Check In Another Lecture
            </button>
          </div>
        )}

        {p.checkinStage === 'error' && (
          <div className="checkin-outcome-box outcome-danger">
            <div className="outcome-icon-circle mark-danger">✕</div>
            <div className="outcome-text">
              <h3>Check-In Failed</h3>
              <p>{p.checkinResult?.message || 'Unable to verify classroom attendance.'}</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={p.resetCheckin}>
              Try Again
            </button>
          </div>
        )}

        {/* 3. Active Scanning Zone (shown when not yet finalized) */}
        {p.checkinStage !== 'marked' && p.checkinStage !== 'needs_review' && (
          <>
            <div className="scanner-action-zone">
              {p.scanning ? (
                <div className="camera-viewfinder-box">
                  <video className="scanner-video" ref={p.videoRef} autoPlay muted playsInline />
                  <div className="scanner-overlay-grid">
                    <div className="laser-scanner-line"></div>
                  </div>
                  <div className="scanner-instruction-tag">Scan the class QR</div>
                  <button className="btn btn-secondary btn-sm scanner-cancel" onClick={p.stopScanner}>
                    ✕ Close Camera
                  </button>
                </div>
              ) : (
                <div className="open-camera-hero" onClick={p.startScanner}>
                  <div className="cam-icon-circle"><Icon name="camera" size={32} /></div>
                  <h3>Tap to Launch Camera Scanner</h3>
                  <p>Scan the class QR projected on the screen</p>
                </div>
              )}
            </div>

            <div className="qr-input-submit-row">
              <button
                className="btn btn-primary btn-lg"
                onClick={p.checkIn}
                disabled={!p.qrToken || p.checkinStage === 'submitting'}
              >
                <Icon name="location" size={18} />{' '}
                {p.checkinStage === 'submitting'
                  ? 'Verifying…'
                  : p.locationStatus === 'error'
                  ? 'Submit for Teacher Review'
                  : 'Verify Location & Check In'}
              </button>
            </div>
          </>
        )}
      </section>

      {/* STUDENT COURSES & NOTIFICATIONS */}
      <div className="student-dashboard-split">
        <div className="card student-courses-card">
          <div className="panel-header">
            <span className="subhead-pill">MY ACADEMICS</span>
            <h3>Enrolled Courses</h3>
          </div>

          <div className="course-cards-list">
            {p.studentData?.dashboard?.courses?.length ? (
              p.studentData.dashboard.courses.map((c) => {
                const isSafe = c.percentage >= 75
                return (
                  <div key={c.id} className="student-course-item">
                    <div className="course-item-header">
                      <div>
                        <strong>{c.code}</strong> — {c.name}
                        <div className="id-sub">Section: {c.section}</div>
                      </div>
                      <div className={`pct-bubble ${isSafe ? 'bubble-safe' : 'bubble-danger'}`}>
                        {c.percentage}%
                      </div>
                    </div>

                    <div className="course-progress-bar">
                      <div
                        className={`progress-fill ${isSafe ? 'bg-good' : 'bg-bad'}`}
                        style={{ width: `${Math.min(c.percentage, 100)}%` }}
                      ></div>
                    </div>

                    <div className="course-standing-row">
                      <span className={`standing-text ${isSafe ? 'text-good' : 'text-bad'}`}>
                        {isSafe ? '✓ Safe Standing (≥75%)' : '⚠️ Defaulter Risk (<75%)'}
                      </span>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="empty-state">No courses enrolled yet. Please contact your college admin.</div>
            )}
          </div>
        </div>

        <div className="card student-notifs-card">
          <div className="panel-header">
            <span className="subhead-pill">ALERTS & NOTICES</span>
            <h3>Campus Notifications</h3>
          </div>

          <div className="notif-list">
            {p.studentData?.notifications?.length ? (
              p.studentData.notifications.map((n) => (
                <div key={n.id} className="notif-item-card">
                  <div className="notif-icon"><Icon name="bell" size={16} /></div>
                  <div className="notif-body">
                    <p>{n.message}</p>
                    <span className="notif-time">{new Date(`${n.created_at}Z`).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">No notifications. You are all caught up!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App


