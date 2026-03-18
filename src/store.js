import { configureStore } from '@reduxjs/toolkit'
import authReducer         from './features/auth/authSlice'
import caseReducer         from './features/cases/caseSlice'
import donationReducer     from './features/donations/donationSlice'
import notificationReducer from './features/notifications/notificationSlice'

export const store = configureStore({
  reducer: {
    auth:          authReducer,
    cases:         caseReducer,
    donations:     donationReducer,
    notifications: notificationReducer,
  },
})

export default store
