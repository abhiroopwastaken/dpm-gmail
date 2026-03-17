import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

// Load .env.local manually
const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dirname, '../.env.local')
const envVars = Object.fromEntries(
	readFileSync(envPath, 'utf-8')
		.split('\n')
		.filter((l) => l.includes('='))
		.map((l) => l.split('=').map((s) => s.trim())),
)

const firebaseConfig = {
	apiKey: envVars['REACT_APP_FIREBASE_API_KEY'],
	authDomain: envVars['REACT_APP_AUTH_DOMAIN'],
	projectId: envVars['REACT_APP_PROJECT_ID'],
	storageBucket: envVars['REACT_APP_STORAGE_BUCKET'],
	messagingSenderId: envVars['REACT_APP_MESSAIN_SENDER_ID'],
	appId: envVars['REACT_APP_APPID'],
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const mockEmails = [
	{
		email: 'google@google.com',
		subject: 'Your Google Account security alert',
		message:
			'We noticed a new sign-in to your Google Account. If this was you, you can ignore this message.',
		timestamp: Timestamp.fromDate(new Date('2026-03-16T09:00:00')),
	},
	{
		email: 'github@github.com',
		subject: '[GitHub] A third-party OAuth application has been added',
		message:
			'Hey there! A third-party OAuth application (Copilot) with read and write access was recently authorized to access your account.',
		timestamp: Timestamp.fromDate(new Date('2026-03-15T14:30:00')),
	},
	{
		email: 'newsletter@vercel.com',
		subject: 'Ship it: What\'s new in Next.js 14',
		message:
			'This month we\'re shipping Partial Prerendering, Server Actions, and a host of performance improvements. Read the full release notes on our blog.',
		timestamp: Timestamp.fromDate(new Date('2026-03-14T11:00:00')),
	},
	{
		email: 'no-reply@notion.so',
		subject: 'You\'ve been invited to a workspace',
		message:
			'John Doe has invited you to join the "Product Team" workspace on Notion. Click below to accept the invitation.',
		timestamp: Timestamp.fromDate(new Date('2026-03-13T16:45:00')),
	},
	{
		email: 'support@stripe.com',
		subject: 'Your monthly Stripe summary',
		message:
			'Here\'s your summary for March 2026. Total payments processed: $12,340.00. Payouts sent: $11,900.00. View your full dashboard for details.',
		timestamp: Timestamp.fromDate(new Date('2026-03-12T08:00:00')),
	},
	{
		email: 'team@figma.com',
		subject: 'New comment on your design file',
		message:
			'Sarah left a comment on "Dashboard Redesign v3": "Can we try a darker shade for the sidebar background? The current one feels too light."',
		timestamp: Timestamp.fromDate(new Date('2026-03-11T13:20:00')),
	},
	{
		email: 'noreply@linkedin.com',
		subject: '5 people viewed your profile this week',
		message:
			'Your profile is getting noticed! 5 people from companies like Google, Meta, and Stripe viewed your profile this week. See who\'s looking.',
		timestamp: Timestamp.fromDate(new Date('2026-03-10T10:00:00')),
	},
	{
		email: 'hello@railway.app',
		subject: 'Deployment successful: gmail-clone-app',
		message:
			'Your latest deployment to production is live. Build time: 43s. No errors detected. Visit your dashboard to view logs.',
		timestamp: Timestamp.fromDate(new Date('2026-03-09T17:55:00')),
	},
]

console.log('Seeding Firestore with mock emails...\n')

for (const email of mockEmails) {
	const docRef = await addDoc(collection(db, 'emails'), email)
	console.log(`✓ Added: "${email.subject}" (id: ${docRef.id})`)
}

console.log('\nDone! All mock emails written to Firestore.')
process.exit(0)
