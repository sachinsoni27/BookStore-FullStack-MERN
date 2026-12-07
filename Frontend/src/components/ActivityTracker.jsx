import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import recordActivity from '../utils/recordActivity'

const ActivityTracker = () => {
    const location = useLocation()
    const { currentUser, loading } = useAuth()
    const lastTrackedPath = useRef(null)

    useEffect(() => {
        if (loading || lastTrackedPath.current === location.pathname) return

        lastTrackedPath.current = location.pathname
        recordActivity('page.view', {
            actorLabel: currentUser?.email || 'anonymous',
            resourceLabel: location.pathname,
        })
    }, [currentUser?.email, loading, location.pathname])

    return null
}

export default ActivityTracker