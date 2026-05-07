"use client"

import { useUser } from "@clerk/nextjs"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { LiveKitRoom, VideoConference } from "@livekit/components-react"
import "@livekit/components-styles"

interface MediaRoomProps {
    chatId: string,
    video: boolean,
    audio: boolean
}

export const MediaRoom = ({ chatId, video, audio }: MediaRoomProps) => {
    const { user } = useUser()
    const [token, setToken] = useState('')
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!user?.firstName || !user?.lastName) return

        const name = user?.firstName + " " + user?.lastName;

        const wrapper = async () => {
            try {
                setError(null)

                const resp = await fetch(`/api/livekit?room=${encodeURIComponent(chatId)}&username=${encodeURIComponent(name)}`)
                const data = await resp.json().catch(() => ({}))

                if (!resp.ok) {
                    setError(typeof data?.error === "string" ? data.error : "Failed to get LiveKit token")
                    setToken("")
                    return
                }

                if (typeof data?.token !== "string" || data.token.length === 0) {
                    setError("LiveKit token missing from response")
                    setToken("")
                    return
                }

                setToken(data.token)
            } catch (e) {
                console.log(e)
                setError("Failed to connect to token service")
                setToken("")
            }
        }
        wrapper();
    }, [user?.firstName, user?.lastName, chatId])

    const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL

    if (!serverUrl) {
        return (
            <div className="flex items-center justify-center flex-1 flex-col">
                <p className="text-xs text-red-500">Missing `NEXT_PUBLIC_LIVEKIT_URL`</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center flex-1 flex-col">
                <p className="text-xs text-red-500">{error}</p>
            </div>
        )
    }

    if (token === "") {
        return (
            <div className="flex items-center justify-center flex-1 flex-col">
                <Loader2 className="h-7 w-7 animate-spin my-4" />
                <p className="text-xs">Loading...</p>
            </div>
        )
    }

    return (
        <LiveKitRoom
            data-lk-theme="default" // we can set this light and dark.
            serverUrl={serverUrl}
            token={token}
            connect={true}
            video={video}
            audio={audio}
        >
            <VideoConference />
        </LiveKitRoom>
    )
}
