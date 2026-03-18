import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { donationsAPI } from '../../services/api'

export const submitDonation  = createAsyncThunk('donations/submit', async (formData, { rejectWithValue }) => {
  try { const r = await donationsAPI.create(formData); return r.data.data.donation }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const fetchDonations  = createAsyncThunk('donations/fetchAll', async (params, { rejectWithValue }) => {
  try { const r = await donationsAPI.getAll(params); return r.data.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const verifyDonation  = createAsyncThunk('donations/verify', async ({ id, data }, { rejectWithValue }) => {
  try { const r = await donationsAPI.verify(id, data); return r.data.data.donation }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

const donationSlice = createSlice({
  name: 'donations',
  initialState: { list: [], total: 0, loading: false, error: null, submitted: false },
  reducers: { clearSubmitted: (s) => { s.submitted = false } },
  extraReducers: (builder) => {
    builder
      .addCase(submitDonation.pending,   (s) => { s.loading = true; s.error = null })
      .addCase(submitDonation.fulfilled, (s) => { s.loading = false; s.submitted = true })
      .addCase(submitDonation.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchDonations.pending,   (s) => { s.loading = true })
      .addCase(fetchDonations.fulfilled, (s, a) => { s.loading = false; s.list = a.payload.donations; s.total = a.payload.total })
      .addCase(fetchDonations.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(verifyDonation.fulfilled, (s, a) => { const idx = s.list.findIndex(d => d._id === a.payload._id); if (idx !== -1) s.list[idx] = a.payload })
  },
})

export const { clearSubmitted } = donationSlice.actions
export default donationSlice.reducer
