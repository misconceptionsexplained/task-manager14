import { motion } from 'framer-motion'
import quotesData from '../data/quotes.json'

interface Quote {
  text: string
  author: string
}

function getDailyQuote(): Quote {
  const today = new Date()
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  )
  return quotesData[dayOfYear % quotesData.length] as Quote
}

export default function MotivationalQuote() {
  const quote = getDailyQuote()

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-gradient-to-l from-[#2E5BFF]/10 to-pink-100/60 border border-[#2E5BFF]/20 rounded-2xl px-5 py-3 flex items-center gap-3"
    >
      <span className="text-2xl">✨</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700 leading-snug">
          &ldquo;{quote.text}&rdquo;
        </p>
        <p className="text-xs text-gray-400 mt-0.5">— {quote.author}</p>
      </div>
    </motion.div>
  )
}
