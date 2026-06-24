import { NextResponse } from 'next/server';
import webpush, { PushSubscription as WebPushSubscription } from 'web-push';

export const runtime = 'nodejs';

const VAPID_PUBLIC_KEY = 'BN_QcW805NHt4lhQtk26rOannYOH0ZljteOAQCz3a_3t9-_mASoPHUoDRta48-uIoSbKRMmznTWxby0KLyz9NLk';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'GQMZIx69zPfWLiiO9_9mzpND4FMH4p6IAcT1MVKS-0Y';
const VAPID_SUBJECT = 'mailto:admin@basustop.example';

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

interface PushRequestBody {
  subscription: unknown;
  time: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PushRequestBody;

    if (!body?.subscription || !body?.time) {
      return NextResponse.json({ error: 'subscription and time are required.' }, { status: 400 });
    }

    const payload = {
      title: 'スマートバス案内',
      body: `${body.time}のバスが到着しました。`,
      tag: 'bus-alarm',
      data: { time: body.time, type: 'bus-alarm' },
    };

    const pushSubscription = body.subscription as WebPushSubscription;

    setTimeout(async () => {
      try {
        await webpush.sendNotification(pushSubscription, JSON.stringify(payload));
        console.log('Push notification delivered after 5 seconds.');
      } catch (pushError) {
        console.error('Push delivery error:', pushError);
      }
    }, 5000);

    return NextResponse.json({ success: true, scheduledInSeconds: 5 });
  } catch (error) {
    console.error('Push API error:', error);
    return NextResponse.json({ error: 'Invalid request body or push setup failed.' }, { status: 400 });
  }
}
