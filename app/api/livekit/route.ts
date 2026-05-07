import { AccessToken } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const room = req.nextUrl.searchParams.get("room");
    const username = req.nextUrl.searchParams.get("username");
    if (!room) {
        return NextResponse.json(
            { error: 'Missing "room" query parameter' },
            { status: 400 },
        );
    } else if (!username) {
        return NextResponse.json(
            { error: 'Missing "username" query parameter' },
            { status: 400 },
        );
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    // `NEXT_PUBLIC_LIVEKIT_URL` is a client-side config; token generation only needs server credentials.
    if (!apiKey || !apiSecret) {
        console.error("Missing LiveKit environment variables:", {
            apiKey: !!apiKey,
            apiSecret: !!apiSecret,
        });
        return NextResponse.json(
            { error: "Server misconfigured" },
            { status: 500 },
        );
    }

    try {
        const at = new AccessToken(apiKey, apiSecret, { identity: username });

        at.addGrant({
            room,
            roomJoin: true,
            canPublish: true,
            canSubscribe: true,
        });

        const token = await at.toJwt();
        return NextResponse.json({ token });
    } catch (error) {
        console.error("Error generating LiveKit token:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 },
        );
    }
}
