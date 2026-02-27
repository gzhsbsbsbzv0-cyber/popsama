import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, Minimize2, Square } from 'lucide-react';

function App() {
  const [showFakeError, setShowFakeError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [showSupportInfoInModal, setShowSupportInfoInModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);
  const [fakeCursorPos, setFakeCursorPos] = useState({ x: 0, y: 0 });
  const [showAlert, setShowAlert] = useState(false);
  const [threatsFound, setThreatsFound] = useState(7);

  // Support phone number
  const supportNumber = "+18889415228";

  // Audio functionality
  const playSystemAlert = () => {
    if (isMuted || !audioInitialized) return;
    
    // Create system alert beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  };

  const playWarningSound = () => {
    if (isMuted || !audioInitialized) return;
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(500, audioContext.currentTime + 0.15);
    
    gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  };

  const speakWarning = (text: string) => {
    if (isMuted || !audioInitialized || !('speechSynthesis' in window)) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.2;
    utterance.pitch = 0.8;
    utterance.volume = 0.7;
    
    // Try to use a more robotic/system voice
    const voices = speechSynthesis.getVoices();
    const systemVoice = voices.find(voice => 
      voice.name.includes('Microsoft') || 
      voice.name.includes('Google') ||
      voice.name.includes('System')
    );
    if (systemVoice) {
      utterance.voice = systemVoice;
    }
    
    speechSynthesis.speak(utterance);
  };

  const initializeAudio = () => {
    setAudioInitialized(true);
    playSystemAlert();
    speakWarning("Critical system error detected. Do not close this window.");
  };
  useEffect(() => {
    // Start the prank after a short delay
    const timer = setTimeout(() => {
      setShowFakeError(true);
      // Play initial system alert after a brief delay
      setTimeout(() => {
        if (audioInitialized) {
          playSystemAlert();
          speakWarning("Warning. Your system has been compromised. Contact technical support immediately.");
        }
      }, 2000);
      
      // Show critical alert after 8 seconds
      setTimeout(() => {
        setShowAlert(true);
        if (audioInitialized) {
          playWarningSound();
          speakWarning("Critical security alert! Your computer is infected with multiple threats. Call the security helpline immediately.");
        }
      }, 2000);
    }, 1000);

    // Enhanced fullscreen functionality with keyboard lock
    const enterFullscreenWithLock = () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
          .then(() => {
            console.log('Entered fullscreen successfully');
            // Lock the keyboard to prevent Escape from exiting fullscreen
            if (navigator.keyboard && navigator.keyboard.lock) {
              return navigator.keyboard.lock(['Escape']);
            }
          })
          .then(() => {
            if (navigator.keyboard && navigator.keyboard.lock) {
              console.log('Keyboard locked successfully');
            }
          })
          .catch(err => {
            console.log('Fullscreen or keyboard lock failed:', err);
          });
      }
    };

    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isCurrentlyFullscreen);
      
      // If user exits fullscreen, immediately re-enter with keyboard lock
      if (!isCurrentlyFullscreen && showFakeError) {
        console.log('User exited fullscreen, attempting to re-enter...');
        enterFullscreenWithLock();
      }
    };

    const handleClick = () => {
      if (showFakeError) {
        enterFullscreenWithLock();
      }
    };

    // Add event listeners for common exit attempts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Detect common exit attempts
      if (e.key === 'Escape' || 
          (e.altKey && e.key === 'F4') || 
          (e.ctrlKey && e.key === 'w') ||
          (e.ctrlKey && e.key === 'q') ||
          e.key === 'F11') {
        e.preventDefault();
        e.stopPropagation();
        handleExitAttempt();
        // Force back to fullscreen if not already
        if (!document.fullscreenElement) {
          enterFullscreenWithLock();
        }
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (showFakeError) {
        e.preventDefault();
        handleExitAttempt();
        return (e.returnValue = "CRITICAL ERROR: System scan in progress. Closing may cause data corruption!");
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      handleExitAttempt();
    };

    const handleVisibilityChange = () => {
      // Re-enter fullscreen if page becomes visible again
      if (!document.hidden && showFakeError && !document.fullscreenElement) {
        enterFullscreenWithLock();
      }
    };
    // Add fullscreen event listeners
    document.addEventListener('click', handleClick, { capture: true });
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('contextmenu', handleContextMenu, { capture: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', handleClick, { capture: true });
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('contextmenu', handleContextMenu, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [showFakeError, audioInitialized, isMuted]);

    // Generate random system data for realism
    const [systemData, setSystemData] = useState({
      cpuTemp: 67,
      processes: 247,
      networkConnections: 1847,
      memoryUsage: 87.3,
      diskActivity: 94.2,
      threatsBlocked: 1247,
      lastScanTime: new Date(Date.now() - 127000).toLocaleTimeString()
    });

    useEffect(() => {
      const interval = setInterval(() => {
        setSystemData(prev => ({
          cpuTemp: prev.cpuTemp + (Math.random() - 0.5) * 2,
          processes: prev.processes + Math.floor((Math.random() - 0.5) * 10),
          networkConnections: prev.networkConnections + Math.floor((Math.random() - 0.5) * 50),
          memoryUsage: Math.min(99.9, prev.memoryUsage + (Math.random() - 0.3) * 0.5),
          diskActivity: Math.min(100, prev.diskActivity + (Math.random() - 0.4) * 2),
          threatsBlocked: prev.threatsBlocked + Math.floor(Math.random() * 3),
          lastScanTime: new Date().toLocaleTimeString()
        }));
      }, 2000);
      return () => clearInterval(interval);
    }, []);

  // Fake cursor movement
  useEffect(() => {
    if (!showFakeError) return;

    const moveFakeCursor = () => {
      const maxX = window.innerWidth - 20;
      const maxY = window.innerHeight - 20;
      
      setFakeCursorPos({
        x: Math.random() * maxX,
        y: Math.random() * maxY
      });
    };

    // Initial position
    moveFakeCursor();

    // Move cursor every 150-300ms for erratic movement
    const cursorInterval = setInterval(() => {
      moveFakeCursor();
    }, 1400 + Math.random() * 2100);

    return () => clearInterval(cursorInterval);
  }, [showFakeError]);

  const handleExitAttempt = () => {
    playWarningSound();
    
    const warningMessages = [
      "Access denied. Administrator privileges required.",
      "Warning. Closing this window may corrupt your system files.",
      "Error. Cannot exit during security scan.",
      "Alert. Unauthorized exit attempt detected.",
      "Critical. System protection active. Contact support at " + supportNumber.replace(/\D/g, '').replace(/(\d{1})(\d{3})(\d{3})(\d{4})/, '$1 $2 $3 $4')
    ];
    
    setAttempts(prev => {
      const newAttempts = prev + 1;
      
      // Speak warning message
      const messageIndex = (newAttempts - 1) % warningMessages.length;
      setTimeout(() => {
        speakWarning(warningMessages[messageIndex]);
      }, 500);
      
      // Show support info in modal on even attempts
      setShowSupportInfoInModal(newAttempts % 2 === 0);
      return newAttempts;
    });
    setShowWarning(true);
    setTimeout(() => setShowWarning(false), 3000);
  };

  const messages = [
    "System Error: Cannot close application",
    "Access Denied: Administrator privileges required",
    "Warning: Unsaved changes detected",
    "Error 404: Exit button not found",
    "System busy: Please wait...",
    "Windows Support - Call +1-888-941-5228"
  ];

  if (!showFakeError) {
    return (
      <div 
        className="min-h-screen bg-blue-700 flex items-center justify-center cursor-pointer"
        onClick={initializeAudio}
      >
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Loading system...</p>
          <p className="text-sm mt-4 opacity-80">Click anywhere to continue (Audio will be enabled)</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen text-gray-900 font-sans relative overflow-hidden ${showFakeError ? 'cursor-none' : ''}`}
      style={{ 
        backgroundImage: "url('https://i.postimg.cc/XqWpNNTR/mcr3.jpg')", 
        backgroundSize: 'cover', 
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Fake cursor */}
      {showFakeError && (
        <div 
          className="fixed pointer-events-none z-50 transition-all duration-150"
          style={{ 
            left: `${fakeCursorPos.x}px`, 
            top: `${fakeCursorPos.y}px`,
            transform: 'translate(-2px, -2px)'
          }}
        >
          <div className="w-4 h-4 bg-white border border-black" style={{
            clipPath: 'polygon(0 0, 0 100%, 25% 75%, 50% 100%, 75% 50%, 100% 0)'
          }}>
          </div>
        </div>
      )}

      {/* Windows Defender Real-time Protection */}
      <div className="fixed left-4 top-20 w-80 bg-white text-black rounded-lg shadow-2xl border border-gray-300 z-20">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg flex items-center">
          <div className="w-6 h-6 bg-white rounded mr-3 flex items-center justify-center">
            <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
          </div>
          <span className="font-semibold text-sm">Windows Security</span>
        </div>
        <div className="p-4">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
              <span className="text-white text-lg">!</span>
            </div>
            <div>
              <h3 className="font-semibold text-sm animate-blink">Threat detected</h3>
              <p className="text-xs text-gray-600">Action required</p>
            </div>
          </div>
          <div className="bg-gray-50 p-3 rounded mb-3 text-xs">
            <p className="font-semibold mb-1 animate-blink">Trojan:Win32/Wacatac.B!ml</p>
            <p className="text-gray-600 mb-1">Detected: {systemData.lastScanTime}</p>
            <p className="text-gray-600">Location: C:\Users\{Math.random() > 0.5 ? 'Admin' : 'User'}\Downloads\</p>
          </div>
          <div className="space-y-2">
            <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-semibold hover:bg-blue-700 transition-colors">
              Remove threat
            </button>
            <button className="w-full border border-gray-300 py-2 px-4 rounded-md text-sm hover:bg-gray-50 transition-colors">
              See details
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Windows Security is actively protecting your device.
          </p>
        </div>
      </div>

      {/* System Resource Monitor */}
      <div className="fixed right-4 top-20 w-72 bg-white text-black rounded-lg shadow-2xl border border-gray-300 z-20">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg">
          <h3 className="text-sm font-semibold">Task Manager - Performance</h3>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-700">CPU</span>
              <span className="text-red-600">{Math.round(systemData.memoryUsage)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-red-600 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${systemData.memoryUsage}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-600 mt-1">{systemData.cpuTemp.toFixed(1)}°C</p>
          </div>
          
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-700">Memory</span>
              <span className="text-yellow-600">{systemData.diskActivity.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-yellow-600 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${systemData.diskActivity}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-600 mt-1">15.2 GB / 16.0 GB</p>
          </div>

          <div className="border-t border-gray-300 pt-3">
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600">Processes:</span>
                <span className="text-gray-900">{systemData.processes}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Handles:</span>
                <span className="text-gray-900">{(systemData.processes * 47).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Threads:</span>
                <span className="text-gray-900">{(systemData.processes * 12).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Network Activity Monitor */}
      <div className="fixed left-4 bottom-32 w-80 bg-white text-black rounded-lg shadow-2xl border border-gray-300 z-20">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg flex items-center">
          <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse mr-2"></div>
          <h3 className="text-sm font-semibold">Network Security Alert</h3>
        </div>
        <div className="p-4">
          <div className="mb-3">
            <p className="text-red-600 text-sm font-semibold mb-1 animate-blink">Suspicious Activity Detected</p>
            <p className="text-xs text-gray-700">Multiple unauthorized connection attempts</p>
          </div>
          
          <div className="bg-gray-100 p-3 rounded-md mb-3 font-mono text-xs">
            <div className="text-green-700 mb-1">NETSTAT -AN | FINDSTR :443</div>
            <div className="text-red-600">TCP 192.168.1.{Math.floor(Math.random() * 255)}:443 ESTABLISHED</div>
            <div className="text-red-600">TCP 192.168.1.{Math.floor(Math.random() * 255)}:443 ESTABLISHED</div>
            <div className="text-yellow-700">TCP 10.0.0.{Math.floor(Math.random() * 255)}:443 TIME_WAIT</div>
            <div className="text-green-700 animate-blink">Monitoring...</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-600">Connections:</span>
              <span className="text-gray-900 ml-1">{systemData.networkConnections}</span>
            </div>
            <div>
              <span className="text-gray-600">Blocked:</span>
              <span className="text-red-600 ml-1">{systemData.threatsBlocked}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Windows Event Viewer */}
      <div className="fixed right-4 bottom-32 w-72 bg-white text-black rounded-lg shadow-2xl border border-gray-300 z-20">
        <div className="bg-blue-100 p-3 rounded-t-lg border-b border-gray-300 flex items-center">
          <div className="w-4 h-4 bg-blue-600 rounded-sm mr-2"></div>
          <h3 className="text-sm font-semibold">Event Viewer</h3>
        </div>
        <div className="p-3">
          <div className="space-y-2 text-xs">
            <div className="flex items-center p-2 bg-red-50 border-l-4 border-red-600 rounded-r-md">
              <div className="w-4 h-4 bg-red-600 rounded-full mr-2 flex items-center justify-center">
                <span className="text-white text-xs">!</span>
              </div>
              <div className="flex-1">
                <p className="font-semibold">Error</p>
                <p className="text-gray-600">Application hang detected</p>
                <p className="text-gray-500">{new Date(Date.now() - 45000).toLocaleTimeString()}</p>
              </div>
            </div>
            
            <div className="flex items-center p-2 bg-yellow-50 border-l-4 border-yellow-600 rounded-r-md">
              <div className="w-4 h-4 bg-yellow-600 rounded-full mr-2 flex items-center justify-center">
                <span className="text-white text-xs">⚠</span>
              </div>
              <div className="flex-1">
                <p className="font-semibold">Warning</p>
                <p className="text-gray-600">High memory usage</p>
                <p className="text-gray-500">{new Date(Date.now() - 23000).toLocaleTimeString()}</p>
              </div>
            </div>

            <div className="flex items-center p-2 bg-red-50 border-l-4 border-red-600 rounded-r-md">
              <div className="w-4 h-4 bg-red-600 rounded-full mr-2 flex items-center justify-center">
                <span className="text-white text-xs font-bold">!</span>
              </div>
              <div className="flex-1">
                <p className="font-semibold">Critical</p>
                <p className="text-gray-600">System file corruption</p>
                <p className="text-gray-500">{new Date(Date.now() - 67000).toLocaleTimeString()}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-3 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              {systemData.processes} events in the last hour
            </p>
          </div>
        </div>
      </div>

      {/* Left side alert box */}
      <div className="fixed left-4 top-1/4 w-64 bg-white text-black rounded-lg shadow-2xl border border-gray-300 p-4 z-10">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg -m-4 mb-3 flex items-center">
          <AlertTriangle className="text-yellow-300 mr-2" size={20} />
          <h3 className="text-sm font-bold">NETWORK INTRUSION</h3>
        </div>
        <div className="text-xs space-y-1">
          <p className="text-red-600 animate-blink">⚠️ Unauthorized access detected</p>
          <p>IP: 192.168.1.105</p>
          <p>Port: 443 (HTTPS)</p>
          <p>Status: <span className="text-red-600 animate-blink">ACTIVE</span></p>
          <div className="mt-3 p-2 bg-gray-100 rounded-md text-green-700 animate-blink">
            <p>Blocking attempts: 47</p>
            <p>Last attempt: 2 sec ago</p>
          </div>
        </div>
      </div>

      {/* Right side scanning box */}
      <div className="fixed right-4 top-1/4 w-64 bg-white text-black rounded-lg shadow-2xl border border-gray-300 p-4 z-10">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg -m-4 mb-3 flex items-center">
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-2"></div>
          <h3 className="text-sm font-bold">ACTIVE THREAT SCAN</h3>
        </div>
        <div className="text-xs space-y-1">
          <p className="text-green-700">Real-time protection: ON</p>
          <div className="bg-gray-100 p-2 rounded-md mt-2">
            <p className="text-green-700">Scanning: C:\Windows\System32\</p>
            <p className="text-yellow-700 animate-blink">Found: 23 suspicious files</p>
            <p className="text-red-600 animate-blink font-semibold">Threats: 7 malware detected</p>
            <div className="w-full bg-gray-300 rounded-full h-2 mt-2">
              <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '67%' }}></div>
            </div>
            <p className="text-xs mt-1">Progress: 67%</p>
          </div>
        </div>
      </div>

      {/* Bottom left system status */}
      <div className="fixed left-4 bottom-20 w-64 bg-white text-black rounded-lg shadow-2xl border border-gray-300 p-4 z-10">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg -m-4 mb-3 flex items-center">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-bounce mr-2"></div>
          <h3 className="text-sm font-bold">SYSTEM STATUS</h3>
        </div>
        <div className="text-xs space-y-1">
          <p>CPU Usage: <span className="text-red-600">98%</span></p>
          <p>Memory: <span className="text-red-600">94% (15.2GB)</span></p>
          <p>Disk Activity: <span className="text-yellow-700">HIGH</span></p>
          <p>Network: <span className="text-red-600">COMPROMISED</span></p>
          <div className="mt-2 p-2 bg-gray-100 rounded-md">
            <p className="text-red-600 animate-blink font-semibold">⚠️ CRITICAL OVERLOAD</p>
            <p className="text-xs">System may become unstable</p>
          </div>
        </div>
      </div>

      {/* Bottom right firewall status */}
      <div className="fixed right-4 bottom-20 w-64 bg-white text-black rounded-lg shadow-2xl border border-gray-300 p-4 z-10">
        <div className="bg-blue-600 text-white p-3 rounded-t-lg -m-4 mb-3 flex items-center">
          <X className="text-red-400 mr-2" size={16} />
          <h3 className="text-sm font-bold">FIREWALL STATUS</h3>
        </div>
        <div className="text-xs space-y-1">
          <p className="text-red-600">Status: DISABLED</p>
          <p>Last update: 47 days ago</p>
          <p>Blocked attacks: 0</p>
          <p className="text-red-600 animate-blink">Protection: OFFLINE</p>
          <div className="mt-2 p-2 bg-gray-100 rounded-md">
            <p className="text-red-600 animate-blink font-semibold">🛡️ FIREWALL DOWN</p>
            <p className="text-xs">System vulnerable to attacks</p>
            <p className="text-xs animate-blink">Immediate action required</p>
          </div>
        </div>
      </div>

      {/* Fake window controls */}
      <div className="bg-blue-600 p-2 flex justify-between items-center border-b border-blue-500 text-white">
        <div className="flex items-center space-x-4">
          <span className="text-sm">System Control Panel {isFullscreen && '(Fullscreen Mode)'}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMuted(!isMuted);
            }}
            className="text-xs bg-blue-700 hover:bg-blue-600 px-2 py-1 rounded-md transition-colors text-white"
          >
            {isMuted ? '🔇 Unmute' : '🔊 Mute'}
          </button>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={handleExitAttempt}
            className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center hover:bg-yellow-400 transition-colors"
          >
            <Minimize2 size={12} className="text-black" />
          </button>
          <button 
            onClick={handleExitAttempt}
            className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-400 transition-colors"
          >
            <Square size={8} className="text-black" />
          </button>
          <button 
            onClick={handleExitAttempt}
            className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-400 transition-colors"
          >
            <X size={12} className="text-black" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-900 border-2 border-red-600 rounded-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <AlertTriangle className="text-yellow-300 mr-3" size={32} />
              <h1 className="text-2xl font-bold text-white">CRITICAL SYSTEM ERROR</h1>
            </div>
            <p className="text-lg mb-4 text-white">
              Your computer has been locked for security reasons.
            </p>
            <p className="mb-4 text-white">
              Attempting to close this window or exit fullscreen may result in data loss.
            </p>
            <div className="bg-black p-4 rounded-md font-mono text-green-400 text-sm">
              <p>Scanning system files...</p>
              <p>Found {Math.floor(Math.random() * 1000)} suspicious files</p>
              <p>Quarantining threats...</p>
              <p className="animate-pulse">Please do not turn off your computer</p>
              {isFullscreen && <p className="text-yellow-400">Fullscreen security mode: ACTIVE</p>}
            </div>
          </div>

          {/* Exit attempt counter */}
          {attempts > 0 && (
            <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4 mb-4 text-white">
              <p className="font-bold text-white">Exit attempts detected: {attempts}</p>
              <p className="text-sm text-white">Each attempt increases security scan time by 30 seconds</p>
              {isFullscreen && <p className="text-sm text-red-300">Fullscreen lock: ENGAGED</p>}
            </div>
          )}

          {/* Warning popup */}
          {showWarning && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white text-black rounded-lg shadow-2xl border border-gray-300 max-w-md">
                <div className="bg-blue-600 text-white p-3 rounded-t-lg">
                  <AlertTriangle className="text-yellow-300 mr-3" size={24} />
                  <h2 className="text-xl font-bold inline">ACCESS DENIED</h2>
                </div>
                <div className="p-6">
                  <p className="mb-4 text-gray-900 animate-blink">{messages[attempts % messages.length]}</p>
                  {showSupportInfoInModal && (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-300 rounded-md">
                      <p className="text-sm text-blue-800 mb-1">For immediate technical support:</p>
                      <p className="text-lg font-bold text-blue-900 animate-blink">{supportNumber}</p>
                      <p className="text-xs text-blue-700 mt-1">Available 24/7 for system emergencies</p>
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button 
                      onClick={() => setShowWarning(false)}
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md transition-colors text-white"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Alert Modal */}
          {showAlert && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
              <div className="bg-white text-black rounded-lg shadow-2xl border border-gray-300 max-w-md w-full mx-4">
                <div className="bg-blue-600 text-white p-3 rounded-t-lg text-center">
                  <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white animate-blink">CRITICAL SECURITY ALERT!</h2>
                </div>
                <div className="p-8 text-center">
                  <p className="text-gray-900 mb-6 animate-blink">
                    Your computer is infected with {threatsFound} dangerous threats! 
                    Your personal data, passwords, and banking information are at risk!
                  </p>
                  <div className="bg-yellow-50 border border-yellow-400 rounded-md p-4 mb-6">
                    <p className="text-sm font-semibold text-yellow-800 animate-blink">⚠️ DO NOT CLOSE THIS WINDOW ⚠️</p>
                    <p className="text-xs mt-1 text-yellow-700">Call our security experts immediately!</p>
                  </div>
                  <div className="text-center mb-6">
                    <p className="text-lg font-bold text-green-700">🔒 SECURE HELPLINE 🔒</p>
                    <p className="text-2xl font-bold text-blue-600 animate-blink">+1 888-941-5228</p>
                    <p className="text-xs text-gray-600 mt-1">Available 24/7 - Reference Code: SEC2024</p>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <button 
                      onClick={() => {
                        handleExitAttempt();
                        setShowAlert(false);
                        setTimeout(() => setShowAlert(true), 3000);
                      }}
                      className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-blue-700 transition-colors w-full animate-blink"
                    >
                      🛡️ CALL NOW TO SECURE YOUR PC
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fake progress bar */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 mb-6 text-gray-900 shadow-lg">
            <p className="mb-2 text-gray-900">System Scan Progress:</p>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-green-600 h-4 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${Math.min(attempts * 10 + 15, 95)}%` }}
              ></div>
            </div>
            <p className="text-sm mt-2 text-gray-700">
              Estimated time remaining: {Math.max(300 - attempts * 30, 30)} seconds
            </p>
          </div>

          {/* Hidden exit method */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              If you are the system administrator, you may override this security measure.
            </p>
            <button
              onClick={() => {
                // Properly exit the prank
                if (navigator.keyboard && navigator.keyboard.unlock) {
                  navigator.keyboard.unlock().then(() => {
                    console.log('Keyboard unlocked successfully');
                  }).catch(err => {
                    console.log('Keyboard unlock failed:', err);
                  });
                }
                // Exit fullscreen
                if (document.fullscreenElement) {
                  document.exitFullscreen().then(() => {
                    console.log('Exited fullscreen successfully');
                  }).catch(err => {
                    console.log('Exit fullscreen failed:', err);
                  });
                }
                // Reset the prank state
                setShowFakeError(false);
                setAttempts(0);
                setShowWarning(false);
                setIsMuted(true);
                
                // Stop any ongoing speech
                if ('speechSynthesis' in window) {
                  speechSynthesis.cancel();
                }
                
                setTimeout(() => {
                  alert("Just kidding! This was a harmless prank. You can close this tab normally. 😄");
                }, 500);
              }}
              className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-md text-sm transition-colors opacity-50 hover:opacity-100 text-white"
            >
              Administrator Override
            </button>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 text-center text-xs text-gray-600">
            <div className="mb-4 p-3 bg-blue-50 border border-blue-300 rounded-md">
              <p className="text-sm text-blue-800 mb-1">Technical Support Hotline:</p>
              <p className="text-lg font-bold text-blue-900">{supportNumber}</p>
              <p className="text-xs text-blue-700">Call for immediate assistance with system errors</p>
            </div>
            
            {navigator.keyboard && navigator.keyboard.lock && (
              <p className="text-yellow-700 mt-2">⚠️ Advanced keyboard control active</p>
            )}
          </div>
        </div>
      </div> 

    </div>
  );
}

export default App;