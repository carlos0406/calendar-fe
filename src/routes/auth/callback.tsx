import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

const API_BASE_URL = 'http://localhost:8080/api'

export const Route = createFileRoute('/auth/callback')({
  component: CallbackPage,
})

function CallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')
    const state = urlParams.get('state')

    if (!code || !state) {
      setError('Código ou estado ausente no callback do Google')
      return
    }

    const handleCallback = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/callback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, state }),
        })

        if (response.ok) {
          const data = await response.json()
          localStorage.setItem('token', data.token)

          // se você precisar salvar user também:
          localStorage.setItem('user', JSON.stringify(data.user))

          // redirecionar para home (ou dashboard, etc)
          navigate({ to: '/' })
        } else {
          const errorData = await response.json()
          setError(errorData.error || 'Erro no callback do Google')
        }
      } catch (err) {
        console.error(err)
        setError('Erro inesperado no callback')
      }
    }

    handleCallback()
  }, [navigate])

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="p-6 bg-white shadow rounded-xl">
          <h2 className="text-lg font-bold text-red-600">Erro</h2>
          <p className="text-gray-700">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Processando login...</p>
      </div>
    </div>
  )
}