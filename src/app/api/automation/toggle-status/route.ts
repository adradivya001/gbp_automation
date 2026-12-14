import { NextRequest, NextResponse } from 'next/server';
import {
  getClinicAutomationStatusMap,
  isClinicAutomationEnabled,
  setClinicAutomationEnabled,
} from '@/lib/automationStatus';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('client_id');

    if (clientId) {
      return NextResponse.json({
        client_id: clientId,
        enabled: isClinicAutomationEnabled(clientId),
      });
    }

    return NextResponse.json({
      statuses: getClinicAutomationStatusMap(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to read automation status', details: err.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { client_id, enabled } = body;

    if (!client_id || typeof enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'Missing or invalid client_id or enabled boolean' },
        { status: 400 }
      );
    }

    const statuses = setClinicAutomationEnabled(client_id, enabled);

    return NextResponse.json({
      success: true,
      client_id,
      enabled,
      statuses,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to update automation status', details: err.message },
      { status: 500 }
    );
  }
}
