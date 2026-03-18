import { createContext, useContext, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useDispatch, useSelector } from 'react-redux'
import { addNotification } from '../features/notifications/notificationSlice'
import { updateCaseInList } from '../features/cases/caseSlice'
import { fetchCases } from '../features/cases/caseSlice'
import { toast } from 'react-toastify'

const SocketContext = createContext(null)

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null)
  const dispatch  = useDispatch()
  const { user }  = useSelector((s) => s.auth)

  useEffect(() => {
    if (!user) return

    socketRef.current = io('/', { withCredentials: true })
    const socket = socketRef.current

    socket.on('connect',    () => console.log('🔌 Socket connected'))
    socket.on('disconnect', () => console.log('🔌 Socket disconnected'))

    socket.on('new_case', (data) => {
      // Volunteers: show alert + refresh list
      if (user.role === 'VOLUNTEER') {
        toast.info(`🚨 New ${data.emergencyLevel} case: ${data.title}`, { autoClose: 8000 })
        dispatch(fetchCases({ limit: 50 }))
      }
      // Admin: silently refresh
      if (user.role === 'ADMIN') {
        dispatch(fetchCases({ limit: 100 }))
      }
      dispatch(addNotification({ type: 'NEW_CASE', title: 'New Rescue Case', message: data.title, data }))
    })

    socket.on('case_assigned', (data) => {
      dispatch(updateCaseInList({ _id: data.caseId, status: 'ASSIGNED' }))
      if (user.role !== 'VOLUNTEER') toast.success('✅ Case has been assigned to a volunteer!')
    })

    socket.on('status_updated', (data) => {
      dispatch(updateCaseInList({ _id: data.caseId, status: data.status }))
      if (user.role === 'USER') toast.info(`📍 Case status: ${data.status}`)
    })

    socket.on('notification', (notif) => {
      dispatch(addNotification(notif))
      toast.info(notif.title)
    })

    return () => { socket.disconnect() }
  }, [user, dispatch])

  return (
    <SocketContext.Provider value={socketRef.current}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
