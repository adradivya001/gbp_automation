import fs from 'fs';
import path from 'path';

const STATUS_FILE_PATH = path.join(process.cwd(), 'data', 'clinic-automation-status.json');

function ensureStatusFile(): void {
  const dir = path.dirname(STATUS_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STATUS_FILE_PATH)) {
    fs.writeFileSync(STATUS_FILE_PATH, JSON.stringify({}, null, 2), 'utf-8');
  }
}

export function getClinicAutomationStatusMap(): Record<string, boolean> {
  try {
    ensureStatusFile();
    const raw = fs.readFileSync(STATUS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, boolean>;
    }
    return {};
  } catch (err) {
    console.error('[AutomationStatus] Failed to read status file:', err);
    return {};
  }
}

export function isClinicAutomationEnabled(clientId: string): boolean {
  if (!clientId) return false;
  const map = getClinicAutomationStatusMap();
  // Default to true (ON) if not explicitly set to false
  return map[clientId] !== false;
}

export function setClinicAutomationEnabled(
  clientId: string,
  enabled: boolean
): Record<string, boolean> {
  const map = getClinicAutomationStatusMap();
  map[clientId] = Boolean(enabled);
  try {
    ensureStatusFile();
    fs.writeFileSync(STATUS_FILE_PATH, JSON.stringify(map, null, 2), 'utf-8');
  } catch (err) {
    console.error('[AutomationStatus] Failed to write status file:', err);
    throw err;
  }
  return map;
}
