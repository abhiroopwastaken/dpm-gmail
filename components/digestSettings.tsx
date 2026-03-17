import React, { useState } from 'react'
import styled from 'styled-components'
import { useDispatch, useSelector } from 'react-redux'
import {
	closeSettings,
	updateSettings,
	selectDigest,
} from '../features/digest/digestSlice'

const PRESET_TOPICS = [
	'Marketing Launch',
	'Product Development',
	'Client Proposals',
	'Operations',
	'Finance',
	'HR Updates',
]

const DigestSettings = () => {
	const dispatch = useDispatch()
	const { settings } = useSelector(selectDigest)

	const [frequency, setFrequency] = useState(settings.frequency)
	const [topics, setTopics] = useState<string[]>(settings.topics)
	const [prioritization, setPrioritization] = useState<string[]>(
		settings.prioritization,
	)
	const [senderInput, setSenderInput] = useState('')
	const [senders, setSenders] = useState<string[]>(settings.includedSenders)
	const [topicInput, setTopicInput] = useState('')

	const toggleTopic = (t: string) =>
		setTopics((prev) =>
			prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
		)

	const addTopic = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter' && topicInput.trim()) {
			if (!topics.includes(topicInput.trim()) && topics.length < 8) {
				setTopics([...topics, topicInput.trim()])
			}
			setTopicInput('')
		}
	}

	const togglePriority = (p: string) =>
		setPrioritization((prev) =>
			prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
		)

	const addSender = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter' && senderInput.trim()) {
			setSenders([...senders, senderInput.trim()])
			setSenderInput('')
		}
	}

	const removeSender = (s: string) =>
		setSenders(senders.filter((x) => x !== s))

	const handleSave = () => {
		dispatch(
			updateSettings({
				frequency,
				topics,
				prioritization,
				includedSenders: senders,
			}),
		)
		dispatch(closeSettings())
	}

	return (
		<Overlay>
			<Modal>
				<ModalHeader>
					<h3>Weekly Digest</h3>
					<CloseBtn onClick={() => dispatch(closeSettings())}>✕</CloseBtn>
				</ModalHeader>
				<ModalSubtitle>Customize your Weekly Digest summary settings.</ModalSubtitle>

				<Section>
					<FreqRow>
						{(['week', 'biweek', 'month'] as const).map((f) => (
							<FreqBtn
								key={f}
								active={frequency === f}
								onClick={() => setFrequency(f)}>
								{f === 'week'
									? 'Every Week'
									: f === 'biweek'
									? 'Every Bi-Week'
									: 'Every Month'}
							</FreqBtn>
						))}
					</FreqRow>
					<Hint>Choose how often you want to receive a weekly digest.</Hint>
				</Section>

				<Section>
					<SectionLabel>Topics to Summarize</SectionLabel>
					<TagRow>
						{PRESET_TOPICS.map((t) => (
							<Tag
								key={t}
								selected={topics.includes(t)}
								onClick={() => toggleTopic(t)}>
								{topics.includes(t) ? '✕ ' : ''}
								{t}
							</Tag>
						))}
					</TagRow>
					<Input
						placeholder="Start typing to add a new topic"
						value={topicInput}
						onChange={(e) => setTopicInput(e.target.value)}
						onKeyDown={addTopic}
					/>
					<Hint>Add up to 8 topics to categorize and summarize your emails.</Hint>
				</Section>

				<Section>
					<SectionLabel>Prioritization &amp; Filters</SectionLabel>
					<Hint>Choose what matters most, including the ranking order of tasks.</Hint>
					<PriorityRow>
						{['Urgency', 'Deadline', "Threads I'm In-volved"].map((p) => (
							<PriorityBtn
								key={p}
								active={prioritization.includes(p)}
								onClick={() => togglePriority(p)}>
								{prioritization.includes(p) ? '✓ ' : ''}
								{p}
							</PriorityBtn>
						))}
					</PriorityRow>
					<Hint>✓ Advanced AI will cluster emails into the selected topics.</Hint>
				</Section>

				<Section>
					<SectionLabel>Emails to Include</SectionLabel>
					<SenderTags>
						{senders.map((s) => (
							<SenderTag key={s}>
								{s}{' '}
								<span onClick={() => removeSender(s)}>✕</span>
							</SenderTag>
						))}
					</SenderTags>
					<Input
						placeholder="Add sender, label, or domain"
						value={senderInput}
						onChange={(e) => setSenderInput(e.target.value)}
						onKeyDown={addSender}
					/>
				</Section>

				<ModalFooter>
					<CancelBtn onClick={() => dispatch(closeSettings())}>Cancel</CancelBtn>
					<SaveBtn onClick={handleSave}>Save</SaveBtn>
				</ModalFooter>
			</Modal>
		</Overlay>
	)
}

export default DigestSettings

const Overlay = styled.div`
	position: fixed;
	inset: 0;
	background: rgba(0,0,0,0.45);
	z-index: 1100;
	display: flex;
	align-items: center;
	justify-content: center;
`

const Modal = styled.div`
	background: #fff;
	border-radius: 12px;
	width: 540px;
	max-width: 95vw;
	max-height: 88vh;
	overflow-y: auto;
	padding: 1.6rem;
	display: flex;
	flex-direction: column;
	gap: 0.2rem;
	box-shadow: 0 8px 40px rgba(0,0,0,0.22);
`

const ModalHeader = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	h3 { margin: 0; font-size: 1.2rem; color: #202124; }
`

const ModalSubtitle = styled.p`
	font-size: 0.82rem;
	color: #80868b;
	margin: 0.2rem 0 0.8rem;
`

const CloseBtn = styled.button`
	background: none;
	border: none;
	font-size: 1.1rem;
	cursor: pointer;
	color: #5f6368;
`

const Section = styled.div`
	margin-bottom: 1.2rem;
`

const SectionLabel = styled.div`
	font-weight: 600;
	font-size: 0.9rem;
	margin-bottom: 0.5rem;
	color: #202124;
`

const Hint = styled.p`
	font-size: 0.78rem;
	color: #80868b;
	margin: 0.3rem 0 0;
`

const FreqRow = styled.div`
	display: flex;
	gap: 0.5rem;
	flex-wrap: wrap;
`

const FreqBtn = styled.button<{ active: boolean }>`
	padding: 0.45rem 1rem;
	border-radius: 20px;
	border: 1px solid ${(p) => (p.active ? '#1a73e8' : '#dadce0')};
	background: ${(p) => (p.active ? '#e8f0fe' : '#fff')};
	color: ${(p) => (p.active ? '#1a73e8' : '#444')};
	cursor: pointer;
	font-size: 0.85rem;
	font-weight: ${(p) => (p.active ? '600' : '400')};
`

const TagRow = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
	margin-bottom: 0.6rem;
`

const Tag = styled.span<{ selected: boolean }>`
	padding: 0.35rem 0.8rem;
	border-radius: 16px;
	border: 1px solid ${(p) => (p.selected ? '#1a73e8' : '#dadce0')};
	background: ${(p) => (p.selected ? '#e8f0fe' : '#f1f3f4')};
	color: ${(p) => (p.selected ? '#1a73e8' : '#444')};
	cursor: pointer;
	font-size: 0.82rem;
`

const Input = styled.input`
	width: 100%;
	box-sizing: border-box;
	padding: 0.55rem 0.8rem;
	border: 1px solid #dadce0;
	border-radius: 8px;
	font-size: 0.85rem;
	margin-top: 0.5rem;
	outline: none;
	&:focus { border-color: #1a73e8; }
`

const PriorityRow = styled.div`
	display: flex;
	gap: 0.5rem;
	flex-wrap: wrap;
	margin-top: 0.5rem;
`

const PriorityBtn = styled.button<{ active: boolean }>`
	padding: 0.4rem 1rem;
	border-radius: 20px;
	border: 1px solid ${(p) => (p.active ? '#1a73e8' : '#dadce0')};
	background: ${(p) => (p.active ? '#e8f0fe' : '#f1f3f4')};
	color: ${(p) => (p.active ? '#1a73e8' : '#444')};
	cursor: pointer;
	font-size: 0.83rem;
`

const SenderTags = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 0.4rem;
	margin-bottom: 0.5rem;
`

const SenderTag = styled.span`
	background: #f1f3f4;
	border-radius: 14px;
	padding: 0.3rem 0.7rem;
	font-size: 0.82rem;
	color: #3c4043;
	span { cursor: pointer; margin-left: 0.3rem; color: #80868b; }
`

const ModalFooter = styled.div`
	display: flex;
	justify-content: flex-end;
	gap: 0.8rem;
	margin-top: 0.5rem;
`

const CancelBtn = styled.button`
	background: none;
	border: 1px solid #dadce0;
	border-radius: 20px;
	padding: 0.5rem 1.2rem;
	cursor: pointer;
	font-size: 0.88rem;
	color: #444;
	&:hover { background: #f1f3f4; }
`

const SaveBtn = styled.button`
	background: #1a73e8;
	color: white;
	border: none;
	border-radius: 20px;
	padding: 0.5rem 1.4rem;
	cursor: pointer;
	font-size: 0.88rem;
	font-weight: 500;
	&:hover { background: #1557b0; }
`
