const USER_KEY = 'currentUser'

export function getCurrentUser() {
  try {
    const data = localStorage.getItem(USER_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  if (user?.token) {
    localStorage.setItem('token', user.token)
  }
}

export function logout() {
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem('token')
}

export function isLoggedIn() {
  return !!getCurrentUser()
}

export function isAdmin() {
  const user = getCurrentUser()
  return user && (user.role === 'admin' || user.role === 'superadmin')
}
