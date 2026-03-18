import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { notificationsAPI } from '../../services/api'

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (_, { rejectWithValue }) => {
  try { const r = await notificationsAPI.getAll(); return r.data.data.notifications }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const markAllRead = createAsyncThunk('notifications/markAllRead', async () => {
  await notificationsAPI.markAllRead()
})

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { list: [], unreadCount: 0 },
  reducers: {
    addNotification: (state, action) => {
      state.list.unshift({ ...action.payload, isRead: false, createdAt: new Date().toISOString() })
      state.unreadCount += 1
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (s, a) => {
        s.list = a.payload
        s.unreadCount = a.payload.filter(n => !n.isRead).length
      })
      .addCase(markAllRead.fulfilled, (s) => {
        s.list = s.list.map(n => ({ ...n, isRead: true }))
        s.unreadCount = 0
      })
  },
})

export const { addNotification } = notificationSlice.actions
export default notificationSlice.reducer
