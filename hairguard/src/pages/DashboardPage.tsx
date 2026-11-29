import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Bluetooth,
  BluetoothOff,
  CheckCircle2,
  Droplets,
  PhoneCall,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  connectEsp32Helmet,
  isWebBluetoothSupported,
  type BleDeviceSession,
} from '../services/esp32BleService';
import type {
  AccidentAlertState,
  BleConnectionMode,
  TelemetryPoint,
  TelemetrySnapshot,
} from '../types';

type RidePreset = 'normal' | 'urban_heat' | 'monsoon';

const INITIAL_HISTORY: TelemetryPoint[] = [
  { time: '09:00', temperature: 27.1, humidity: 44 },
  { time: '09:02', temperature: 27.3, humidity: 45 },
  { time: '09:04', temperature: 27.2, humidity: 46 },
  { time: '09:06', temperature: 27.6, humidity: 47 },
  { time: '09:08', temperature: 27.4, humidity: 46 },
  { time: '09:10', temperature: 27.5, humidity: 45 },
];

export function DashboardPage() {
  const { user, privateProfile, savePrivateProfile, signInWithGoogle } = useApp();

  const [connectionMode, setConnectionMode] = useState<BleConnectionMode>('simulated');
  const [bleDeviceName, setBleDeviceName] = useState<string>('HAIRGUARD-SIM-ESP32');
  const [bleError, setBleError] = useState<string | null>(null);
  const bleSessionRef = useRef<BleDeviceSession | null>(null);

  const [preset, setPreset] = useState<RidePreset>('normal');
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    temperatureC: 27.5,
    humidityPct: 45,
    batteryPct: 86,
    accelG: 1.01,
    tiltDeg: 3,
    airflowLpm: 24,
    motionStatus: 'MPU6050 Nominal · Riding Steady',
    ledMode: 'steady',
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  });
  const [history, setHistory] = useState<TelemetryPoint[]>(INITIAL_HISTORY);

  // Accident alert simulation state
  const [alertState, setAlertState] = useState<AccidentAlertState>('nominal');
  const [countdown, setCountdown] = useState<number>(10);

  // Emergency contact form state
  const [contactName, setContactName] = useState(
    privateProfile?.emergencyContactName || 'Priya Verma (Demo Contact)'
  );
  const [contactPhone, setContactPhone] = useState(
    privateProfile?.emergencyContactPhone || '+91 98765 00112'
  );
  const [contactRelation, setContactRelation] = useState(
    privateProfile?.emergencyContactRelation || 'Family'
  );
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    if (privateProfile) {
      setContactName(privateProfile.emergencyContactName);
      setContactPhone(privateProfile.emergencyContactPhone);
      setContactRelation(privateProfile.emergencyContactRelation);
    }
  }, [privateProfile]);

  // Simulated telemetry loop when not connected to real BLE hardware
  useEffect(() => {
    if (connectionMode !== 'simulated') return;

    const interval = window.setInterval(() => {
      setTelemetry((prev) => {
        const baseTemp = preset === 'urban_heat' ? 33.4 : preset === 'monsoon' ? 28.6 : 27.2;
        const baseHum = preset === 'monsoon' ? 76 : preset === 'urban_heat' ? 58 : 45;
        const nextTemp = Number((baseTemp + (Math.random() - 0.5) * 0.8).toFixed(1));
        const nextHum = Math.round(baseHum + (Math.random() - 0.5) * 4);
        const nextG =
          alertState === 'countdown'
            ? 3.45
            : Number((1.0 + (Math.random() - 0.5) * 0.14).toFixed(2));
        const nextTilt = alertState === 'countdown' ? 68 : Math.round(Math.random() * 9);
        const nowLabel = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });

        setHistory((hist) => [
          ...hist.slice(-11),
          { time: nowLabel.slice(0, 5), temperature: nextTemp, humidity: nextHum },
        ]);

        return {
          ...prev,
          temperatureC: nextTemp,
          humidityPct: nextHum,
          accelG: nextG,
          tiltDeg: nextTilt,
          airflowLpm: preset === 'urban_heat' ? 16 : 26,
          motionStatus:
            alertState === 'countdown'
              ? 'Simulated High-G Impact Detected'
              : 'MPU6050 Nominal · Riding Steady',
          timestamp: nowLabel,
        };
      });
    }, 2400);

    return () => window.clearInterval(interval);
  }, [connectionMode, preset, alertState]);

  // Countdown timer for simulated accident alert
  useEffect(() => {
    if (alertState !== 'countdown') return;
    if (countdown <= 0) {
      setAlertState('dispatched');
      return;
    }
    const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [alertState, countdown]);

  // Cleanup BLE on unmount
  useEffect(() => {
    return () => {
      bleSessionRef.current?.disconnect();
    };
  }, []);

  const handleConnectBle = async () => {
    setBleError(null);
    setConnectionMode('ble_connecting');
    try {
      const session = await connectEsp32Helmet(
        (sample) => {
          setTelemetry(sample);
          setHistory((h) => [
            ...h.slice(-11),
            {
              time: sample.timestamp.slice(0, 5),
              temperature: sample.temperatureC,
              humidity: sample.humidityPct,
            },
          ]);
        },
        () => {
          setConnectionMode('simulated');
          setBleDeviceName('HAIRGUARD-SIM-ESP32');
        }
      );
      bleSessionRef.current = session;
      setBleDeviceName(session.deviceName);
      setConnectionMode('ble_connected');
    } catch (err) {
      setConnectionMode('simulated');
      setBleError(
        err instanceof Error
          ? err.message
          : 'No compatible physical HAIRGUARD ESP32 device paired. Continuing in simulated mode.'
      );
    }
  };

  const handleDisconnectBle = () => {
    bleSessionRef.current?.disconnect();
    bleSessionRef.current = null;
    setConnectionMode('simulated');
    setBleDeviceName('HAIRGUARD-SIM-ESP32');
  };

  const handleTriggerAlertSim = () => {
    setCountdown(10);
    setAlertState('countdown');
  };

  const handleCancelAlertSim = () => {
    setAlertState('cancelled');
    window.setTimeout(() => setAlertState('nominal'), 2500);
  };

  const handleSaveEmergencyContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingContact(true);
    try {
      await savePrivateProfile({
        emergencyContactName: contactName,
        emergencyContactPhone: contactPhone,
        emergencyContactRelation: contactRelation,
      });
    } finally {
      setSavingContact(false);
    }
  };

  const svgPoints = useMemo(() => {
    if (history.length < 2) return { tempPath: '', humPath: '' };
    const width = 420;
    const height = 110;
    const stepX = width / (history.length - 1);
    const tempPts = history.map((pt, i) => {
      const x = i * stepX;
      const y = height - ((pt.temperature - 20) / 22) * height;
      return `${x.toFixed(1)},${Math.max(8, Math.min(height - 8, y)).toFixed(1)}`;
    });
    const humPts = history.map((pt, i) => {
      const x = i * stepX;
      const y = height - ((pt.humidity - 20) / 70) * height;
      return `${x.toFixed(1)},${Math.max(8, Math.min(height - 8, y)).toFixed(1)}`;
    });
    return { tempPath: tempPts.join(' '), humPath: humPts.join(' ') };
  }, [history]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Transparent Hardware / Simulation Disclosure */}
      <div className="p-4 rounded-xl bg-[#131922] border border-[#3B82F6]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#60A5FA]">
            {connectionMode === 'ble_connected' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>LIVE HARDWARE BLE TELEMETRY</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                <span>SIMULATED TELEMETRY DATA · NOT CONNECTED TO PHYSICAL HELMET HARDWARE</span>
              </>
            )}
          </div>
          <p className="text-sm text-slate-300">
            {connectionMode === 'ble_connected'
              ? `Streaming GATT packets from ${bleDeviceName}.`
              : 'Displaying realistic simulated ESP32 + MPU6050 sensor values for interactive demonstration. Pair physical ESP32 hardware via Web Bluetooth when available.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {connectionMode === 'ble_connected' ? (
            <button
              type="button"
              onClick={handleDisconnectBle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/30 text-red-200 text-xs font-medium hover:bg-red-500/25"
            >
              <BluetoothOff className="w-4 h-4" />
              Disconnect BLE
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleConnectBle()}
              disabled={connectionMode === 'ble_connecting'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Bluetooth className="w-4 h-4" />
              {connectionMode === 'ble_connecting'
                ? 'Scanning BLE...'
                : isWebBluetoothSupported()
                  ? 'Pair ESP32 via Web Bluetooth'
                  : 'Web Bluetooth Unavailable (Demo Mode)'}
            </button>
          )}
        </div>
      </div>

      {bleError && (
        <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          {bleError}
        </div>
      )}

      {/* Header + Simulation Scenario Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">
            Smart Helmet Telemetry Dashboard
          </h1>
          <p className="text-sm text-slate-400">
            Device: <span className="font-mono text-slate-200">{bleDeviceName}</span> · Last sample{' '}
            <span className="font-mono tabular-nums text-slate-200">{telemetry.timestamp}</span>
          </p>
        </div>

        {connectionMode === 'simulated' && (
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D1117] border border-white/10">
            {(
              [
                ['normal', 'Normal Cruise'],
                ['urban_heat', 'Hot Traffic'],
                ['monsoon', 'Humid Monsoon'],
              ] as [RidePreset, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPreset(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  preset === key
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Accident Simulation Alert Banner */}
      {alertState !== 'nominal' && (
        <div
          className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            alertState === 'countdown'
              ? 'bg-red-950/70 border-red-500 text-white'
              : alertState === 'dispatched'
                ? 'bg-red-900/50 border-red-400 text-white'
                : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-100'
          }`}
          role="alert"
        >
          <div className="flex items-start gap-4">
            {alertState === 'cancelled' ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-7 h-7 text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p className="text-lg font-display font-bold">
                {alertState === 'countdown' &&
                  `Simulated Accident Alert — Sending in ${countdown}s`}
                {alertState === 'dispatched' &&
                  'Simulated Emergency Alert Prepared (Test Only)'}
                {alertState === 'cancelled' && 'Test Alert Cancelled by Rider'}
              </p>
              <p className="text-sm opacity-90">
                {alertState === 'countdown' &&
                  `MPU6050 impact threshold test active. Would notify ${contactName} (${contactPhone}) if uncancelled.`}
                {alertState === 'dispatched' &&
                  `Simulation complete: Emergency SMS/notification payload queued for ${contactName} (${contactPhone}) with GPS & impact timestamp. No real emergency call was placed.`}
                {alertState === 'cancelled' &&
                  'False-alarm cancellation confirmed. Telemetry returning to nominal cruise state.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {alertState === 'countdown' && (
              <button
                type="button"
                onClick={handleCancelAlertSim}
                className="px-5 py-2.5 rounded-lg bg-white text-[#07090D] hover:bg-slate-200 text-sm font-bold whitespace-nowrap"
              >
                Cancel Test Alert
              </button>
            )}
            {alertState === 'dispatched' && (
              <button
                type="button"
                onClick={() => setAlertState('nominal')}
                className="px-5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-medium whitespace-nowrap"
              >
                Reset Simulation
              </button>
            )}
          </div>
        </div>
      )}

      {/* Primary Telemetry Glassmorphic Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Bluetooth Connection */}
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Helmet Bluetooth Status</span>
            <Bluetooth className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <p className="text-2xl font-display font-bold text-white">
            {connectionMode === 'ble_connected' ? 'BLE Connected' : 'Simulated Mode'}
          </p>
          <p className="text-xs text-slate-400">
            GATT Telemetry Service · {connectionMode === 'ble_connected' ? 'Live packets' : 'Demo feed'}
          </p>
        </div>

        {/* Internal Temperature */}
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Internal Crown Temperature</span>
            <Thermometer className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <p className="text-3xl font-mono tabular-nums font-semibold text-white">
            {telemetry.temperatureC.toFixed(1)}°C
          </p>
          <p className="text-xs text-slate-400">
            {telemetry.temperatureC > 31
              ? 'Warm — Open brow & crown intake vents'
              : 'Optimal thermal comfort zone'}
          </p>
        </div>

        {/* Humidity */}
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Interior Sweat Humidity</span>
            <Droplets className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <p className="text-3xl font-mono tabular-nums font-semibold text-white">
            {telemetry.humidityPct}%
          </p>
          <p className="text-xs text-slate-400">
            AirFlow rate: <span className="font-mono tabular-nums">{telemetry.airflowLpm} L/min</span>
          </p>
        </div>

        {/* Battery */}
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Helmet Battery</span>
            <BatteryCharging className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <p className="text-3xl font-mono tabular-nums font-semibold text-white">
            {telemetry.batteryPct}%
          </p>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#3B82F6] transition-all duration-300"
              style={{ width: `${telemetry.batteryPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 tabular-nums">
            Est. {Math.round(telemetry.batteryPct * 0.14)}h remaining with Rear LED active
          </p>
        </div>

        {/* Motion Sensor Status */}
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>MPU6050 Motion Sensor</span>
            <Activity className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <p className="text-2xl font-mono tabular-nums font-semibold text-white">
            {telemetry.accelG.toFixed(2)} g · {telemetry.tiltDeg}°
          </p>
          <p className="text-xs text-slate-400">{telemetry.motionStatus}</p>
        </div>

        {/* Accident Alert Control */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Accident Alert Status</span>
              <Wind className="w-4 h-4 text-[#3B82F6]" />
            </div>
            <p className="text-2xl font-display font-bold text-white capitalize">
              {alertState === 'nominal' ? 'Armed · Nominal' : alertState}
            </p>
          </div>

          <button
            type="button"
            onClick={handleTriggerAlertSim}
            disabled={alertState === 'countdown'}
            className="w-full py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            Simulate Accident Alert
          </button>
        </div>
      </div>

      {/* Microclimate Trend Chart + Emergency Contact Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Trend SVG Chart */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-semibold text-white">
                Interior Microclimate Trend (Simulated)
              </h2>
              <p className="text-xs text-slate-400">
                Real-time rolling temperature (°C) and humidity (% RH) stream
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-[#60A5FA] font-medium">Temperature (°C)</span>
              <span className="text-slate-300 font-medium">Humidity (%)</span>
            </div>
          </div>

          <div className="w-full overflow-hidden rounded-xl bg-[#07090D] border border-white/10 p-4">
            <svg viewBox="0 0 420 110" className="w-full h-36 overflow-visible">
              <line x1="0" y1="27" x2="420" y2="27" stroke="rgba(255,255,255,0.06)" />
              <line x1="0" y1="55" x2="420" y2="55" stroke="rgba(255,255,255,0.06)" />
              <line x1="0" y1="83" x2="420" y2="83" stroke="rgba(255,255,255,0.06)" />
              {svgPoints.humPath && (
                <polyline
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  points={svgPoints.humPath}
                />
              )}
              {svgPoints.tempPath && (
                <polyline
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2.5"
                  points={svgPoints.tempPath}
                />
              )}
            </svg>
            <div className="flex justify-between text-[11px] font-mono text-slate-500 pt-2">
              {history.slice(-6).map((h, idx) => (
                <span key={`${h.time}-${idx}`}>{h.time}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Emergency Contact Information */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-semibold text-white">
                Emergency Contact Profile
              </h2>
              <p className="text-xs text-slate-400">
                Target recipient for uncancelled accident alert countdowns
              </p>
            </div>
            <PhoneCall className="w-4 h-4 text-[#3B82F6]" />
          </div>

          <form onSubmit={handleSaveEmergencyContact} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1" htmlFor="ec-name">
                Contact Name
              </label>
              <input
                id="ec-name"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1" htmlFor="ec-phone">
                  Phone Number
                </label>
                <input
                  id="ec-phone"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1" htmlFor="ec-rel">
                  Relationship
                </label>
                <input
                  id="ec-rel"
                  required
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07090D] border border-white/15 text-sm text-white focus:outline-none focus:border-[#3B82F6]"
                />
              </div>
            </div>

            {user ? (
              <button
                type="submit"
                disabled={savingContact}
                className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors"
              >
                {savingContact ? 'Saving to Profile...' : 'Save Emergency Contact'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full py-2.5 px-4 rounded-lg bg-[#131922] hover:bg-[#1A2230] border border-white/15 text-white text-sm font-medium transition-colors"
              >
                Sign in with Google to Save Contact Permanently
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
