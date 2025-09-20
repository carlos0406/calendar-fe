import { createFileRoute } from '@tanstack/react-router'
import { BarChart3, Home, Lock, LogOut, RotateCcw, Settings, Shield, User } from 'lucide-react';
import { useEffect, useState } from 'react';


export const Route = createFileRoute('/')({
  component: App,
})

const API_BASE_URL = 'http://localhost:8080/api';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    if (token) {
      validateToken();
    }
    
    // Verificar se é callback do Google OAuth
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    
    if (code && state) {
      handleCallback(code, state);
      // Limpar URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [token]);

  const validateToken = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        localStorage.removeItem('token');
        setToken(null);
      }
    } catch (error) {
      console.error('Erro ao validar token:', error);
      localStorage.removeItem('token');
      setToken(null);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`);
      const data = await response.json();
      
      // Redirecionar para Google OAuth
      window.location.href = data.auth_url;
    } catch (error) {
      console.error('Erro no login:', error);
      alert('Erro ao iniciar login com Google');
    }
    setLoading(false);
  };

  const handleCallback = async (code, state) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, state }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        setActiveTab('profile');
      } else {
        const errorData = await response.json();
        alert(`Erro no callback: ${errorData.error || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('Erro no callback:', error);
      alert('Erro ao processar callback do Google');
    }
    setLoading(false);
  };

  const testProtectedRoute = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/protected`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        alert(`✅ Acesso autorizado!\n\nMensagem: ${data.message}\nUsuário: ${data.user}\nID: ${data.user_id}\nTimestamp: ${new Date(data.timestamp * 1000).toLocaleString()}`);
      } else {
        const errorData = await response.json();
        alert(`❌ ${errorData.error || 'Acesso negado'}`);
      }
    } catch (error) {
      console.error('Erro ao testar rota protegida:', error);
      alert('❌ Erro ao acessar rota protegida');
    }
  };

  const refreshToken = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        setToken(data.token);
        alert(`✅ ${data.message}\nToken válido por mais ${Math.floor(data.expires_in / 3600)} horas`);
      } else {
        const errorData = await response.json();
        alert(`❌ ${errorData.error || 'Erro ao renovar token'}`);
      }
    } catch (error) {
      console.error('Erro ao renovar token:', error);
      alert('❌ Erro ao renovar token');
    }
  };

  const loadDashboard = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Dashboard data:', data);
        setActiveTab('dashboard');
      } else {
        alert('❌ Erro ao carregar dashboard');
      }
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      alert('❌ Erro ao carregar dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setActiveTab('home');
  };

  const LoginScreen = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Bem-vindo!</h1>
          <p className="text-gray-600">Faça login com sua conta Google para continuar</p>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-3 transition-all duration-200 hover:shadow-md disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          )}
          <span>Continuar com Google</span>
        </button>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Ao fazer login, você concorda com nossos</p>
          <p>
            <a href="#" className="text-blue-500 hover:underline">Termos de Uso</a> e{' '}
            <a href="#" className="text-blue-500 hover:underline">Política de Privacidade</a>
          </p>
        </div>
      </div>
    </div>
  );

  const MainApp = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-blue-500" />
                <h1 className="text-xl font-bold text-gray-800">AuthApp</h1>
              </div>
              
              <nav className="flex gap-6">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'home' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  Início
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'profile' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Perfil
                </button>
                <button
                  onClick={loadDashboard}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'dashboard' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  Dashboard
                </button>
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Olá, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Dashboard</h2>
              <p className="text-gray-600 mb-6">
                Bem-vindo ao sistema! Você está logado e autenticado com sucesso.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-green-800">Autenticado</h3>
                      <p className="text-sm text-green-600">Sua sessão está ativa</p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <Lock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-blue-800">Rota Protegida</h3>
                      <button
                        onClick={testProtectedRoute}
                        className="text-sm text-blue-600 hover:text-blue-700 underline"
                      >
                        Testar acesso
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                      <RotateCcw className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-purple-800">Renovar Token</h3>
                      <button
                        onClick={refreshToken}
                        className="text-sm text-purple-600 hover:text-purple-700 underline"
                      >
                        Refresh JWT
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">📊 Dashboard</h2>
              <p className="text-gray-600 mb-6">
                Visão geral das suas atividades e estatísticas do sistema.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100">Sessões Ativas</p>
                      <p className="text-2xl font-bold">1</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-200" />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100">Tempo Online</p>
                      <p className="text-2xl font-bold">5m</p>
                    </div>
                    <Shield className="w-8 h-8 text-green-200" />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100">Total Logins</p>
                      <p className="text-2xl font-bold">1</p>
                    </div>
                    <User className="w-8 h-8 text-purple-200" />
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">🔐 Ações Rápidas</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <button
                    onClick={testProtectedRoute}
                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Lock className="w-5 h-5 text-blue-500" />
                    <span className="font-medium">Testar Rota Protegida</span>
                  </button>

                  <button
                    onClick={refreshToken}
                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <RotateCcw className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">Renovar Token</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('profile')}
                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Settings className="w-5 h-5 text-green-500" />
                    <span className="font-medium">Ver Perfil</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Meu Perfil</h2>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{user?.name}</h3>
                  <p className="text-gray-600">{user?.email}</p>
                </div>
              </div>

              <div className="border-t pt-6 space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">ID do Usuário</label>
                  <p className="text-gray-800">{user?.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Nome</label>
                  <p className="text-gray-800">{user?.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-800">{user?.email}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return token && user ? <MainApp /> : <LoginScreen />;
}
