import './index.css'
import Board from './components/Board'
import MotivationalQuote from './components/MotivationalQuote'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f4ff] via-[#f5f0ff] to-[#fff0f8]" dir="rtl">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-[#2E5BFF]/10 sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-[#2E5BFF] to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                <span className="text-white text-lg">✓</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 leading-none">לוח משימות</h1>
                <p className="text-xs text-gray-400 mt-0.5">ניהול משימות אישי</p>
              </div>
            </div>
            <div className="flex-1 max-w-xl">
              <MotivationalQuote />
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-[1400px] mx-auto px-6 py-6">
        <Board />
      </main>
    </div>
  )
}

export default App
