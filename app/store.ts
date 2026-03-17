import { configureStore, ThunkAction, Action } from '@reduxjs/toolkit'

import emailMailReducer from '../features/email/emailSlice'
import sendMailReducer from '../features/sendMail/sendMailSlice'
import userReducer from '../features/user/userSlice'
import digestReducer from '../features/digest/digestSlice'

export const store = configureStore({
	reducer: {
		sendEmail: sendMailReducer,
		email: emailMailReducer,
		user: userReducer,
		digest: digestReducer,
	},
})

export type AppDispatch = typeof store.dispatch
export type RootState = ReturnType<typeof store.getState>
export type AppThunk<ReturnType = void> = ThunkAction<
	ReturnType,
	RootState,
	unknown,
	Action<string>
>
