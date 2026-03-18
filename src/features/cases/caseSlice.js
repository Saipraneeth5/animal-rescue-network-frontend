import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { casesAPI, volunteerAPI } from '../../services/api'

export const fetchCases      = createAsyncThunk('cases/fetchAll',  async (params, { rejectWithValue }) => {
  try { const r = await casesAPI.getAll(params); return r.data.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const fetchCaseById   = createAsyncThunk('cases/fetchOne',  async (id, { rejectWithValue }) => {
  try { const r = await casesAPI.getById(id); return r.data.data.case }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const createCase      = createAsyncThunk('cases/create',    async (formData, { rejectWithValue }) => {
  try { const r = await casesAPI.create(formData); return r.data.data.case }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const updateCaseStatus = createAsyncThunk('cases/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try { const r = await casesAPI.updateStatus(id, status); return r.data.data.case }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const acceptCase = createAsyncThunk('cases/accept', async (caseId, { rejectWithValue }) => {
  try { const r = await volunteerAPI.accept(caseId); return r.data.data.case }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})
export const rejectCase = createAsyncThunk('cases/reject', async (caseId, { rejectWithValue }) => {
  try { await volunteerAPI.reject(caseId); return caseId }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

const caseSlice = createSlice({
  name: 'cases',
  initialState: { list: [], total: 0, pages: 0, current: null, loading: false, error: null },
  reducers: {
    clearCurrentCase: (state) => { state.current = null },
    updateCaseInList: (state, action) => {
      const idx = state.list.findIndex(c => c._id === action.payload._id)
      if (idx !== -1) state.list[idx] = { ...state.list[idx], ...action.payload }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCases.pending,       (s) => { s.loading = true; s.error = null })
      .addCase(fetchCases.fulfilled,     (s, a) => { s.loading = false; s.list = a.payload.cases; s.total = a.payload.total; s.pages = a.payload.pages })
      .addCase(fetchCases.rejected,      (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchCaseById.pending,    (s) => { s.loading = true })
      .addCase(fetchCaseById.fulfilled,  (s, a) => { s.loading = false; s.current = a.payload })
      .addCase(fetchCaseById.rejected,   (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(createCase.pending,       (s) => { s.loading = true })
      .addCase(createCase.fulfilled,     (s, a) => { s.loading = false; s.list.unshift(a.payload) })
      .addCase(createCase.rejected,      (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(updateCaseStatus.fulfilled,(s, a) => { s.current = a.payload; const idx = s.list.findIndex(c => c._id === a.payload._id); if (idx !== -1) s.list[idx] = a.payload })
      .addCase(acceptCase.fulfilled,      (s, a) => { s.current = a.payload; const idx = s.list.findIndex(c => c._id === a.payload._id); if (idx !== -1) s.list[idx] = a.payload })
  },
})

export const { clearCurrentCase, updateCaseInList } = caseSlice.actions
export default caseSlice.reducer
