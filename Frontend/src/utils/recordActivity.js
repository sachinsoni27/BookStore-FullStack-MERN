import getBaseUrl from './baseURL'

const recordActivity = (action, { actorLabel, resourceId, resourceLabel } = {}) => {
    fetch(`${getBaseUrl()}/api/activity/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, actorLabel, resourceId, resourceLabel }),
    }).catch((error) => {
        console.error('Failed to submit client activity', error)
    })
}

export default recordActivity