import React from 'react'
import styled, { keyframes } from 'styled-components'
import { useDispatch, useSelector } from 'react-redux'
import {
	closeDigest,
	openSettings,
	selectDigest,
} from '../features/digest/digestSlice'

const DigestView = () => {
	const dispatch = useDispatch()
	const { greeting, topOfMind, fyi, totalEmails, totalMinutes, isLoading, error, lastGenerated } =
		useSelector(selectDigest)

	const hasContent = (topOfMind?.length ?? 0) > 0 || (fyi?.length ?? 0) > 0

	const dateStr = new Date().toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
	})

	return (
		<Overlay>
			<Panel>
				<TopBar>
					<HeaderLeft>
						<Title>Weekly Digest</Title>
						<DateLine>{dateStr}</DateLine>
					</HeaderLeft>
					<Actions>
						<SettingsBtn onClick={() => dispatch(openSettings())}>⚙ Settings</SettingsBtn>
						<CloseBtn onClick={() => dispatch(closeDigest())}>✕</CloseBtn>
					</Actions>
				</TopBar>

				{isLoading ? (
					<StateBox>
						<Spinner />
						<StateTitle>Generating your digest…</StateTitle>
						<StateSubtitle>Usually ready in 1–3 seconds</StateSubtitle>
					</StateBox>
				) : error ? (
					<StateBox>
						<StateTitle style={{ color: '#d93025' }}>⚠ Failed to generate digest</StateTitle>
						<StateSubtitle>{error}</StateSubtitle>
					</StateBox>
				) : !hasContent ? (
					<StateBox>
						<StateTitle>No emails to summarize yet.</StateTitle>
					</StateBox>
				) : (
					<Body>
						{greeting && (
							<GreetingCard>
								<span>✉️</span>
								{greeting}
							</GreetingCard>
						)}

						<StatsRow>
							<Stat>
								<StatNum>{totalEmails}</StatNum>
								<StatLabel>emails</StatLabel>
							</Stat>
							<StatDivider />
							<Stat>
								<StatNum>~{totalMinutes}m</StatNum>
								<StatLabel>to review</StatLabel>
							</Stat>
							<StatDivider />
							<Stat>
								<StatNum>{topOfMind?.length ?? 0}</StatNum>
								<StatLabel>need action</StatLabel>
							</Stat>
						</StatsRow>

						{(topOfMind?.length ?? 0) > 0 && (
							<Section>
								<SectionHead>
									<span>🧠</span>
									<SectionTitle>Top of mind</SectionTitle>
								</SectionHead>
								<SectionDivider />
								{topOfMind.map((item, i) => (
									<ActionRow key={i}>
										<TimeBadge>{item.timeMin} min</TimeBadge>
										<ActionBody>
											<ActionText>{item.action}</ActionText>
											{item.detail && <ActionDetail>{item.detail}</ActionDetail>}
										</ActionBody>
									</ActionRow>
								))}
							</Section>
						)}

						{(fyi?.length ?? 0) > 0 && (
							<Section>
								<SectionHead>
									<span>💬</span>
									<SectionTitle>FYI</SectionTitle>
								</SectionHead>
								<SectionDivider />
								{fyi.map((item, i) => (
									<FYIRow key={i}>
										<FYIBullet />
										<FYIBody>
											<FYIText>{item.text}</FYIText>
											{item.detail && <FYIDetail>{item.detail}</FYIDetail>}
										</FYIBody>
									</FYIRow>
								))}
							</Section>
						)}
					</Body>
				)}

				<Footer>
					<FooterNote>
						{lastGenerated
							? `Generated at ${new Date(lastGenerated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
							: ''}
					</FooterNote>
					<DoneBtn onClick={() => dispatch(closeDigest())}>Done</DoneBtn>
				</Footer>
			</Panel>
		</Overlay>
	)
}

export default DigestView

/* ── Layout ── */
const Overlay = styled.div`
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.45);
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
`

const Panel = styled.div`
	background: #fff;
	border-radius: 16px;
	width: 640px;
	max-width: 95vw;
	max-height: 88vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-shadow: 0 8px 40px rgba(0, 0, 0, 0.22);
`

/* ── Top bar ── */
const TopBar = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	padding: 1.2rem 1.6rem 0.9rem;
	border-bottom: 1px solid #e8eaed;
`

const HeaderLeft = styled.div``

const Title = styled.h2`
	font-size: 1.25rem;
	font-weight: 700;
	margin: 0;
	color: #202124;
`

const DateLine = styled.p`
	font-size: 0.76rem;
	color: #80868b;
	margin: 0.15rem 0 0;
`

const Actions = styled.div`
	display: flex;
	gap: 0.5rem;
	align-items: center;
`

const SettingsBtn = styled.button`
	background: none;
	border: 1px solid #dadce0;
	border-radius: 6px;
	padding: 0.3rem 0.75rem;
	cursor: pointer;
	font-size: 0.8rem;
	color: #444;
	&:hover { background: #f1f3f4; }
`

const CloseBtn = styled.button`
	background: none;
	border: none;
	font-size: 1.1rem;
	cursor: pointer;
	color: #5f6368;
	padding: 0.2rem 0.4rem;
	&:hover { color: #202124; }
`

/* ── Scrollable body ── */
const Body = styled.div`
	overflow-y: auto;
	flex: 1;
	padding: 1.1rem 1.5rem 0.5rem;
`

/* ── Greeting card ── */
const GreetingCard = styled.div`
	display: flex;
	align-items: center;
	gap: 0.55rem;
	background: linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 100%);
	border: 1px solid #c5d3f5;
	border-radius: 10px;
	padding: 0.75rem 1rem;
	margin-bottom: 1rem;
	font-size: 0.9rem;
	font-weight: 500;
	color: #1a73e8;
	line-height: 1.4;
`

/* ── Stats bar ── */
const StatsRow = styled.div`
	display: flex;
	align-items: center;
	border: 1px solid #e8eaed;
	border-radius: 10px;
	margin-bottom: 1.3rem;
	overflow: hidden;
`

const Stat = styled.div`
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 0.65rem 0.5rem;
`

const StatNum = styled.span`
	font-size: 1.2rem;
	font-weight: 700;
	color: #202124;
`

const StatLabel = styled.span`
	font-size: 0.68rem;
	color: #80868b;
	margin-top: 0.1rem;
	text-transform: uppercase;
	letter-spacing: 0.04em;
`

const StatDivider = styled.div`
	width: 1px;
	background: #e8eaed;
	height: 2.4rem;
`

/* ── Sections ── */
const Section = styled.div`
	margin-bottom: 1.4rem;
`

const SectionHead = styled.div`
	display: flex;
	align-items: center;
	gap: 0.45rem;
	margin-bottom: 0.45rem;
`

const SectionTitle = styled.h3`
	font-size: 0.98rem;
	font-weight: 700;
	color: #202124;
	margin: 0;
`

const SectionDivider = styled.hr`
	border: none;
	border-top: 1px solid #e8eaed;
	margin: 0 0 0.6rem;
`

/* ── Action items (Top of mind) ── */
const ActionRow = styled.div`
	display: flex;
	align-items: flex-start;
	gap: 0.75rem;
	padding: 0.65rem 0;
	border-bottom: 1px solid #f1f3f4;
	&:last-child { border-bottom: none; }
`

const TimeBadge = styled.span`
	flex-shrink: 0;
	background: #e8f0fe;
	color: #1a73e8;
	font-size: 0.7rem;
	font-weight: 600;
	border-radius: 20px;
	padding: 0.18rem 0.6rem;
	margin-top: 0.18rem;
	white-space: nowrap;
`

const ActionBody = styled.div`
	flex: 1;
`

const ActionText = styled.p`
	font-size: 0.9rem;
	font-weight: 600;
	color: #202124;
	margin: 0 0 0.15rem;
	line-height: 1.35;
`

const ActionDetail = styled.p`
	font-size: 0.8rem;
	color: #5f6368;
	margin: 0;
	line-height: 1.4;
`

/* ── FYI items ── */
const FYIRow = styled.div`
	display: flex;
	align-items: flex-start;
	gap: 0.65rem;
	padding: 0.55rem 0;
	border-bottom: 1px solid #f1f3f4;
	&:last-child { border-bottom: none; }
`

const FYIBullet = styled.div`
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: #9aa0a6;
	flex-shrink: 0;
	margin-top: 0.45rem;
`

const FYIBody = styled.div`
	flex: 1;
`

const FYIText = styled.p`
	font-size: 0.88rem;
	color: #3c4043;
	margin: 0 0 0.1rem;
	line-height: 1.4;
`

const FYIDetail = styled.p`
	font-size: 0.78rem;
	color: #80868b;
	margin: 0;
`

/* ── Footer ── */
const Footer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0.8rem 1.6rem;
	border-top: 1px solid #e8eaed;
	background: #f8f9fa;
`

const FooterNote = styled.span`
	font-size: 0.76rem;
	color: #80868b;
`

const DoneBtn = styled.button`
	background: #1a73e8;
	color: #fff;
	border: none;
	border-radius: 20px;
	padding: 0.45rem 1.4rem;
	font-size: 0.88rem;
	font-weight: 500;
	cursor: pointer;
	&:hover { background: #1557b0; }
`

/* ── Loading / empty states ── */
const StateBox = styled.div`
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.6rem;
	padding: 3rem;
`

const StateTitle = styled.p`
	font-size: 0.95rem;
	font-weight: 500;
	color: #3c4043;
	margin: 0;
`

const StateSubtitle = styled.p`
	font-size: 0.82rem;
	color: #80868b;
	margin: 0;
`

const spin = keyframes`to { transform: rotate(360deg); }`

const Spinner = styled.div`
	width: 34px;
	height: 34px;
	border: 3px solid #e8eaed;
	border-top-color: #1a73e8;
	border-radius: 50%;
	animation: ${spin} 0.8s linear infinite;
`
