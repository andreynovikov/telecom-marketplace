import { issueChallenge } from '@/lib/server/captcha'

export async function GET() {
    return Response.json(await issueChallenge(), { headers: { 'Cache-Control': 'no-store' } })
}
