import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface ActionItem {
	timeMin: number
	action: string
	detail: string
}

export interface FYIItem {
	text: string
	detail?: string
}

export interface DigestState {
	isOpen: boolean
	isSettingsOpen: boolean
	isLoading: boolean
	error: string | null
	greeting: string
	topOfMind: ActionItem[]
	fyi: FYIItem[]
	totalEmails: number
	totalMinutes: number
	lastGenerated: string | null
	settings: {
		frequency: 'week' | 'biweek' | 'month'
		topics: string[]
		prioritization: string[]
		includedSenders: string[]
	}
}

const initialState: DigestState = {
	isOpen: false,
	isSettingsOpen: false,
	isLoading: false,
	error: null,
	greeting: '',
	topOfMind: [],
	fyi: [],
	totalEmails: 0,
	totalMinutes: 0,
	lastGenerated: null,
	settings: {
		frequency: 'week',
		topics: ['General'],
		prioritization: ['Urgency'],
		includedSenders: [],
	},
}

const digestSlice = createSlice({
	name: 'digest',
	initialState,
	reducers: {
		openDigest: (state) => { state.isOpen = true },
		closeDigest: (state) => { state.isOpen = false },
		openSettings: (state) => { state.isSettingsOpen = true },
		closeSettings: (state) => { state.isSettingsOpen = false },
		setLoading: (state, action: PayloadAction<boolean>) => {
			state.isLoading = action.payload
		},
		setDigestResult: (
			state,
			action: PayloadAction<{
				greeting: string
				topOfMind: ActionItem[]
				fyi: FYIItem[]
				totalEmails: number
				totalMinutes: number
			}>,
		) => {
			state.greeting = action.payload.greeting
			state.topOfMind = action.payload.topOfMind
			state.fyi = action.payload.fyi
			state.totalEmails = action.payload.totalEmails
			state.totalMinutes = action.payload.totalMinutes
			state.lastGenerated = new Date().toISOString()
			state.isLoading = false
			state.error = null
		},
		setDigestError: (state, action: PayloadAction<string>) => {
			state.isLoading = false
			state.error = action.payload
		},
		updateSettings: (
			state,
			action: PayloadAction<DigestState['settings']>,
		) => {
			state.settings = action.payload
		},
	},
})

export const {
	openDigest,
	closeDigest,
	openSettings,
	closeSettings,
	setLoading,
	setDigestResult,
	setDigestError,
	updateSettings,
} = digestSlice.actions

export const selectDigest = (state: { digest: DigestState }) => state.digest

export default digestSlice.reducer
