import type { NextApiRequest, NextApiResponse } from 'next'

interface EmailInput {
	subject: string
	message: string
	email: string
}

interface ActionItem {
	timeMin: number
	action: string
	detail: string
}

interface FYIItem {
	text: string
	detail?: string
}

interface DigestResponse {
	greeting: string
	topOfMind: ActionItem[]
	fyi: FYIItem[]
	totalEmails: number
	totalMinutes: number
	error?: string
}

function buildFallback(emails: EmailInput[]): DigestResponse {
	const actionWords = [
		'review', 'urgent', 'action', 'deadline', 'asap', 'required',
		'confirm', 'respond', 'schedule', 'meeting', 'reminder', 'invoice',
		'payment', 'sign', 'fill', 'complete', 'please',
	]
	const topOfMind: ActionItem[] = []
	const fyi: FYIItem[] = []

	emails.forEach((e) => {
		const text = (e.subject + ' ' + e.message).toLowerCase()
		const isAction = actionWords.some((w) => text.includes(w))
		const sender = e.email.split('@')[0]
		const preview = e.message.slice(0, 100).trim()

		if (isAction && topOfMind.length < 5) {
			topOfMind.push({ timeMin: 5, action: e.subject, detail: `From ${sender}: ${preview}` })
		} else if (fyi.length < 5) {
			fyi.push({ text: e.subject, detail: `From ${sender}` })
		}
	})

	const totalMinutes = topOfMind.reduce((s, i) => s + i.timeMin, 0) + fyi.length * 2
	return {
		greeting: `You have ${emails.length} emails — ${topOfMind.length} need your attention today.`,
		topOfMind,
		fyi,
		totalEmails: emails.length,
		totalMinutes,
	}
}

async function generateDigest(emails: EmailInput[], apiKey: string): Promise<DigestResponse> {
	const emailList = emails
		.map(
			(e, i) =>
				`${i + 1}. From: ${e.email} | Subject: ${e.subject} | Content: ${e.message.slice(0, 300)}`,
		)
		.join('\n')

	const prompt = `You are an email digest assistant. Analyze these ${emails.length} emails and return ONLY a JSON object — no markdown, no explanation.

Emails:
${emailList}

Return this exact JSON structure:
{
  "greeting": "<one motivating sentence summarizing what needs attention today, max 15 words>",
  "topOfMind": [
    {"timeMin": <number>, "action": "<short action phrase starting with a verb, max 8 words>", "detail": "<supporting context, max 15 words>"}
  ],
  "fyi": [
    {"text": "<key info summary, max 12 words>", "detail": "<optional context, max 10 words>"}
  ]
}

Rules:
- topOfMind: emails needing replies, approvals, deadlines, meetings, forms. Max 5 items.
- fyi: notifications, newsletters, confirmations, read-only updates. Max 5 items.
- timeMin values: 2=quick read, 5=short reply, 10=document review, 15=fill form, 30=complex task
- Classify ALL ${emails.length} emails — each email must appear in exactly one list`

	const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${apiKey}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			model: 'llama-3.1-8b-instant',
			messages: [
				{
					role: 'system',
					content: 'You are a JSON-only assistant. Always respond with valid JSON and nothing else — no markdown fences, no explanation.',
				},
				{ role: 'user', content: prompt },
			],
			max_tokens: 900,
			temperature: 0.2,
		}),
	})

	if (!res.ok) {
		const errText = await res.text()
		throw new Error(`Groq API ${res.status}: ${errText.slice(0, 200)}`)
	}

	const data = await res.json()
	const raw: string = data?.choices?.[0]?.message?.content ?? ''

	const jsonMatch = raw.match(/\{[\s\S]*\}/)
	if (!jsonMatch) throw new Error('No JSON found in response')

	const parsed = JSON.parse(jsonMatch[0])

	const topOfMind: ActionItem[] = Array.isArray(parsed.topOfMind)
		? parsed.topOfMind.slice(0, 5).map((item: any) => ({
				timeMin: Number(item.timeMin) || 5,
				action: String(item.action ?? ''),
				detail: String(item.detail ?? ''),
		  }))
		: []

	const fyi: FYIItem[] = Array.isArray(parsed.fyi)
		? parsed.fyi.slice(0, 5).map((item: any) => ({
				text: String(item.text ?? ''),
				detail: item.detail ? String(item.detail) : undefined,
		  }))
		: []

	const totalMinutes = topOfMind.reduce((s, i) => s + (i.timeMin || 5), 0) + fyi.length * 2

	return {
		greeting: String(parsed.greeting ?? ''),
		topOfMind,
		fyi,
		totalEmails: emails.length,
		totalMinutes,
	}
}

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse<DigestResponse>,
) {
	if (req.method !== 'POST') {
		return res.status(405).json({ greeting: '', topOfMind: [], fyi: [], totalEmails: 0, totalMinutes: 0, error: 'Method not allowed' })
	}

	const { emails } = req.body as { emails: EmailInput[] }

	if (!emails?.length) {
		return res.status(400).json({ greeting: '', topOfMind: [], fyi: [], totalEmails: 0, totalMinutes: 0, error: 'No emails provided' })
	}

	const apiKey = process.env.GROQ_API_KEY
	if (!apiKey) {
		return res.status(200).json(buildFallback(emails))
	}

	try {
		const result = await generateDigest(emails, apiKey)
		return res.status(200).json(result)
	} catch {
		return res.status(200).json(buildFallback(emails))
	}
}
