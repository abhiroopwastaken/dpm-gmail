import React from 'react'
import styled from 'styled-components'
import { useDispatch, useSelector } from 'react-redux'
import {
	openDigest,
	setLoading,
	setDigestResult,
	setDigestError,
	selectDigest,
} from '../features/digest/digestSlice'
import { MessageType } from '../types'

type Props = {
	allEmails: MessageType[]
}

const DigestBanner = ({ allEmails }: Props) => {
	const dispatch = useDispatch()
	const { settings, lastGenerated } = useSelector(selectDigest)

	const handleViewDigest = async () => {
		dispatch(openDigest())
		dispatch(setLoading(true))

		try {
			const res = await fetch('/api/digest', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					emails: allEmails.map((e) => ({
						subject: e.subject,
						message: e.message,
						email: e.email,
					})),
					topics: settings.topics,
				}),
			})

			if (!res.ok) throw new Error(`Digest API error: ${res.status}`)
			const data = await res.json()
			dispatch(setDigestResult({
				greeting: data.greeting,
				topOfMind: data.topOfMind,
				fyi: data.fyi,
				totalEmails: data.totalEmails,
				totalMinutes: data.totalMinutes,
			}))
		} catch (err: any) {
			dispatch(setDigestError(err?.message ?? 'Failed to generate digest'))
		}
	}

	if (allEmails.length === 0) return null

	return (
		<Banner>
			<BannerIcon>M</BannerIcon>
			<BannerBody>
				<BannerTitle>Weekly Inbox Digest Ready</BannerTitle>
				<BannerSub>
					{allEmails.length} action items · ~
					{Math.ceil(allEmails.length * 2.5)}m total
				</BannerSub>
				{lastGenerated && (
					<BannerSub>
						Last generated:{' '}
						{new Date(lastGenerated).toLocaleTimeString([], {
							hour: '2-digit',
							minute: '2-digit',
						})}
					</BannerSub>
				)}
			</BannerBody>
			<ViewBtn onClick={handleViewDigest}>View Digest</ViewBtn>
		</Banner>
	)
}

export default DigestBanner

const Banner = styled.div`
	display: flex;
	align-items: center;
	gap: 1rem;
	background: linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 100%);
	border: 1px solid #c5d3f5;
	border-radius: 10px;
	padding: 0.9rem 1.2rem;
	margin: 0.5rem 1rem 0;
`

const BannerIcon = styled.div`
	width: 40px;
	height: 40px;
	background: #1a73e8;
	color: white;
	border-radius: 10px;
	display: flex;
	align-items: center;
	justify-content: center;
	font-weight: 700;
	font-size: 1.1rem;
	flex-shrink: 0;
`

const BannerBody = styled.div`
	flex: 1;
`

const BannerTitle = styled.div`
	font-weight: 600;
	font-size: 0.92rem;
	color: #1a1a1a;
`

const BannerSub = styled.div`
	font-size: 0.78rem;
	color: #5f6368;
	margin-top: 0.15rem;
`

const ViewBtn = styled.button`
	background: #1a73e8;
	color: white;
	border: none;
	border-radius: 20px;
	padding: 0.45rem 1.1rem;
	font-size: 0.85rem;
	cursor: pointer;
	font-weight: 500;
	white-space: nowrap;
	&:hover { background: #1557b0; }
`
