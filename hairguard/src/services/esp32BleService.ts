/**
 * HAIRGUARD ESP32 Bluetooth Low Energy (BLE) Integration Architecture
 *
 * Defines standard GATT service & characteristic UUIDs for future physical
 * HAIRGUARD helmet hardware powered by an ESP32 microcontroller + MPU6050 IMU
 * + digital temperature/humidity sensor.
 */

import type { TelemetrySnapshot } from '../types';

export const HAIRGUARD_BLE_UUIDS = {
  // Custom 128-bit primary service for HAIRGUARD Smart Helmet telemetry
  TELEMETRY_SERVICE: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  // Notify characteristic: JSON or compact binary [tempC*10, humPct*10, accelMg, tiltDeg]
  SENSOR_STREAM_CHAR: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
  // Write characteristic: LED mode commands (0=off, 1=steady, 2=pulse, 3=hazard) & alert ack
  COMMAND_CHAR: '6e400003-b5a3-f393-e0a9-e50e24dcca9e',
  // Standard SIG Battery Service (0x180F) & Level Characteristic (0x2A19)
  BATTERY_SERVICE: 0x180f,
  BATTERY_LEVEL_CHAR: 0x2a19,
} as const;

export interface BleDeviceSession {
  deviceName: string;
  deviceId: string;
  disconnect: () => void;
}

export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
}

/**
 * Parses a DataView packet from the ESP32 BLE SENSOR_STREAM_CHAR.
 * Expected 8-byte little-endian payload from ESP32 firmware:
 *  int16 tempDeciC (offset 0)
 *  uint16 humDeciPct (offset 2)
 *  uint16 accelMilliG (offset 4)
 *  int16 tiltDeg (offset 6)
 */
export function parseEsp32TelemetryPacket(
  value: DataView,
  batteryPct = 86,
  ledMode: TelemetrySnapshot['ledMode'] = 'steady'
): TelemetrySnapshot {
  if (value.byteLength < 8) {
    throw new Error('Incomplete ESP32 telemetry packet received.');
  }
  const tempC = Number((value.getInt16(0, true) / 10).toFixed(1));
  const humidityPct = Number((value.getUint16(2, true) / 10).toFixed(1));
  const accelG = Number((value.getUint16(4, true) / 1000).toFixed(2));
  const tiltDeg = Math.abs(value.getInt16(6, true));

  return {
    temperatureC: tempC,
    humidityPct,
    batteryPct,
    accelG,
    tiltDeg,
    airflowLpm: Math.max(8, Math.round(28 - (humidityPct - 35) * 0.2)),
    motionStatus: accelG > 2.8 ? 'High-G Impact Spike' : 'MPU6050 Active · Nominal',
    ledMode,
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

/**
 * Attempts real Web Bluetooth pairing with a physical HAIRGUARD ESP32 helmet.
 * Throws descriptive errors when Web Bluetooth is unavailable, cancelled, or no device is found.
 */
export async function connectEsp32Helmet(
  onTelemetry: (sample: TelemetrySnapshot) => void,
  onDisconnect: () => void
): Promise<BleDeviceSession> {
  if (!isWebBluetoothSupported()) {
    throw new Error(
      'Web Bluetooth is not supported in this browser. Use Chrome or Edge on desktop/Android to pair physical ESP32 hardware.'
    );
  }

  const bluetoothNav = navigator as Navigator & {
    bluetooth: {
      requestDevice: (options: {
        filters?: Array<{ namePrefix?: string; services?: Array<string | number> }>;
        optionalServices?: Array<string | number>;
      }) => Promise<{
        id: string;
        name?: string;
        gatt?: {
          connected: boolean;
          connect: () => Promise<{
            getPrimaryService: (uuid: string | number) => Promise<{
              getCharacteristic: (uuid: string | number) => Promise<{
                startNotifications: () => Promise<void>;
                readValue: () => Promise<DataView>;
                addEventListener: (
                  event: string,
                  cb: (ev: Event & { target?: { value?: DataView } }) => void
                ) => void;
              }>;
            }>;
          }>;
          disconnect: () => void;
        };
        addEventListener: (event: string, cb: () => void) => void;
      }>;
    };
  };

  const device = await bluetoothNav.bluetooth.requestDevice({
    filters: [{ namePrefix: 'HAIRGUARD' }, { services: [HAIRGUARD_BLE_UUIDS.TELEMETRY_SERVICE] }],
    optionalServices: [HAIRGUARD_BLE_UUIDS.TELEMETRY_SERVICE, HAIRGUARD_BLE_UUIDS.BATTERY_SERVICE],
  });

  if (!device.gatt) {
    throw new Error('Selected BLE device does not expose a GATT server.');
  }

  const server = await device.gatt.connect();
  let batteryPct = 88;

  try {
    const batService = await server.getPrimaryService(HAIRGUARD_BLE_UUIDS.BATTERY_SERVICE);
    const batChar = await batService.getCharacteristic(HAIRGUARD_BLE_UUIDS.BATTERY_LEVEL_CHAR);
    const batVal = await batChar.readValue();
    batteryPct = batVal.getUint8(0);
  } catch {
    // Battery service optional on prototype ESP32 firmware
  }

  const telemetryService = await server.getPrimaryService(HAIRGUARD_BLE_UUIDS.TELEMETRY_SERVICE);
  const sensorChar = await telemetryService.getCharacteristic(
    HAIRGUARD_BLE_UUIDS.SENSOR_STREAM_CHAR
  );

  await sensorChar.startNotifications();
  sensorChar.addEventListener('characteristicvaluechanged', (event) => {
    const dv = event.target?.value;
    if (dv) {
      onTelemetry(parseEsp32TelemetryPacket(dv, batteryPct));
    }
  });

  device.addEventListener('gattserverdisconnected', onDisconnect);

  return {
    deviceName: device.name || 'HAIRGUARD ESP32 Unit',
    deviceId: device.id,
    disconnect: () => {
      if (device.gatt?.connected) {
        device.gatt.disconnect();
      }
    },
  };
}
