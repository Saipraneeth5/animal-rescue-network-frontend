import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authAPI } from '../../services/api'

export const fetchMe     = createAsyncThunk('auth/me',       async (_, { rejectWithValue }) => {
  try { const r = await authAPI.me(); return r.data.data.user }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const loginUser   = createAsyncThunk('auth/login',    async (creds, { rejectWithValue }) => {
  try { const r = await authAPI.login(creds); return r.data.data.user }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Login failed') }
})
export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try { const r = await authAPI.register(data); return r.data.data.user }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Registration failed') }
})
export const logoutUser  = createAsyncThunk('auth/logout',   async () => { await authAPI.logout() })

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, error: null, initialized: false },
  reducers: {
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    const pending  = (state) => { state.loading = true;  state.error = null }
    const rejected = (state, a) => { state.loading = false; state.error = a.payload }

    builder
      .addCase(fetchMe.pending,  pending)
      .addCase(fetchMe.fulfilled, (state, a) => { state.loading = false; state.user = a.payload; state.initialized = true })
      .addCase(fetchMe.rejected,  (state) => { state.loading = false; state.initialized = true })

      .addCase(loginUser.pending,   pending)
      .addCase(loginUser.fulfilled, (state, a) => { state.loading = false; state.user = a.payload })
      .addCase(loginUser.rejected,  rejected)

      .addCase(registerUser.pending,   pending)
      .addCase(registerUser.fulfilled, (state, a) => { state.loading = false; state.user = a.payload })
      .addCase(registerUser.rejected,  rejected)

      .addCase(logoutUser.fulfilled, (state) => { state.user = null })
  },
})

export const { clearError } = authSlice.actions
export default authSlice.reducer
