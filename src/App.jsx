import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Provider, useDispatch } from 'react-redux'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import store from './store'
import { fetchMe } from './features/auth/authSlice'
import { SocketProvider } from './context/SocketContext'
import AppRoutes from './routes/AppRoutes'

function AppInit() {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(fetchMe()) }, [])
  return (
    <SocketProvider>
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        theme="dark"
        toastStyle={{ background: '#1e293b', border: '1px solid #334155', fontFamily: 'DM Sans, sans-serif' }}
      />
    </SocketProvider>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppInit />
      </BrowserRouter>
    </Provider>
  )
}
